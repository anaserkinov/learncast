import { apiClient } from "../api/client";

interface UploadUrlResponse {
  upload_url: string;
  file_key: string;
}

class FileService {
  // Original upload method for images - POST directly to /v1/file
  async upload(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", file.name);

    return apiClient.request<string>("/v1/file", {
      method: "POST",
      body: formData,
    });
  }

  // New two-step upload for audio files with progress callback
  async uploadAudio(file: File, onProgress?: (progress: number) => void): Promise<string> {
    // Step 1: Get upload URL and file key
    const { upload_url, file_key } = await this.getUploadUrl(file.name, file.size, file.type);

    // Step 2: Upload file to the provided URL with progress tracking
    await this.uploadWithProgress(upload_url, file, onProgress);

    // Return the file key to be used as audio_path
    return file_key;
  }

  private uploadWithProgress(url: string, file: File, onProgress?: (progress: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable && onProgress) {
          const progress = Math.round((event.loaded / event.total) * 100);
          onProgress(progress);
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error("Failed to upload file"));
        }
      });

      xhr.addEventListener("error", () => reject(new Error("Failed to upload file")));
      xhr.addEventListener("abort", () => reject(new Error("Upload aborted")));

      xhr.open("PUT", url);
      xhr.send(file);
    });
  }

  private async getUploadUrl(fileName: string, fileLength: number, mimeType: string): Promise<UploadUrlResponse> {
    const params = new URLSearchParams({
      file_name: fileName,
      file_length: fileLength.toString(),
      mime_type: mimeType,
    });
    return apiClient.request<UploadUrlResponse>(`/v1/file/upload-url?${params.toString()}`, {
      method: "GET",
    });
  }

  getFileUrl(path: string): string {
    if (!path) return "";
    return `${apiClient.getBaseUrl()}/v1/file/${path}`;
  }
}

export const fileService = new FileService();
