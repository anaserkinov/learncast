import { apiClient } from "../api/client";
import { LessonResponse, LessonCURequest, LessonPageParams, PagingResponse } from "../types";

class LessonService {
  async getAll(params: LessonPageParams = {}): Promise<PagingResponse<LessonResponse>> {
    const searchParams = new URLSearchParams();
    
    if (params.page) searchParams.append("page", params.page.toString());
    if (params.limit) searchParams.append("limit", params.limit.toString());
    if (params.search) searchParams.append("search", params.search);
    if (params.order) searchParams.append("order", params.order);
    if (params.sort) searchParams.append("sort", params.sort);
    if (params.author_id) searchParams.append("author_id", params.author_id.toString());
    if (params.topic_id) searchParams.append("topic_id", params.topic_id.toString());
    if (params.favourite !== undefined) searchParams.append("favourite", params.favourite.toString());
    if (params.status) searchParams.append("status", params.status);

    const queryString = searchParams.toString();
    const endpoint = `/v1/admin/lesson${queryString ? `?${queryString}` : ""}`;
    
    return apiClient.request<PagingResponse<LessonResponse>>(endpoint);
  }

  async getById(id: number): Promise<LessonResponse> {
    return apiClient.request<LessonResponse>(`/v1/admin/lesson/${id}`);
  }

  async create(data: LessonCURequest): Promise<LessonResponse> {
    return apiClient.request<LessonResponse>("/v1/admin/lesson", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async update(id: number, data: LessonCURequest): Promise<LessonResponse> {
    return apiClient.request<LessonResponse>(`/v1/admin/lesson/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async delete(id: number): Promise<void> {
    await apiClient.request(`/v1/admin/lesson/${id}`, {
      method: "DELETE",
    });
  }
}

export const lessonService = new LessonService();
