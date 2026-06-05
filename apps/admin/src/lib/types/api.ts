// Base API types

export interface BaseResponse<T> {
  code: number;
  message?: string;
  data: T;
}

export interface PagingResponse<T> {
  items: T[];
  total: number;
  has_next: boolean;
}

export interface PagingParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface Credentials {
  access_token: string;
  refresh_token: string;
}
