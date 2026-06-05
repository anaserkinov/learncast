import { useAudio } from "@/lib/contexts/AudioContext";
import { Card } from "@/lib/components/ui/card";
import { Button } from "@/lib/components/ui/button";
import { Slider } from "@/lib/components/ui/slider";
import { Play, Pause, X } from "lucide-react";
import { getAppConfig } from "@/lib/app";
import { fileService } from "@/lib";

const AudioPlayer = () => {
  const { currentAudio, isPlaying, currentTime, toggle, stop, seek } = useAudio();
  const appConfig = getAppConfig();

  if (!currentAudio) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const duration = currentAudio.duration/1000 || 0;
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Get image URL - use lesson image if available, otherwise use app logo
  const imageUrl = currentAudio.imagePath 
    ? fileService.getFileUrl(currentAudio.imagePath)
    : appConfig.appLogo;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 animate-slide-up">
      <Card className="rounded-none border-t shadow-elegant bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <img 
              src={imageUrl}
              alt="Lesson"
              className="w-12 h-12 rounded-md object-cover"
            />
            
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-foreground truncate text-sm">
                {currentAudio.title}
              </p>
              {currentAudio.topicTitle && (
                <p className="text-xs text-muted-foreground truncate">
                  {currentAudio.topicTitle}
                </p>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              className="h-10 w-10 rounded-full hover:bg-primary/10 text-foreground hover:text-foreground"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5" />
              ) : (
                <Play className="h-5 w-5" />
              )}
            </Button>

            <div className="hidden sm:flex items-center gap-3 flex-1 max-w-md">
              <span className="text-xs text-muted-foreground min-w-[40px]">
                {formatTime(currentTime)}
              </span>
              <Slider
                value={[progress]}
                max={100}
                step={0.1}
                onValueChange={(value) => {
                  const newTime = (value[0] / 100) * duration;
                  seek(newTime);
                }}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground min-w-[40px]">
                {formatTime(duration)}
              </span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={stop}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="sm:hidden flex items-center gap-3 mt-2">
            <span className="text-xs text-muted-foreground min-w-[40px]">
              {formatTime(currentTime)}
            </span>
            <Slider
              value={[progress]}
              max={100}
              step={0.1}
              onValueChange={(value) => {
                const newTime = (value[0] / 100) * duration;
                seek(newTime);
              }}
              className="flex-1"
            />
            <span className="text-xs text-muted-foreground min-w-[40px]">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AudioPlayer;
