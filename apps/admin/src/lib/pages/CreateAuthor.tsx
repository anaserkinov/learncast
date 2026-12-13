import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "@/lib/components/Layout";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/lib/components/ui/card";
import { Label } from "@/lib/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { useToast } from "@/lib/hooks/use-toast";
import { authorService } from "@/lib";
import { useTranslation } from "react-i18next";
import ImageUpload from "@/lib/components/ImageUpload";

const CreateAuthor = () => {
  const navigate = useNavigate();
  const { authorId } = useParams();
  const { toast } = useToast();
  const { t } = useTranslation();
  const isEditMode = !!authorId;
  
  const [formData, setFormData] = useState({ name: "", avatar_path: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isEditMode && authorId) {
      const fetchAuthor = async () => {
        setIsLoading(true);
        try {
          const response = await authorService.getById(Number(authorId));
          setFormData({ name: response.name, avatar_path: response.avatar_path || "" });
        } catch (error) {
          toast({ title: t('author.loadError'), description: error instanceof Error ? error.message : t('author.loadError'), variant: "destructive" });
        } finally {
          setIsLoading(false);
        }
      };
      fetchAuthor();
    }
  }, [isEditMode, authorId, t, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = { name: formData.name, avatar_path: formData.avatar_path || undefined };
      if (isEditMode) {
        await authorService.update(Number(authorId), payload);
        toast({ title: t('author.updated'), description: t('author.updateSuccess') });
      } else {
        await authorService.create(payload);
        toast({ title: t('author.created'), description: t('author.createSuccess') });
      }
      navigate("/authors");
    } catch (error) {
      toast({ title: isEditMode ? t('author.updateError') : t('author.createError'), description: error instanceof Error ? error.message : t('common.tryAgain'), variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = formData.name.length >= 3;

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto space-y-6 animate-fade-in"><p className="text-center text-muted-foreground">{t('common.loading')}</p></div></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center gap-4"><Button variant="ghost" size="sm" onClick={() => navigate("/authors")} className="gap-2"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button></div>
        <Card className="shadow-elegant">
          <CardHeader><CardTitle className="text-2xl">{isEditMode ? t('author.editTitle') : t('author.createTitle')}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <ImageUpload value={formData.avatar_path} onChange={(path) => setFormData({ ...formData, avatar_path: path })} label={t('common.coverImage')} />
              <div className="space-y-2"><Label htmlFor="name">{t('author.name')} *</Label><Input id="name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t('author.namePlaceholder')} required />{formData.name.length > 0 && formData.name.length < 3 && <p className="text-sm text-destructive">{t('author.minLength')}</p>}</div>
              <div className="flex gap-3 justify-end"><Button type="button" variant="outline" onClick={() => navigate("/authors")} disabled={isSaving}>{t('common.cancel')}</Button><Button type="submit" className="bg-gradient-primary hover:opacity-90" disabled={!isFormValid || isSaving}>{isSaving ? `${t('common.save')}...` : isEditMode ? t('common.update') : t('common.create')}</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateAuthor;
