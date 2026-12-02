import type { APIResponse } from '@playwright/test';
import { BaseClient } from './BaseClient';

export class AuthClient extends BaseClient {
  login(username: string, password: string, expiresInMins = 30): Promise<APIResponse> {
    return this.post('/auth/login', { username, password, expiresInMins });
  }

  me(): Promise<APIResponse> {
    return this.get('/auth/me');
  }
}
