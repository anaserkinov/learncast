import { AuthorResponse } from "./author";
import { TopicResponse } from "./topic";

export interface FileResponse {
  path: string;
  size: number;
  duration: number;
}

export interface LessonResponse {
  id: number;
  title: string;
  description?: string | null;
  cover_image_path?: string | null;
  audio: FileResponse;
  listen_count: number;
  created_at: string;
  author?: AuthorResponse;
  topic?: TopicResponse | null;
}

export interface LessonCURequest {
  author_id: number;
  title: string;
  audio_path: string;
  description?: string | null;
  cover_image_path?: string | null;
  topic_id?: number | null;
}

export interface LessonPageParams {
  page?: number;
  limit?: number;
  search?: string;
  order?: "asc" | "desc";
  sort?: "snip_count" | "created_at";
  author_id?: number;
  topic_id?: number;
  favourite?: boolean;
  status?: "not_started" | "in_progress" | "completed";
}
