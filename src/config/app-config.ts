import { existsSync } from 'node:fs';
import { isURL } from 'class-validator';

export interface AppConfig {
  readonly port: number;
  readonly webOrigin: string;
  readonly authUrl: string;
  readonly authSecret: string;
  readonly databaseUrl: string;
}

const DEFAULTS = {
  PORT: '3001',
  WEB_ORIGIN: 'http://localhost:3000',
  BETTER_AUTH_SECRET: 'nocio-local-secret-never-use-it-in-production',
  DATABASE_URL: 'postgres://nocio:nocio@localhost:5434/nocio',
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

  const authUrl = env.BETTER_AUTH_URL?.trim() || `http://localhost:${port}`;
  if (!isURL(authUrl, { require_tld: false, require_protocol: true })) {
    throw new Error('BETTER_AUTH_URL must be an absolute URL');
  }

  if (env.NODE_ENV === 'production' && !env.BETTER_AUTH_SECRET?.trim()) {
    throw new Error('BETTER_AUTH_SECRET is required in production');
  }
  const authSecret = read('BETTER_AUTH_SECRET');
  if (authSecret.length < 32) {
    throw new Error('BETTER_AUTH_SECRET must be at least 32 characters long');
  }

  const databaseUrl = read('DATABASE_URL');
  if (!/^postgres(ql)?:\/\//.test(databaseUrl)) {
    throw new Error('DATABASE_URL must be a postgres:// URL');
  }

  return {
    port,
    webOrigin: webOrigin.replace(/\/$/, ''),
    authUrl,
    authSecret,
    databaseUrl,
  };
}

export function loadConfig(): AppConfig {
  if (existsSync('.env')) process.loadEnvFile('.env');
  return parseConfig(process.env);
}
