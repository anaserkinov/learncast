import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAudio } from "@/lib/contexts/AudioContext";
import { usePagination } from "@/lib/contexts/PaginationContext";
import Layout from "@/lib/components/Layout";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Card, CardContent, CardHeader } from "@/lib/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/lib/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/lib/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/lib/components/ui/alert-dialog";
import { Plus, Search, Trash2 } from "lucide-react";
import PaginationBar from "@/lib/components/PaginationBar";
import { topicService, fileService, TopicWithAuthorResponse } from "@/lib";
import { useToast } from "@/lib/hooks/use-toast";
import { formatDate } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import FilterSelect from "@/lib/components/FilterSelect";

const Topics = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { currentAudio } = useAudio();
  const { topicsPagination, setTopicsPagination } = usePagination();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(topicsPagination.page);
  const [limit, setLimit] = useState(topicsPagination.limit);
  const [topics, setTopics] = useState<TopicWithAuthorResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteTopic, setDeleteTopic] = useState<TopicWithAuthorResponse | null>(null);
  const [authorFilter, setAuthorFilter] = useState<number | null>(null);

  const totalPages = Math.ceil(total / limit);

  const fetchTopics = async () => {
    setIsLoading(true);
    try {
      const response = await topicService.getAll({ 
        page: currentPage, 
        limit, 
        search: searchQuery || undefined,
        author_id: authorFilter || undefined,
      });
      setTopics(response.items);
      setTotal(response.total);
    } catch (error) {
      toast({ title: t('topic.loadError'), description: error instanceof Error ? error.message : t('topic.loadError'), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { setTopicsPagination({ page: currentPage, limit }); }, [currentPage, limit, setTopicsPagination]);
  useEffect(() => { fetchTopics(); }, [currentPage, limit, searchQuery, authorFilter]);

  const handleDelete = async () => {
    if (!deleteTopic) return;
    try {
      await topicService.delete(deleteTopic.topic.id);
      toast({ title: t('topic.deleted'), description: t('topic.deleteSuccess') });
      fetchTopics();
    } catch (error) {
      toast({ title: t('topic.deleteError'), description: error instanceof Error ? error.message : t('topic.deleteError'), variant: "destructive" });
    } finally {
      setDeleteTopic(null);
    }
  };

  const formatDuration = (milliseconds: number) => {
    const seconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  return (
    <Layout>
      <div className={`space-y-6 animate-fade-in ${currentAudio ? "pb-24" : ""}`}>
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <h2 className="text-3xl font-bold text-foreground">{t('sidebar.topics')}</h2>
          <Button onClick={() => navigate("/topics/create")} className="bg-gradient-primary hover:opacity-90 gap-2"><Plus className="h-4 w-4" />{t('topic.createTitle')}</Button>
        </div>
        <Card className="shadow-elegant">
          <CardHeader>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder={t('dashboard.searchTopics')} value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} className="pl-10" />
                </div>
                <Select value={limit.toString()} onValueChange={(value) => { setLimit(Number(value)); setCurrentPage(1); }}>
                  <SelectTrigger className="w-[120px]"><SelectValue placeholder="Limit" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="20">20 {t('pagination.perPage')}</SelectItem>
                    <SelectItem value="50">50 {t('pagination.perPage')}</SelectItem>
                    <SelectItem value="100">100 {t('pagination.perPage')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-4">
                <FilterSelect 
                  endpoint="/v1/admin/author" 
                  value={authorFilter} 
                  onChange={(value) => { setAuthorFilter(value); setCurrentPage(1); }} 
                  placeholder={t('topic.filterByAuthor')} 
                  className="w-full sm:w-[200px]" 
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">{t('common.image')}</TableHead>
                    <TableHead>{t('topic.name')}</TableHead>
                    <TableHead>{t('dashboard.columns.created')}</TableHead>
                    <TableHead className="text-center">{t('dashboard.columns.lessons')}</TableHead>
                    <TableHead className="text-center">{t('topic.duration')}</TableHead>
                    <TableHead>{t('topic.description')}</TableHead>
                    <TableHead className="text-right">{t('dashboard.columns.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (<TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">{t('common.loading')}</TableCell></TableRow>) : topics.length === 0 ? (<TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">{t('dashboard.noTopics')}</TableCell></TableRow>) : (
                    topics.map((topic) => (
                      <TableRow key={topic.topic.id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/topics/${topic.topic.id}/edit`)}>
                        <TableCell><div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex items-center justify-center">{topic.topic.cover_image_path ? (<img src={fileService.getFileUrl(topic.topic.cover_image_path)} alt={topic.topic.title} className="w-full h-full object-cover" />) : (<span className="text-muted-foreground text-xs">-</span>)}</div></TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{topic.topic.title}</span>
                            {topic.author && (
                              <span className="text-xs text-muted-foreground">{topic.author.name}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{formatDate(topic.topic.created_at)}</TableCell>
                        <TableCell className="text-center">{topic.topic.lesson_count}</TableCell>
                        <TableCell className="text-center">{formatDuration(topic.topic.total_duration)}</TableCell>
                        <TableCell className="max-w-xs truncate">{topic.topic.description || "-"}</TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteTopic(topic); }} className="text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button></TableCell>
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
      <AlertDialog open={!!deleteTopic} onOpenChange={() => setDeleteTopic(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{t('topic.confirmDelete')}</AlertDialogTitle><AlertDialogDescription>{t('topic.deleteWarning', { name: deleteTopic?.topic.title })}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{t('common.delete')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Topics;