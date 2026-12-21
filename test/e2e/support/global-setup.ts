import { execFileSync } from 'node:child_process';
import { testDatabaseUrl } from './test-database-url';

export default function setup(): void {
  execFileSync('pnpm', ['migration:run'], {
    env: { ...process.env, DATABASE_URL: testDatabaseUrl() },
    stdio: 'pipe',
  });
}
