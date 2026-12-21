import { existsSync } from 'node:fs';

/** The e2e tests empty the tables: refuse anything that is not clearly a test database. */
export function testDatabaseUrl(): string {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const url = process.env.TEST_DATABASE_URL || 'postgres://nocio:nocio@localhost:5435/nocio_test';
  if (!new URL(url).pathname.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL must point to a database whose name ends with "_test"');
  }
  return url;
}
