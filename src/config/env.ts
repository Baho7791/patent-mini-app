import 'dotenv/config';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

export const env = {
  port: Number(process.env.PORT ?? '3000'),
  host: process.env.HOST ?? '0.0.0.0',
  databaseUrl: requireEnv('DATABASE_URL'),
  botToken: requireEnv('BOT_TOKEN'),
};
