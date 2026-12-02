import type { APIResponse } from '@playwright/test';
import { BaseClient } from './BaseClient';

export interface ListParams {
  limit?: number;
  skip?: number;
  select?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export class ProductsClient extends BaseClient {
  list(params: ListParams = {}): Promise<APIResponse> {
    return this.get('/products', params as Record<string, string | number>);
  }

  byId(id: number): Promise<APIResponse> {
    return this.get(`/products/${id}`);
  }

  search(query: string): Promise<APIResponse> {
    return this.get('/products/search', { q: query });
  }

  categories(): Promise<APIResponse> {
    return this.get('/products/categories');
  }

  byCategory(slug: string): Promise<APIResponse> {
    return this.get(`/products/category/${slug}`);
  }

  create(body: Record<string, unknown>): Promise<APIResponse> {
    return this.post('/products/add', body);
  }

  update(id: number, body: Record<string, unknown>): Promise<APIResponse> {
    return this.put(`/products/${id}`, body);
  }

  remove(id: number): Promise<APIResponse> {
    return this.delete(`/products/${id}`);
  }
}
