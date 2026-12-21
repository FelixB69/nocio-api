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

  it('should require a secret, given a production environment', () => {
    expect(() => parseConfig({ NODE_ENV: 'production' })).toThrow('BETTER_AUTH_SECRET');
  });

  it.each([
    ['PORT', 'abc'],
    ['PORT', '70000'],
    ['WEB_ORIGIN', 'localhost'],
    ['BETTER_AUTH_URL', 'localhost'],
    ['BETTER_AUTH_SECRET', 'too-short'],
    ['DATABASE_URL', 'mysql://localhost'],
  ])('should reject the configuration, given %s=%s', (key, value) => {
    expect(() => parseConfig({ [key]: value })).toThrow(key);
  });
});
