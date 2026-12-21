import { AuthService } from '@thallesp/nestjs-better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Auth } from '@/contexts/user/infrastructure/auth';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
});
beforeEach(() => app.reset());
afterAll(() => app.stop());

const ALICE = { name: 'Alice', email: 'alice@nocio.example', password: 'correct-horse' };

describe('Authentication', () => {
  it('should open a session, given a sign-up', async () => {
    const cookies = await app.signUp(ALICE);

    const response = await app.http.get('/users/me').set('Cookie', cookies).expect(200);

    expect(response.body).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/) as string,
      name: 'Alice',
      email: 'alice@nocio.example',
      emailVerified: false,
      image: null,
      weddingId: null,
    });
  });

  it('should open a session, given the right password', async () => {
    await app.signUp(ALICE);

    const signIn = await app.http
      .post('/api/auth/sign-in/email')
      .send({ email: 'ALICE@nocio.example', password: ALICE.password })
      .expect(200);

    const cookies = signIn.get('Set-Cookie')!;
    expect(cookies.join()).toContain('HttpOnly');
    await app.http.get('/users/me').set('Cookie', cookies).expect(200);
  });

  it('should answer 401, given a wrong password', async () => {
    await app.signUp(ALICE);

    const response = await app.http
      .post('/api/auth/sign-in/email')
      .send({ email: ALICE.email, password: 'wrong-password' })
      .expect(401);

    expect(response.body).toMatchObject({ code: 'INVALID_EMAIL_OR_PASSWORD' });
  });

  it('should answer 422, given an email already used', async () => {
    await app.signUp(ALICE);

    const response = await app.http.post('/api/auth/sign-up/email').send(ALICE).expect(422);

    expect(response.body).toMatchObject({ code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' });
  });

  it('should close the session, given a sign-out', async () => {
    const cookies = await app.signUp(ALICE);

    await app.http
      .post('/api/auth/sign-out')
      .set('Cookie', cookies)
      .set('Origin', 'http://localhost:3000')
      .expect(200);

    await app.http.get('/users/me').set('Cookie', cookies).expect(401);
  });

  it('should answer 401 in the common format, given no session', async () => {
    const response = await app.http.get('/users/me').expect(401);

    expect(response.body).toEqual({
      code: 'AUTH.UNAUTHENTICATED',
      message: 'Vous devez être connecté.',
    });
  });
});

describe('Database schema', () => {
  it('should be the one Better Auth expects, given our own migrations', async () => {
    const { options } = app.get<AuthService<Auth>>(AuthService).instance;

    const pending = await getMigrations(options);

    expect(pending).toMatchObject({ toBeCreated: [], toBeAdded: [] });
    expect((await pending.compileMigrations()).replace(';', '').trim()).toBe('');
  });
});
