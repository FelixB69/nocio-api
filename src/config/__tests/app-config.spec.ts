import { describe, expect, it } from 'vitest';
import { parseConfig } from '../app-config';

describe('parseConfig', () => {
  it('should use the defaults, given an empty environment', () => {
    const config = parseConfig({});

    expect(config).toEqual({
      port: 3001,
      webOrigin: 'http://localhost:3000',
      databaseUrl: 'postgres://nocio:nocio@localhost:5434/nocio',
      weddingId: '00000000-0000-4000-8000-000000000001',
    });
  });

  it('should drop the trailing slash of the origin, given a URL ending with one', () => {
    const config = parseConfig({ WEB_ORIGIN: 'https://nocio.example/' });

    expect(config.webOrigin).toBe('https://nocio.example');
  });

  it.each([
    ['PORT', 'abc'],
    ['PORT', '70000'],
    ['WEB_ORIGIN', 'localhost'],
    ['DATABASE_URL', 'mysql://localhost'],
    ['WEDDING_ID', '42'],
  ])('should reject the configuration, given %s=%s', (key, value) => {
    expect(() => parseConfig({ [key]: value })).toThrow(key);
  });
});
