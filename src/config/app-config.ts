import { existsSync } from 'node:fs';
import { isEmail, isURL } from 'class-validator';

export interface AppConfig {
  readonly port: number;
  readonly webOrigin: string;
  readonly authUrl: string;
  readonly authSecret: string;
  readonly databaseUrl: string;
  readonly smtpUrl: string | null;
  readonly mailFrom: string;
}

const DEFAULTS = {
  PORT: '3001',
  WEB_ORIGIN: 'http://localhost:3000',
  BETTER_AUTH_SECRET: 'nocio-local-secret-never-use-it-in-production',
  DATABASE_URL: 'postgres://nocio:nocio@localhost:5434/nocio',
  MAIL_FROM: 'Nocio <noreply@nocio.localhost>',
};

const REQUIRED_IN_PRODUCTION = ['BETTER_AUTH_SECRET', 'SMTP_URL', 'MAIL_FROM'];

export function parseConfig(env: NodeJS.ProcessEnv): AppConfig {
  const read = (key: keyof typeof DEFAULTS) => env[key]?.trim() || DEFAULTS[key];

  if (env.NODE_ENV === 'production') {
    for (const key of REQUIRED_IN_PRODUCTION) {
      if (!env[key]?.trim()) throw new Error(`${key} is required in production`);
    }
  }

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

  const authSecret = read('BETTER_AUTH_SECRET');
  if (authSecret.length < 32) {
    throw new Error('BETTER_AUTH_SECRET must be at least 32 characters long');
  }

  const databaseUrl = read('DATABASE_URL');
  if (!/^postgres(ql)?:\/\//.test(databaseUrl)) {
    throw new Error('DATABASE_URL must be a postgres:// URL');
  }

  const smtpUrl = env.SMTP_URL?.trim() || null;
  if (smtpUrl !== null && !/^smtps?:\/\//.test(smtpUrl)) {
    throw new Error('SMTP_URL must be a smtps:// or smtp:// URL');
  }

  const mailFrom = read('MAIL_FROM');
  if (!isEmail(mailFrom, { allow_display_name: true, require_tld: false })) {
    throw new Error('MAIL_FROM must be an email address');
  }

  return {
    port,
    webOrigin: webOrigin.replace(/\/$/, ''),
    authUrl,
    authSecret,
    databaseUrl,
    smtpUrl,
    mailFrom,
  };
}

export function loadConfig(): AppConfig {
  if (existsSync('.env')) process.loadEnvFile('.env');
  return parseConfig(process.env);
}
