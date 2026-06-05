import { createContext, useContext, useState, useRef, useEffect, ReactNode } from "react";
import { fileService } from "@/lib";

interface AudioContextType {
  currentAudio: {
    url: string;
    title: string;
    topicTitle?: string;
    duration: number;
    imagePath?: string;
  } | null;
  isPlaying: boolean;
  currentTime: number;
  play: (url: string, title: string, topicTitle?: string, duration?: number, imagePath?: string) => void;
  pause: () => void;
  stop: () => void;
  seek: (time: number) => void;
  toggle: () => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider = ({ children }: { children: ReactNode }) => {
  const [currentAudio, setCurrentAudio] = useState<AudioContextType["currentAudio"]>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      
      audioRef.current.addEventListener("timeupdate", () => {
        setCurrentTime(audioRef.current?.currentTime || 0);
      });

      audioRef.current.addEventListener("ended", () => {
        setIsPlaying(false);
        setCurrentTime(0);
        setCurrentAudio(null);
      });

      audioRef.current.addEventListener("error", () => {
        setIsPlaying(false);
        console.error("Audio playback error");
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  const play = async (url: string, title: string, topicTitle?: string, duration: number = 0, imagePath?: string) => {
    if (!audioRef.current) return;

    // If same audio, just toggle play/pause
    if (currentAudio?.url === url) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    // Load new audio - use URL directly since auth is now in cookies
    try {
      const audioUrl = fileService.getFileUrl(url);
      audioRef.current.src = audioUrl;
      setCurrentAudio({ url, title, topicTitle, duration, imagePath });
      setCurrentTime(0);
      await audioRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Error playing audio:", error);
      setIsPlaying(false);
    }
  };

  const pause = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const stop = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
      setCurrentAudio(null);
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggle = () => {
    if (isPlaying) {
      pause();
    } else if (audioRef.current && currentAudio) {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <AudioContext.Provider
      value={{
        currentAudio,
        isPlaying,
        currentTime,
        play,
        pause,
        stop,
        seek,
        toggle,
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error("useAudio must be used within an AudioProvider");
  }
  return context;
};
