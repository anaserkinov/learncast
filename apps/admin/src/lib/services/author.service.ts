import { apiClient } from "../api/client";
import { AuthorResponse, AuthorCURequest, PagingResponse, PagingParams } from "../types";

class AuthorService {
  async getAll(params: PagingParams = {}): Promise<PagingResponse<AuthorResponse>> {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append("page", params.page.toString());
    if (params.limit) searchParams.append("limit", params.limit.toString());
    if (params.search) searchParams.append("search", params.search);

    const queryString = searchParams.toString();
    const endpoint = `/v1/admin/author${queryString ? `?${queryString}` : ""}`;
    
    return apiClient.request<PagingResponse<AuthorResponse>>(endpoint);
  }

  async getById(id: number): Promise<AuthorResponse> {
    return apiClient.request<AuthorResponse>(`/v1/admin/author/${id}`);
  }

  async create(data: AuthorCURequest): Promise<AuthorResponse> {
    return apiClient.request<AuthorResponse>("/v1/admin/author", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async update(id: number, data: AuthorCURequest): Promise<AuthorResponse> {
    return apiClient.request<AuthorResponse>(`/v1/admin/author/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete(id: number): Promise<void> {
    await apiClient.request(`/v1/admin/author/${id}`, {
      method: "DELETE",
    });
  }
}

export const authorService = new AuthorService();
