import { AuthorResponse } from "./author";

export interface TopicWithAuthorResponse {
  topic: TopicResponse;
  author: AuthorResponse;
}

export interface TopicResponse {
  id: number;
  title: string;
  description?: string | null;
  cover_image_path?: string | null;
  created_at: string;
  lesson_count: number;
  total_duration: number;
}

export interface TopicCURequest {
  author_id: number;
  title: string;
  description?: string | null;
  cover_image_path?: string | null;
}
