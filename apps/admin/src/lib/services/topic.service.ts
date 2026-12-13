import { apiClient } from "../api/client";
import { TopicWithAuthorResponse, TopicCURequest, PagingResponse, PagingParams } from "../types";

interface TopicPageParams extends PagingParams {
  order?: "asc" | "desc";
  author_id?: number;
  sort?: "snip_count" | "created_at";
  status?: "not_started" | "in_progress" | "completed";
}

class TopicService {
  async getAll(params: TopicPageParams = {}): Promise<PagingResponse<TopicWithAuthorResponse>> {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append("page", params.page.toString());
    if (params.limit) searchParams.append("limit", params.limit.toString());
    if (params.search) searchParams.append("search", params.search);
    if (params.order) searchParams.append("order", params.order);
    if (params.author_id) searchParams.append("author_id", params.author_id.toString());
    if (params.sort) searchParams.append("sort", params.sort);
    if (params.status) searchParams.append("status", params.status);

    const queryString = searchParams.toString();
    const endpoint = `/v1/admin/topic${queryString ? `?${queryString}` : ""}`;
    
    return apiClient.request<PagingResponse<TopicWithAuthorResponse>>(endpoint);
  }

  async getById(id: number): Promise<TopicWithAuthorResponse> {
    return apiClient.request<TopicWithAuthorResponse>(`/v1/admin/topic/${id}`);
  }

  async create(data: TopicCURequest): Promise<TopicWithAuthorResponse> {
    return apiClient.request<TopicWithAuthorResponse>("/v1/admin/topic", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async update(id: number, data: TopicCURequest): Promise<TopicWithAuthorResponse> {
    return apiClient.request<TopicWithAuthorResponse>(`/v1/admin/topic/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete(id: number): Promise<void> {
    await apiClient.request(`/v1/admin/topic/${id}`, {
      method: "DELETE",
    });
  }
}

export const topicService = new TopicService();
