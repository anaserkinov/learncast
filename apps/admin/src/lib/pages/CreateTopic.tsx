import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "@/lib/components/Layout";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/lib/components/ui/card";
import { Label } from "@/lib/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/lib/hooks/use-toast";
import { topicService } from "@/lib";
import { useTranslation } from "react-i18next";
import ImageUpload from "@/lib/components/ImageUpload";
import FilterSelect from "@/lib/components/FilterSelect";

const CreateTopic = () => {
  const navigate = useNavigate();
  const { topicId } = useParams();
  const { toast } = useToast();
  const { t } = useTranslation();
  const isEditMode = !!topicId;
  
  const [formData, setFormData] = useState({ title: "", description: "", cover_image_path: "" });
  const [authorId, setAuthorId] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isEditMode && topicId) {
      const fetchTopic = async () => {
        setIsLoading(true);
        try {
          const response = await topicService.getById(Number(topicId));
          setFormData({ title: response.topic.title, description: response.topic.description || "", cover_image_path: response.topic.cover_image_path || "" });
          if (response.author) {
            setAuthorId(response.author.id);
            setAuthorName(response.author.name);
          }
        } catch (error) {
          toast({ title: t('topic.loadError'), description: error instanceof Error ? error.message : t('topic.loadError'), variant: "destructive" });
        } finally {
          setIsLoading(false);
        }
      };
      fetchTopic();
    }
  }, [isEditMode, topicId, t, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorId) {
      toast({ title: t('topic.missingAuthor'), description: t('topic.selectAuthor'), variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      const payload = { author_id: authorId, title: formData.title, description: formData.description || undefined, cover_image_path: formData.cover_image_path || undefined };
      if (isEditMode) {
        await topicService.update(Number(topicId), payload);
        toast({ title: t('topic.updated'), description: t('topic.updateSuccess') });
      } else {
        await topicService.create(payload);
        toast({ title: t('topic.created'), description: t('topic.createSuccess') });
      }
      navigate("/topics");
    } catch (error) {
      toast({ title: isEditMode ? t('topic.updateError') : t('topic.createError'), description: error instanceof Error ? error.message : t('common.tryAgain'), variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = formData.title.length >= 3 && authorId;

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto space-y-6 animate-fade-in"><p className="text-center text-muted-foreground">{t('common.loading')}</p></div></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center gap-4"><Button variant="ghost" size="sm" onClick={() => navigate("/topics")} className="gap-2"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button></div>
        <Card className="shadow-elegant">
          <CardHeader><CardTitle className="text-2xl">{isEditMode ? t('topic.editTitle') : t('topic.createTitle')}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <ImageUpload value={formData.cover_image_path} onChange={(path) => setFormData({ ...formData, cover_image_path: path })} label={t('common.coverImage')} />
              <div className="space-y-2"><Label htmlFor="title">{t('topic.name')} *</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder={t('topic.namePlaceholder')} required />{formData.title.length > 0 && formData.title.length < 3 && <p className="text-sm text-destructive">{t('topic.minLength')}</p>}</div>
              <div className="space-y-2">
                <Label>{t('topic.author')} *</Label>
                {isEditMode ? (
                  <Input value={authorName} disabled placeholder={t('topic.selectAuthor')} className="bg-muted" />
                ) : (
                  <FilterSelect endpoint="/v1/admin/author" value={authorId} onChange={setAuthorId} placeholder={t('topic.selectAuthor')} className="w-full" />
                )}
              </div>
              <div className="space-y-2"><Label htmlFor="description">{t('topic.description')}</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder={t('topic.descriptionPlaceholder')} rows={5} /></div>
              <div className="flex gap-3 justify-end"><Button type="button" variant="outline" onClick={() => navigate("/topics")} disabled={isSaving}>{t('common.cancel')}</Button><Button type="submit" className="bg-gradient-primary hover:opacity-90" disabled={!isFormValid || isSaving}>{isSaving ? `${t('common.save')}...` : isEditMode ? t('common.update') : t('common.create')}</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateTopic;