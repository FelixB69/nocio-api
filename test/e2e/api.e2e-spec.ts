import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BoardResponse } from '@/contexts/board/ticket/presentation/dtos/board.response';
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
      '/budget-items',
      '/budget-items/{id}',
      '/budget-items/{id}/quotes',
      '/budget-items/{id}/quotes/{quoteId}',
      '/categories',
      '/categories/{id}',
      '/guest-groups',
      '/guest-groups/{id}',
      '/guest-groups/{id}/answers',
      '/tables',
      '/tables/{id}',
      '/tables/{id}/guests',
      '/tables/{id}/guests/{guestId}',
      '/tickets',
      '/tickets/{id}',
      '/tickets/{id}/move',
      '/users/me',
      '/wedding',
      '/wedding/join',
    ]);
    const { TicketStatus, TicketResponse, GuestStatus, BudgetItemResponse } =
      body.components.schemas;
    expect(TicketStatus?.enum).toEqual(['TODO', 'IN_PROGRESS', 'DONE']);
    expect(GuestStatus?.enum).toEqual(['PENDING', 'ATTENDING', 'DECLINED']);
    expect(TicketResponse?.properties?.description).toMatchObject({ nullable: true });
    expect(TicketResponse?.properties?.category).toMatchObject({ nullable: true });
    expect(BudgetItemResponse?.properties?.estimateInCents).toMatchObject({ nullable: true });
    expect(BudgetItemResponse?.properties?.selectedQuoteId).toMatchObject({ nullable: true });
  });
});

describe('CORS', () => {
  it('should allow the front only, with its cookies', async () => {
    const response = await app.http.get('/board').set('Origin', 'http://evil.example');

    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });
});

describe('Seed', () => {
  it('should add nothing the second time', async () => {
    const first = await seed(AppDataSource);
    const second = await seed(AppDataSource);

    expect(first).toMatchObject({
      categories: 7,
      tickets: 9,
      guestGroups: 6,
      tables: 3,
      budgetItems: 4,
    });
    expect(second).toEqual({
      ...first,
      categories: 0,
      tickets: 0,
      guestGroups: 0,
      tables: 0,
      budgetItems: 0,
    });
  });

  it('should give a board to join, given its invitation code', async () => {
    const { invitationCode } = await seed(AppDataSource);
    const cookies = await app.openSession({
      name: 'Alice',
      email: 'alice@nocio.example',
      password: 'correct-horse',
    });

    await app.http
      .post('/wedding/join')
      .set('Cookie', cookies)
      .send({ invitationCode })
      .expect(204);

    const response = await app.http.get('/board').set('Cookie', cookies).expect(200);
    const { columns } = response.body as BoardResponse;
    expect(columns[2]!.tickets.map(({ title }) => title)).toEqual([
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
