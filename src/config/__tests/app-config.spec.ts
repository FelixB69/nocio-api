import { describe, expect, it } from 'vitest';
import { parseConfig } from '../app-config';

describe('parseConfig', () => {
  it('should use the defaults, given an empty environment', () => {
    const config = parseConfig({});

    expect(config).toEqual({
      port: 3001,
      webOrigin: 'http://localhost:3000',
      authUrl: 'http://localhost:3001',
      authSecret: 'nocio-local-secret-never-use-it-in-production',
      databaseUrl: 'postgres://nocio:nocio@localhost:5434/nocio',
      smtpUrl: null,
      mailFrom: 'Nocio <noreply@nocio.localhost>',
    });
  });

  it('should drop the trailing slash of the origin, given a URL ending with one', () => {
    const config = parseConfig({ WEB_ORIGIN: 'https://nocio.example/' });

    expect(config.webOrigin).toBe('https://nocio.example');
  });

  it('should follow the port, given no BETTER_AUTH_URL', () => {
    const config = parseConfig({ PORT: '4000' });

    expect(config.authUrl).toBe('http://localhost:4000');
  });

  it.each(['BETTER_AUTH_SECRET', 'SMTP_URL', 'MAIL_FROM'])(
    'should require %s, given a production environment',
    (key) => {
      const env = {
        NODE_ENV: 'production',
        BETTER_AUTH_SECRET: 'a-production-secret-of-32-characters',
        SMTP_URL: 'smtps://user:password@smtp.example:465',
        MAIL_FROM: 'Nocio <noreply@nocio.example>',
      };

      expect(() => parseConfig({ ...env, [key]: '' })).toThrow(`${key} is required in production`);
    },
  );

  it.each([
    ['PORT', 'abc'],
    ['PORT', '70000'],
    ['WEB_ORIGIN', 'localhost'],
    ['BETTER_AUTH_URL', 'localhost'],
    ['BETTER_AUTH_SECRET', 'too-short'],
    ['DATABASE_URL', 'mysql://localhost'],
    ['SMTP_URL', 'smtp.example:465'],
    ['MAIL_FROM', 'Nocio'],
  ])('should reject the configuration, given %s=%s', (key, value) => {
    expect(() => parseConfig({ [key]: value })).toThrow(key);
  });
});
