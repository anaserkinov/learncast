export interface AuthorResponse {
  id: number;
  name: string;
  avatar_path?: string | null;
  created_at: string;
  lesson_count: number;
}

export interface AuthorCURequest {
  name: string;
  avatar_path?: string | null;
}
