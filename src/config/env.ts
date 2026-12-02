/**
 * Central environment config. Every value can be overridden with an
 * environment variable so the same suite runs against any environment.
 */
export const env = {
  baseUrl: process.env.BASE_URL ?? 'https://www.saucedemo.com',
  apiUrl: process.env.API_URL ?? 'https://dummyjson.com',
  password: process.env.USER_PASSWORD ?? 'secret_sauce',
  apiUsername: process.env.API_USERNAME ?? 'emilys',
  apiPassword: process.env.API_PASSWORD ?? 'emilyspass',
  isCI: !!process.env.CI,
} as const;

export const AUTH_FILE = 'playwright/.auth/standard-user.json';
