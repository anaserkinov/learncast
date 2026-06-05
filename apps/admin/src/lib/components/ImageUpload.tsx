import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Label } from "@/lib/components/ui/label";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { fileService } from "@/lib";
import { useToast } from "@/lib/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface ImageUploadProps {
  value: string;
  onChange: (path: string) => void;
  label?: string;
}

const ImageUpload = ({ value, onChange, label }: ImageUploadProps) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      toast({
        title: t('common.invalidFileType'),
        description: t('common.imageTypeDescription'),
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const response = await fileService.upload(file);
      onChange(response);
      toast({
        title: t('common.uploadSuccess'),
        description: t('common.imageUploaded'),
      });
    } catch (error) {
      toast({
        title: t('common.uploadFailed'),
        description: error instanceof Error ? error.message : t('common.uploadFailed'),
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemove = () => {
    onChange("");
  };

  return (
    <div className="space-y-2">
      {label && <Label>{label}</Label>}
      
      {value ? (
        <div className="relative w-32 h-32 rounded-lg overflow-hidden border border-border">
          <img
            src={fileService.getFileUrl(value)}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="absolute top-1 right-1 h-6 w-6"
            onClick={handleRemove}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <div className="w-32 h-32 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted/50">
            <ImageIcon className="h-8 w-8 text-muted-foreground" />
          </div>
          <div className="flex flex-col gap-2">
            <Input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handleFileChange}
              disabled={isUploading}
              className="w-auto"
            />
            {isUploading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Upload className="h-4 w-4 animate-spin" />
                {t('common.uploading')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;
