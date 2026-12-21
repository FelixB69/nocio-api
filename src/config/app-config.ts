import { existsSync } from 'node:fs';
import { isURL, isUUID } from 'class-validator';

export interface AppConfig {
  readonly port: number;
  readonly webOrigin: string;
  readonly databaseUrl: string;
  readonly weddingId: string;
}

const DEFAULTS = {
  PORT: '3001',
  WEB_ORIGIN: 'http://localhost:3000',
  DATABASE_URL: 'postgres://nocio:nocio@localhost:5434/nocio',
  WEDDING_ID: '00000000-0000-4000-8000-000000000001',
};

export function parseConfig(env: NodeJS.ProcessEnv): AppConfig {
  const read = (key: keyof typeof DEFAULTS) => env[key]?.trim() || DEFAULTS[key];

  const port = Number(read('PORT'));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  const webOrigin = read('WEB_ORIGIN');
  if (!isURL(webOrigin, { require_tld: false, require_protocol: true })) {
    throw new Error('WEB_ORIGIN must be an absolute URL');
  }

  const databaseUrl = read('DATABASE_URL');
  if (!/^postgres(ql)?:\/\//.test(databaseUrl)) {
    throw new Error('DATABASE_URL must be a postgres:// URL');
  }

  const weddingId = read('WEDDING_ID');
  if (!isUUID(weddingId)) throw new Error('WEDDING_ID must be a UUID');

  return { port, webOrigin: webOrigin.replace(/\/$/, ''), databaseUrl, weddingId };
}

/** Variables already set in the environment win over the `.env` file. */
export function loadConfig(): AppConfig {
  if (existsSync('.env')) process.loadEnvFile('.env');
  return parseConfig(process.env);
}
