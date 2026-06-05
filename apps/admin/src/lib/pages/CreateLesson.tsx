import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "@/lib/components/Layout";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/lib/components/ui/card";
import { Label } from "@/lib/components/ui/label";
import { ArrowLeft, Upload, Play } from "lucide-react";
import { useToast } from "@/lib/hooks/use-toast";
import { lessonService, fileService } from "@/lib";
import { useAudio } from "@/lib/contexts/AudioContext";
import { useTranslation } from "react-i18next";
import ImageUpload from "@/lib/components/ImageUpload";
import FilterSelect from "@/lib/components/FilterSelect";

const CreateLesson = () => {
  const navigate = useNavigate();
  const { lessonId } = useParams();
  const { toast } = useToast();
  const { play } = useAudio();
  const { t } = useTranslation();
  const isEditMode = !!lessonId;
  
  const [formData, setFormData] = useState({ title: "", description: "", cover_image_path: "" });
  const [authorId, setAuthorId] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState<string>("");
  const [topicId, setTopicId] = useState<number | null>(null);
  const [topicName, setTopicName] = useState<string>("");
  const [audioPath, setAudioPath] = useState<string>("");
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  useEffect(() => {
    if (isEditMode && lessonId) {
      const fetchLesson = async () => {
        setIsLoading(true);
        try {
          const response = await lessonService.getById(Number(lessonId));
          setFormData({ title: response.title, description: response.description || "", cover_image_path: response.cover_image_path || "" });
          setAudioPath(response.audio.path);
          setAudioDuration(response.audio.duration);
          if (response.author) {
            setAuthorId(response.author.id);
            setAuthorName(response.author.name);
          }
          if (response.topic) {
            setTopicId(response.topic.id);
            setTopicName(response.topic.title);
          }
          setUploadSuccess(true);
        } catch (error) {
          toast({ title: t('lesson.loadError'), description: error instanceof Error ? error.message : t('lesson.loadError'), variant: "destructive" });
        } finally {
          setIsLoading(false);
        }
      };
      fetchLesson();
    }
  }, [isEditMode, lessonId, t, toast]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validTypes = ["audio/mpeg", "audio/wav", "audio/ogg", "audio/mp4", "audio/x-m4a"];
    if (!validTypes.includes(file.type)) {
      toast({ title: t('lesson.invalidFileType'), description: t('lesson.fileTypeDescription'), variant: "destructive" });
      return;
    }
    setUploadSuccess(false);
    setUploadProgress(0);
    setIsUploading(true);
    try {
      const response = await fileService.uploadAudio(file, (progress) => {
        setUploadProgress(progress);
      });
      setAudioPath(response);
      const audio = new Audio(URL.createObjectURL(file));
      audio.addEventListener('loadedmetadata', () => setAudioDuration(Math.floor(audio.duration * 1000)));
      setUploadSuccess(true);
      toast({
        title: t('common.uploadSuccess'),
         description: t('lesson.uploadSuccess')
      });
    } catch (error) {
      toast({ title: t('lesson.uploadFailed'), description: error instanceof Error ? error.message : t('lesson.uploadFailed'), variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!audioPath) { toast({ title: t('lesson.missingAudio'), description: t('lesson.uploadAudio'), variant: "destructive" }); return; }
    if (!authorId) { toast({ title: t('lesson.missingAuthor'), description: t('lesson.selectAuthor'), variant: "destructive" }); return; }
    setIsSaving(true);
    try {
      const payload = { title: formData.title, description: formData.description || undefined, cover_image_path: formData.cover_image_path || undefined, audio_path: audioPath, author_id: authorId, topic_id: topicId || undefined };
      if (isEditMode) {
        await lessonService.update(Number(lessonId), payload);
        toast({ title: t('lesson.updated'), description: t('lesson.updateSuccess') });
      } else {
        await lessonService.create(payload);
        toast({ title: t('lesson.created'), description: t('lesson.createSuccess') });
      }
      navigate("/lessons");
    } catch (error) {
      toast({ title: isEditMode ? t('lesson.updateError') : t('lesson.createError'), description: error instanceof Error ? error.message : t('common.tryAgain'), variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const isFormValid = formData.title.length >= 3 && uploadSuccess && authorId;

  if (isLoading) return <Layout><div className="max-w-2xl mx-auto space-y-6 animate-fade-in"><p className="text-center text-muted-foreground">{t('common.loading')}</p></div></Layout>;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="flex items-center gap-4"><Button variant="ghost" size="sm" onClick={() => navigate("/lessons")} className="gap-2"><ArrowLeft className="h-4 w-4" />{t('common.back')}</Button></div>
        <Card className="shadow-elegant">
          <CardHeader><CardTitle className="text-2xl">{isEditMode ? t('lesson.editTitle') : t('lesson.createTitle')}</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <ImageUpload value={formData.cover_image_path} onChange={(path) => setFormData({ ...formData, cover_image_path: path })} label={t('common.coverImage')} />
              <div className="space-y-2"><Label htmlFor="title">{t('lesson.name')} *</Label><Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder={t('lesson.namePlaceholder')} required />{formData.title.length > 0 && formData.title.length < 3 && <p className="text-sm text-destructive">{t('lesson.minLength')}</p>}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {isEditMode ? (
                  <>
                    <div className="space-y-2"><Label>{t('lesson.author')} *</Label><Input value={authorName} disabled placeholder={t('lesson.selectAuthor')} className="bg-muted" /></div>
                    <div className="space-y-2"><Label>{t('lesson.topic')}</Label><Input value={topicName} disabled placeholder={t('lesson.selectTopic')} className="bg-muted" /></div>
                  </>
                ) : (
                  <>
                    <div className="space-y-2"><Label>{t('lesson.author')} *</Label><FilterSelect endpoint="/v1/admin/author" value={authorId} onChange={(value) => { setAuthorId(value); setTopicId(null); }} placeholder={t('lesson.selectAuthor')} disabled={isEditMode} className="w-full" /></div>
                    <div className="space-y-2"><Label>{t('lesson.topic')}</Label><FilterSelect endpoint="/v1/admin/topic" value={topicId} onChange={setTopicId} placeholder={t('lesson.selectTopic')} disabled={isEditMode || !authorId} className="w-full" authorId={authorId} /></div>
                  </>
                )}
              </div>
              <div className="space-y-2"><Label htmlFor="description">{t('lesson.description')}</Label><Textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder={t('lesson.descriptionPlaceholder')} rows={5} /></div>
              <div className="space-y-2">
                <Label htmlFor="audio">{t('lesson.audioFile')} *</Label>
                <div className="flex flex-col gap-2"><Input id="audio" type="file" accept="audio/mpeg,audio/wav,audio/ogg,audio/mp4,audio/x-m4a" onChange={handleFileChange} disabled={isUploading} />{isUploading && <div className="flex items-center gap-2"><div className="flex-1 h-2 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%` }} /></div><span className="text-sm text-muted-foreground">{uploadProgress}%</span></div>}</div>
                {uploadSuccess && audioPath && <div className="flex items-center gap-2"><p className="text-sm text-green-600">✓ {t('lesson.uploadSuccess')}</p><Button type="button" variant="outline" size="sm" onClick={() => play(audioPath, formData.title || t('lesson.preview'), undefined, audioDuration, formData.cover_image_path)} className="gap-2"><Play className="h-4 w-4" />{t('lesson.preview')}</Button></div>}
                {!uploadSuccess && !isEditMode && <p className="text-sm text-muted-foreground">{t('lesson.uploadAudio')}</p>}
              </div>
              <div className="flex gap-3 justify-end"><Button type="button" variant="outline" onClick={() => navigate("/lessons")} disabled={isSaving || isUploading}>{t('common.cancel')}</Button><Button type="submit" className="bg-gradient-primary hover:opacity-90" disabled={!isFormValid || isSaving || isUploading}>{isSaving ? `${t('common.save')}...` : isEditMode ? t('common.update') : t('common.create')}</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateLesson;
