import type {
  AnnotationTask,
  FetchTaskOptions,
  SubmitAnnotationRequest,
  SubmitAnnotationResponse,
} from "./types.ts";

export class ProofOfSpendAPI {
  private baseUrl: string;
  private apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl.replace(/\/$/, ""); // Remove trailing slash
    this.apiKey = apiKey;
  }

  private async request<T>(
    path: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${path}`;
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    // Add API key header if provided
    if (this.apiKey && !this.apiKey.startsWith("Bearer ")) {
      headers["X-API-Key"] = this.apiKey;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const contentType = response.headers.get("content-type");
      let error = `HTTP ${response.status}`;

      if (contentType?.includes("application/json")) {
        try {
          const data = await response.json() as { error?: string; error_description?: string };
          error = data.error || data.error_description || error;
        } catch {
          // Ignore JSON parse errors
        }
      }

      throw new Error(error);
    }

    return response.json() as Promise<T>;
  }

  async fetchTask(options: FetchTaskOptions = {}): Promise<AnnotationTask> {
    const params = new URLSearchParams();
    if (options.category) params.set("category", options.category);
    if (options.userId) params.set("userId", options.userId);

    const query = params.toString() ? `?${params}` : "";
    return this.request<AnnotationTask>(`/annotation-task${query}`);
  }

  async submitAnnotation(
    data: SubmitAnnotationRequest
  ): Promise<SubmitAnnotationResponse> {
    return this.request<SubmitAnnotationResponse>("/submit-annotation", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getCategories(): Promise<string[]> {
    const response = await this.request<{ categories: string[] }>("/task-categories");
    return response.categories;
  }
}
