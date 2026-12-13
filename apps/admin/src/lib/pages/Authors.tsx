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
import { authorService, fileService, AuthorResponse } from "@/lib";
import { useToast } from "@/lib/hooks/use-toast";
import { formatDate } from "@/lib/utils";
import { useTranslation } from "react-i18next";

const Authors = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useTranslation();
  const { currentAudio } = useAudio();
  const { authorsPagination, setAuthorsPagination } = usePagination();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(authorsPagination.page);
  const [limit, setLimit] = useState(authorsPagination.limit);
  const [authors, setAuthors] = useState<AuthorResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteAuthor, setDeleteAuthor] = useState<AuthorResponse | null>(null);

  const totalPages = Math.ceil(total / limit);

  const fetchAuthors = async () => {
    setIsLoading(true);
    try {
      const response = await authorService.getAll({ page: currentPage, limit, search: searchQuery || undefined });
      setAuthors(response.items);
      setTotal(response.total);
    } catch (error) {
      toast({ title: t('author.loadError'), description: error instanceof Error ? error.message : t('author.loadError'), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { setAuthorsPagination({ page: currentPage, limit }); }, [currentPage, limit, setAuthorsPagination]);
  useEffect(() => { fetchAuthors(); }, [currentPage, limit, searchQuery]);

  const handleDelete = async () => {
    if (!deleteAuthor) return;
    try {
      await authorService.delete(deleteAuthor.id);
      toast({ title: t('author.deleted'), description: t('author.deleteSuccess') });
      fetchAuthors();
    } catch (error) {
      toast({ title: t('author.deleteError'), description: error instanceof Error ? error.message : t('author.deleteError'), variant: "destructive" });
    } finally {
      setDeleteAuthor(null);
    }
  };

  return (
    <Layout>
      <div className={`space-y-6 animate-fade-in ${currentAudio ? "pb-24" : ""}`}>
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <h2 className="text-3xl font-bold text-foreground">{t('sidebar.authors')}</h2>
          <Button onClick={() => navigate("/authors/create")} className="bg-gradient-primary hover:opacity-90 gap-2"><Plus className="h-4 w-4" />{t('author.createTitle')}</Button>
        </div>
        <Card className="shadow-elegant">
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder={t('author.searchAuthors')} value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }} className="pl-10" />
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
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">{t('common.image')}</TableHead>
                    <TableHead>{t('author.name')}</TableHead>
                    <TableHead>{t('dashboard.columns.created')}</TableHead>
                    <TableHead className="text-center">{t('dashboard.columns.lessons')}</TableHead>
                    <TableHead className="text-right">{t('dashboard.columns.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (<TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">{t('common.loading')}</TableCell></TableRow>) : authors.length === 0 ? (<TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-8">{t('author.noAuthors')}</TableCell></TableRow>) : (
                    authors.map((author) => (
                      <TableRow key={author.id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/authors/${author.id}/edit`)}>
                        <TableCell><div className="w-10 h-10 rounded-lg overflow-hidden bg-muted flex items-center justify-center">{author.avatar_path ? (<img src={fileService.getFileUrl(author.avatar_path)} alt={author.name} className="w-full h-full object-cover" />) : (<span className="text-muted-foreground text-xs">-</span>)}</div></TableCell>
                        <TableCell className="font-medium">{author.name}</TableCell>
                        <TableCell>{formatDate(author.created_at)}</TableCell>
                        <TableCell className="text-center">{author.lesson_count}</TableCell>
                        <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setDeleteAuthor(author); }} className="text-destructive hover:text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button></TableCell>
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
      <AlertDialog open={!!deleteAuthor} onOpenChange={() => setDeleteAuthor(null)}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{t('author.confirmDelete')}</AlertDialogTitle><AlertDialogDescription>{t('author.deleteWarning', { name: deleteAuthor?.name })}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel><AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{t('common.delete')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Authors;
