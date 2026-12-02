import { test, expect } from '../../src/fixtures/test';
import { BaseClient } from '../../src/api/BaseClient';
import type { LoginResponse, User } from '../../src/api/types';
import { env } from '../../src/config/env';
import { expectSchema } from '../../src/utils/schema';

test.describe('Auth API', () => {
  test('login returns tokens and /auth/me returns the user', { tag: ['@smoke', '@api'] }, async ({ authApi }) => {
    const login = await BaseClient.json<LoginResponse>(await authApi.login(env.apiUsername, env.apiPassword));
    expectSchema(login, { id: 'number', username: 'string', accessToken: 'string', refreshToken: 'string' }, 'login');
    expect(login.username).toBe(env.apiUsername);
    expect(login.accessToken.split('.')).toHaveLength(3); // JWT: header.payload.signature

    authApi.setToken(login.accessToken);
    const me = await BaseClient.json<User>(await authApi.me());
    expect(me.id).toBe(login.id);
    expect(me.username).toBe(env.apiUsername);
  });

  test('login with a wrong password is rejected', { tag: ['@api', '@negative'] }, async ({ authApi }) => {
    const response = await authApi.login(env.apiUsername, 'wrong-password');
    expect(response.status()).toBe(400);
    expect(((await response.json()) as { message: string }).message).toBeTruthy();
  });

  test('/auth/me without a token is unauthorized', { tag: ['@api', '@negative'] }, async ({ authApi }) => {
    const response = await authApi.me();
    expect([401, 403]).toContain(response.status());
  });

  test('/auth/me with an invalid token is unauthorized', { tag: ['@api', '@negative'] }, async ({ authApi }) => {
    authApi.setToken('not.a.valid-token');
    const response = await authApi.me();
    expect(response.ok()).toBeFalsy();
  });
});
