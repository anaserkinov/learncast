import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/lib/components/Layout";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Card, CardContent, CardHeader } from "@/lib/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/lib/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/lib/components/ui/alert-dialog";
import { Plus, Search, Play, Pause, Trash2 } from "lucide-react";
import PaginationBar from "@/lib/components/PaginationBar";
import { lessonService, fileService, LessonResponse } from "@/lib";
import { useToast } from "@/lib/hooks/use-toast";
import { useAudio } from "@/lib/contexts/AudioContext";
import { usePagination } from "@/lib/contexts/PaginationContext";
import { useTranslation } from "react-i18next";
import { formatDate } from "@/lib/utils";
import FilterSelect from "@/lib/components/FilterSelect";

const Lessons = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { play, currentAudio, isPlaying } = useAudio();
  const { lessonsPagination, setLessonsPagination, lessonsFilters, setLessonsFilters } = usePagination();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(lessonsPagination.page);
  const [limit, setLimit] = useState(lessonsPagination.limit);
  const [lessons, setLessons] = useState<LessonResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [authorFilter, setAuthorFilter] = useState<number | null>(lessonsFilters.authorId);
  const [topicFilter, setTopicFilter] = useState<number | null>(lessonsFilters.topicId);
  const [deleteLesson, setDeleteLesson] = useState<LessonResponse | null>(null);

  // Persist filters to context
  useEffect(() => {
    setLessonsFilters({ authorId: authorFilter, topicId: topicFilter });
  }, [authorFilter, topicFilter, setLessonsFilters]);

  const totalPages = Math.ceil(total / limit);

  const fetchLessons = async () => {
    setIsLoading(true);
    try {
      const response = await lessonService.getAll({
        page: currentPage,
        limit,
        search: searchQuery || undefined,
        author_id: authorFilter || undefined,
        topic_id: topicFilter || undefined,
      });
      setLessons(response.items);
      setTotal(response.total);
    } catch (error) {
      toast({
        title: t('lesson.loadError'),
        description: error instanceof Error ? error.message : t('lesson.loadError'),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setLessonsPagination({ page: currentPage, limit });
  }, [currentPage, limit, setLessonsPagination]);

  useEffect(() => {
    fetchLessons();
  }, [currentPage, limit, searchQuery, authorFilter, topicFilter]);

  const handleDelete = async () => {
    if (!deleteLesson) return;
    try {
      await lessonService.delete(deleteLesson.id);
      toast({ title: t('lesson.deleted'), description: t('lesson.deleteSuccess') });
      fetchLessons();
    } catch (error) {
      toast({ title: t('lesson.deleteError'), description: error instanceof Error ? error.message : t('lesson.deleteError'), variant: "destructive" });
    } finally {
      setDeleteLesson(null);
    }
  };

  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Layout>
      <div className={`space-y-4 sm:space-y-6 animate-fade-in ${currentAudio ? "pb-24" : ""}`}>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-start sm:items-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">{t('sidebar.lessons')}</h2>
          <Button onClick={() => navigate("/lessons/create")} className="bg-gradient-primary hover:opacity-90 gap-2 w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            {t('lesson.createTitle')}
          </Button>
        </div>

        <Card className="shadow-elegant">
          <CardHeader className="p-3 sm:p-6">
            <div className="flex flex-col gap-3 sm:gap-4">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder={t('lesson.searchLessons')} value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} className="pl-10" />
                </div>
                <Select value={limit.toString()} onValueChange={(value) => { setLimit(Number(value)); setCurrentPage(1); }}>
                  <SelectTrigger className="w-full sm:w-[120px]"><SelectValue placeholder="Limit" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="20">20 {t('pagination.perPage')}</SelectItem>
                    <SelectItem value="50">50 {t('pagination.perPage')}</SelectItem>
                    <SelectItem value="100">100 {t('pagination.perPage')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4">
                <FilterSelect endpoint="/v1/admin/author" value={authorFilter} onChange={(value) => { setAuthorFilter(value); setTopicFilter(null); setCurrentPage(1); }} placeholder={t('lesson.filterByAuthor')} className="w-full sm:w-[200px]" />
                <FilterSelect endpoint="/v1/admin/topic" value={topicFilter} onChange={(value) => { setTopicFilter(value); setCurrentPage(1); }} placeholder={t('lesson.filterByTopic')} className="w-full sm:w-[200px]" authorId={authorFilter} />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-3 sm:p-6">
            {/* Mobile card view */}
            <div className="sm:hidden space-y-3">
              {isLoading ? (
                <p className="text-center text-muted-foreground py-8">{t('common.loading')}</p>
              ) : lessons.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">{t('lesson.noLessons')}</p>
              ) : (
                lessons.map((lesson, index) => (
                  <div key={lesson.id} onClick={() => navigate(`/lessons/${lesson.id}/edit`)} className="p-3 border rounded-lg cursor-pointer hover:bg-muted/50 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      {lesson.cover_image_path ? (<img src={fileService.getFileUrl(lesson.cover_image_path)} alt={lesson.title} className="w-full h-full object-cover" />) : (<span className="text-muted-foreground text-xs flex items-center justify-center h-full">-</span>)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{lesson.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDuration(lesson.audio.duration)}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); play(lesson.audio.path, lesson.title, undefined, lesson.audio.duration, lesson.cover_image_path); }} className="h-8 w-8 p-0 text-primary">
                        {currentAudio?.url === lesson.audio.path && isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteLesson(lesson); }} className="h-8 w-8 p-0 text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {/* Desktop table view */}
            <div className="hidden sm:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">{t('lesson.order')}</TableHead>
                    <TableHead className="w-16">{t('common.image')}</TableHead>
                    <TableHead>{t('lesson.name')}</TableHead>
                    <TableHead>{t('dashboard.columns.created')}</TableHead>
                    <TableHead className="text-center">{t('lesson.duration')}</TableHead>
                    <TableHead className="text-center">{t('lesson.audio')}</TableHead>
                    <TableHead className="text-right">{t('dashboard.columns.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">{t('common.loading')}</TableCell></TableRow>
                  ) : lessons.length === 0 ? (
                    <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">{t('lesson.noLessons')}</TableCell></TableRow>
                  ) : (
                    lessons.map((lesson, index) => (
                      <TableRow key={lesson.id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/lessons/${lesson.id}/edit`)}>
                        <TableCell className="text-muted-foreground">{(currentPage - 1) * limit + index + 1}</TableCell>
                        <TableCell>
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                            {lesson.cover_image_path ? (<img src={fileService.getFileUrl(lesson.cover_image_path)} alt={lesson.title} className="w-full h-full object-cover" />) : (<span className="text-muted-foreground text-xs">-</span>)}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{lesson.title}</TableCell>
                        <TableCell>{formatDate(lesson.created_at)}</TableCell>
                        <TableCell className="text-center">{formatDuration(lesson.audio.duration)}</TableCell>
                        <TableCell className="text-center">
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); play(lesson.audio.path, lesson.title, undefined, lesson.audio.duration, lesson.cover_image_path); }} className="text-primary hover:text-primary hover:bg-primary/10">
                            {currentAudio?.url === lesson.audio.path && isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </Button>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteLesson(lesson); }} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
            <PaginationBar currentPage={currentPage} totalPages={totalPages} total={total} isLoading={isLoading} onPageChange={setCurrentPage} />
          </CardContent>
        </Card>
      </div>
      <AlertDialog open={!!deleteLesson} onOpenChange={() => setDeleteLesson(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('lesson.confirmDelete')}</AlertDialogTitle>
            <AlertDialogDescription>{t('lesson.deleteWarning', { name: deleteLesson?.title })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{t('common.delete')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Lessons;
