// Load .env when present; CI passes variables directly.
try {
  process.loadEnvFile();
} catch {
  // No .env file: fall back to the public demo values below.
}

// The fallbacks are the public demo values the practice apps publish,
// so the suite runs out of the box with no setup.
export const config = {
  uiBaseUrl: process.env.UI_BASE_URL ?? 'https://www.saucedemo.com',
  apiBaseUrl: process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com',
  saucePassword: process.env.SAUCE_PASSWORD ?? 'secret_sauce',
  bookerUsername: process.env.BOOKER_USERNAME ?? 'admin',
  bookerPassword: process.env.BOOKER_PASSWORD ?? 'password123',
} as const;
