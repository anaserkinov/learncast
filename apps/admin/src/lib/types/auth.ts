import { Credentials } from "./api";

export interface UserResponse {
  id: number;
  first_name: string;
  last_name?: string | null;
  email?: string | null;
  avatar_path?: string | null;
  telegram_username?: string | null;
  created_at: string;
  updated_at: string;
}

export type LoginMethod = "telegram" | "google";

export interface TelegramLoginData {
  id_token: string;
}

export interface GoogleLoginData {
  id_token: string;
}

export interface SignInRequest {
  method: LoginMethod;
  data: TelegramLoginData | GoogleLoginData;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface LoginResponse {
  user: UserResponse;
  credentials: Credentials;
}
