import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { BoardResponse } from '@/contexts/board/ticket/presentation/dtos/board.response';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
});
beforeEach(() => app.reset());
afterAll(() => app.stop());

const UNKNOWN_CODE = '00000000-0000-4000-8000-00000000ffff';

const openSession = (name: string) =>
  app.openSession({ name, email: `${name}@nocio.example`, password: 'correct-horse' });

const createWedding = (cookies: string[]) => app.http.post('/wedding').set('Cookie', cookies);

const joinWedding = (cookies: string[], invitationCode: string) =>
  app.http.post('/wedding/join').set('Cookie', cookies).send({ invitationCode });

const updateWedding = (cookies: string[], body: object) =>
  app.http.patch('/wedding').set('Cookie', cookies).send(body);

async function weddingDate(cookies: string[]): Promise<string | null> {
  const response = await app.http.get('/wedding').set('Cookie', cookies).expect(200);
  return (response.body as { date: string | null }).date;
}

async function maxBudgetInCents(cookies: string[]): Promise<number | null> {
  const response = await app.http.get('/wedding').set('Cookie', cookies).expect(200);
  return (response.body as { maxBudgetInCents: number | null }).maxBudgetInCents;
}

async function invitationCode(cookies: string[]): Promise<string> {
  const response = await app.http.get('/wedding').set('Cookie', cookies).expect(200);
  return (response.body as { invitationCode: string }).invitationCode;
}

async function memberNames(cookies: string[]): Promise<string[]> {
  const response = await app.http.get('/wedding').set('Cookie', cookies).expect(200);
  return (response.body as { memberNames: string[] }).memberNames;
}

async function todoTitles(cookies: string[]): Promise<string[]> {
  const response = await app.http.get('/board').set('Cookie', cookies).expect(200);
  return (response.body as BoardResponse).columns[0]!.tickets.map(({ title }) => title);
}

const countWeddings = () => app.get(DataSource).getRepository(WeddingEntity).count();

describe('Wedding', () => {
  it('should share one board, given a partner who joins with the invitation code', async () => {
    const alice = await openSession('alice');
    const bob = await openSession('bob');
    await createWedding(alice).expect(201);

    await joinWedding(bob, await invitationCode(alice)).expect(204);

    await app.http.post('/tickets').set('Cookie', alice).send({ title: 'Lieu' }).expect(201);
    expect(await todoTitles(bob)).toEqual(['Lieu']);
  });

  it('should keep the boards apart, given two weddings', async () => {
    const alice = await openSession('alice');
    const eve = await openSession('eve');
    await createWedding(alice).expect(201);
    await createWedding(eve).expect(201);
    const ticket = await app.http.post('/tickets').set('Cookie', alice).send({ title: 'Lieu' });
    const { id } = ticket.body as { id: string };

    await app.http.delete(`/tickets/${id}`).set('Cookie', eve).expect(404);

    expect(await todoTitles(eve)).toEqual([]);
    expect(await todoTitles(alice)).toEqual(['Lieu']);
  });

  it('should show the wedding of the user, given a creation', async () => {
    const alice = await openSession('alice');
    const before = await app.http.get('/users/me').set('Cookie', alice).expect(200);

    const created = await createWedding(alice).expect(201);

    const after = await app.http.get('/users/me').set('Cookie', alice).expect(200);
    expect(before.body).toMatchObject({ weddingId: null });
    expect(after.body).toMatchObject({ weddingId: (created.body as { id: string }).id });
  });

  it('should create only one wedding, given several requests at once', async () => {
    const alice = await openSession('alice');

    const responses = await Promise.all(Array.from({ length: 4 }, () => createWedding(alice)));

    expect(responses.map(({ status }) => status).sort()).toEqual([201, 409, 409, 409]);
    expect(await countWeddings()).toBe(1);
  });

  it('should answer 409 to a join, given a user who already has a wedding', async () => {
    const alice = await openSession('alice');
    const eve = await openSession('eve');
    await createWedding(alice).expect(201);
    await createWedding(eve).expect(201);

    const response = await joinWedding(eve, await invitationCode(alice)).expect(409);

    expect(response.body).toMatchObject({ code: 'WEDDING.ALREADY_JOINED' });
  });

  it('should name its creator only, given a partner who has not joined yet', async () => {
    const alice = await openSession('alice');
    await openSession('bob');

    await createWedding(alice).expect(201);

    expect(await memberNames(alice)).toEqual(['alice']);
  });

  it('should name both partners in the same order, given a partner whose account is older', async () => {
    const bob = await openSession('bob');
    const alice = await openSession('alice');
    await createWedding(alice).expect(201);

    await joinWedding(bob, await invitationCode(alice)).expect(204);

    expect(await memberNames(alice)).toEqual(['bob', 'alice']);
    expect(await memberNames(bob)).toEqual(['bob', 'alice']);
  });

  it('should keep the names apart, given two weddings', async () => {
    const alice = await openSession('alice');
    const eve = await openSession('eve');
    await createWedding(alice).expect(201);
    await createWedding(eve).expect(201);

    expect(await memberNames(alice)).toEqual(['alice']);
    expect(await memberNames(eve)).toEqual(['eve']);
  });

  it('should have no date, given a wedding just created', async () => {
    const alice = await openSession('alice');

    await createWedding(alice).expect(201);

    expect(await weddingDate(alice)).toBeNull();
  });

  it('should show the date to both partners, given an update', async () => {
    const alice = await openSession('alice');
    const bob = await openSession('bob');
    await createWedding(alice).expect(201);
    await joinWedding(bob, await invitationCode(alice)).expect(204);

    await updateWedding(alice, { date: '2027-06-19' }).expect(204);

    expect(await weddingDate(bob)).toBe('2027-06-19');
  });

  it('should erase the date only, given null', async () => {
    const alice = await openSession('alice');
    await createWedding(alice).expect(201);
    const code = await invitationCode(alice);
    await updateWedding(alice, { date: '2027-06-19' }).expect(204);

    await updateWedding(alice, { date: null }).expect(204);

    expect(await weddingDate(alice)).toBeNull();
    expect(await invitationCode(alice)).toBe(code);
  });

  it('should share the maximum budget, given an amount then null', async () => {
    const alice = await openSession('alice');
    const bob = await openSession('bob');
    await createWedding(alice).expect(201);
    await joinWedding(bob, await invitationCode(alice)).expect(204);
    await updateWedding(alice, { date: '2027-06-19' }).expect(204);
    expect(await maxBudgetInCents(bob)).toBeNull();

    await updateWedding(alice, { maxBudgetInCents: 2_000_000 }).expect(204);
    expect(await maxBudgetInCents(bob)).toBe(2_000_000);

    await updateWedding(bob, { maxBudgetInCents: null }).expect(204);
    expect(await maxBudgetInCents(alice)).toBeNull();
    expect(await weddingDate(alice)).toBe('2027-06-19');
  });

  it('should leave the other weddings alone, given an update', async () => {
    const alice = await openSession('alice');
    const eve = await openSession('eve');
    await createWedding(alice).expect(201);
    await createWedding(eve).expect(201);

    await updateWedding(alice, { date: '2027-06-19' }).expect(204);

    expect(await weddingDate(eve)).toBeNull();
  });

  it.each([
    ['a day that does not exist', { date: '2027-06-31' }, 'WEDDING.INVALID_DATE'],
    ['a number', { date: 20270619 }, 'REQUEST.VALIDATION_FAILED'],
    ['a negative budget', { maxBudgetInCents: -1 }, 'AMOUNT.INVALID'],
    ['a budget in letters', { maxBudgetInCents: '20000' }, 'REQUEST.VALIDATION_FAILED'],
    ['another field', { invitationCode: UNKNOWN_CODE }, 'REQUEST.VALIDATION_FAILED'],
  ])('should refuse an update, given %s', async (_, body, error) => {
    const alice = await openSession('alice');
    await createWedding(alice).expect(201);

    const response = await updateWedding(alice, body).expect(400);

    expect(response.body).toMatchObject({ code: error });
  });

  it('should answer 404 to an update, given a user without a wedding', async () => {
    const alice = await openSession('alice');

    const response = await updateWedding(alice, { date: '2027-06-19' }).expect(404);

    expect(response.body).toMatchObject({ code: 'WEDDING.NOT_FOUND' });
  });

  it.each([
    ['an unknown code', UNKNOWN_CODE, 404, 'WEDDING.INVITATION_NOT_FOUND'],
    ['a malformed code', '42', 400, 'REQUEST.VALIDATION_FAILED'],
  ])('should refuse a join, given %s', async (_, code, status, error) => {
    const alice = await openSession('alice');

    const response = await joinWedding(alice, code).expect(status);

    expect(response.body).toMatchObject({ code: error });
  });

  it.each(['/wedding', '/board', '/categories'])(
    'should answer 404 to GET %s, given a user without a wedding',
    async (path) => {
      const alice = await openSession('alice');

      const response = await app.http.get(path).set('Cookie', alice).expect(404);

      expect(response.body).toMatchObject({ code: 'WEDDING.NOT_FOUND' });
    },
  );

  it.each([
    ['get', '/wedding'],
    ['post', '/wedding'],
    ['patch', '/wedding'],
    ['post', '/wedding/join'],
    ['get', '/board'],
    ['post', '/tickets'],
    ['patch', `/tickets/${UNKNOWN_CODE}`],
    ['patch', `/tickets/${UNKNOWN_CODE}/move`],
    ['delete', `/tickets/${UNKNOWN_CODE}`],
    ['get', '/categories'],
    ['post', '/categories'],
    ['patch', `/categories/${UNKNOWN_CODE}`],
    ['delete', `/categories/${UNKNOWN_CODE}`],
  ] as const)('should answer 401 to %s %s, given no session', async (method, path) => {
    const response = await app.http[method](path).expect(401);

    expect(response.body).toMatchObject({ code: 'AUTH.UNAUTHENTICATED' });
  });

  it('should refuse a wedding id sent to Better Auth, given a sign-up or a profile update', async () => {
    const alice = await openSession('alice');
    const eve = await openSession('eve');
    const { id } = (await createWedding(alice).expect(201)).body as { id: string };

    const refusal = { code: 'FIELD_NOT_ALLOWED', message: 'weddingId is not allowed to be set' };

    await app.http
      .post('/api/auth/sign-up/email')
      .send({ name: 'M', email: 'm@nocio.example', password: 'correct-horse', weddingId: id })
      .expect(400, refusal);
    await app.http
      .post('/api/auth/update-user')
      .set('Cookie', eve)
      .set('Origin', 'http://localhost:3000')
      .send({ weddingId: id })
      .expect(400, refusal);

    const me = await app.http.get('/users/me').set('Cookie', eve).expect(200);
    expect(me.body).toMatchObject({ weddingId: null });
  });
});
