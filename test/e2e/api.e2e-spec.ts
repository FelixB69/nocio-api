import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import AppDataSource from '@/database/data-source';
import { seed } from '@/database/seed/seed';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
  await app.reset();
});
afterAll(() => app.stop());

describe('OpenAPI document', () => {
  it('should describe every route, enum and nullable field', async () => {
    const { body } = (await app.http.get('/docs-json').expect(200)) as { body: OpenApi };

    expect(Object.keys(body.paths).sort()).toEqual([
      '/board',
      '/categories',
      '/categories/{id}',
      '/tickets',
      '/tickets/{id}',
      '/tickets/{id}/move',
    ]);
    const { TicketStatus, TicketResponse } = body.components.schemas;
    expect(TicketStatus?.enum).toEqual(['TODO', 'IN_PROGRESS', 'DONE']);
    expect(TicketResponse?.properties?.description).toMatchObject({ nullable: true });
    expect(TicketResponse?.properties?.category).toMatchObject({ nullable: true });
  });
});

describe('CORS', () => {
  it('should allow the front only', async () => {
    const response = await app.http.get('/board').set('Origin', 'http://evil.example');

    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
  });
});

describe('Seed', () => {
  it('should add nothing the second time', async () => {
    const weddingId = '00000000-0000-4000-8000-000000000001';

    const first = await seed(AppDataSource, weddingId);
    const second = await seed(AppDataSource, weddingId);

    expect(first).toEqual({ categories: 7, tickets: 9 });
    expect(second).toEqual({ categories: 0, tickets: 0 });
    expect((await app.titles()).DONE).toEqual([
      'Réserver la salle',
      'Rencontrer le groupe de musique',
    ]);
  });
});

interface OpenApi {
  paths: Record<string, unknown>;
  components: {
    schemas: Record<string, { enum?: string[]; properties?: Record<string, unknown> }>;
  };
}
