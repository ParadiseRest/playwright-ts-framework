import { type APIRequestContext, type APIResponse, expect } from '@playwright/test';

/** Thin wrapper over Playwright's request context: shared headers, timing and status checks. */
export abstract class BaseClient {
  private token?: string;

  constructor(protected readonly request: APIRequestContext) {}

  setToken(token: string): void {
    this.token = token;
  }

  protected headers(extra: Record<string, string> = {}): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
      ...extra,
    };
  }

  protected async get(url: string, params?: Record<string, string | number>): Promise<APIResponse> {
    return this.request.get(url, { headers: this.headers(), params });
  }

  protected async post(url: string, data: unknown): Promise<APIResponse> {
    return this.request.post(url, { headers: this.headers(), data });
  }

  protected async put(url: string, data: unknown): Promise<APIResponse> {
    return this.request.put(url, { headers: this.headers(), data });
  }

  protected async delete(url: string): Promise<APIResponse> {
    return this.request.delete(url, { headers: this.headers() });
  }

  /** Asserts the status code and returns the parsed JSON body. */
  static async json<T>(response: APIResponse, status = 200): Promise<T> {
    expect(response.status(), `Unexpected status for ${response.url()}`).toBe(status);
    return (await response.json()) as T;
  }
}
