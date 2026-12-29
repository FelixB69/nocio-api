import { AuthService } from '@thallesp/nestjs-better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Auth } from '@/contexts/user/infrastructure/auth';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
});
beforeEach(() => app.reset());
afterEach(() => vi.useRealTimers());
afterAll(() => app.stop());

const ALICE = { name: 'Alice', email: 'alice@nocio.example', password: 'correct-horse' };

const waitMinutes = (minutes: number) =>
  vi.useFakeTimers({ toFake: ['Date'], now: Date.now() + minutes * 60_000 });

const userFields = (body: unknown) => Object.keys((body as { user: object }).user).sort();

async function openPasswordLink(): Promise<string> {
  const response = await app.openLink(app.mailer.lastLinkTo(ALICE.email)).expect(302);
  const page = new URL(response.headers.location!);
  return page.searchParams.get('token')!;
}

describe('Authentication', () => {
  it('should open a session, given a confirmed sign-up', async () => {
    const cookies = await app.openSession(ALICE);

    const response = await app.http.get('/users/me').set('Cookie', cookies).expect(200);

    expect(response.body).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/) as string,
      name: 'Alice',
      email: 'alice@nocio.example',
      emailVerified: true,
      image: null,
      weddingId: null,
    });
  });

  it('should open a session, given the right password', async () => {
    await app.openSession(ALICE);

    const signIn = await app.http
      .post('/api/auth/sign-in/email')
      .send({ email: 'ALICE@nocio.example', password: ALICE.password })
      .expect(200);

    const cookies = signIn.get('Set-Cookie')!;
    expect(cookies.join()).toContain('HttpOnly');
    await app.http.get('/users/me').set('Cookie', cookies).expect(200);
  });

  it('should answer 401, given a wrong password', async () => {
    await app.openSession(ALICE);

    const response = await app.http
      .post('/api/auth/sign-in/email')
      .send({ email: ALICE.email, password: 'wrong-password' })
      .expect(401);

    expect(response.body).toMatchObject({ code: 'INVALID_EMAIL_OR_PASSWORD' });
  });

  it('should close the session, given a sign-out', async () => {
    const cookies = await app.openSession(ALICE);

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

describe('Email confirmation', () => {
  it('should open no session, given a sign-up', async () => {
    const response = await app.signUp(ALICE).expect(200);

    expect(response.get('Set-Cookie')).toBeUndefined();
    expect(response.body).toMatchObject({ token: null });
  });

  it('should send a link, given a sign-up', async () => {
    await app.signUp(ALICE);

    expect(app.mailer.sent).toHaveLength(1);
    expect(app.mailer.sent[0]).toMatchObject({
      to: ALICE.email,
      subject: 'Confirmez votre email',
    });
    expect(app.mailer.lastLinkTo(ALICE.email)).toContain(
      'http://localhost:3001/api/auth/verify-email?token=',
    );
  });

  it('should refuse the sign-in and send a new link, given an unconfirmed email', async () => {
    await app.signUp(ALICE);

    const response = await app.signIn(ALICE).expect(403);

    expect(response.body).toMatchObject({ code: 'EMAIL_NOT_VERIFIED' });
    expect(response.get('Set-Cookie')).toBeUndefined();
    expect(app.mailer.sent).toHaveLength(2);
  });

  it('should send nothing, given an unconfirmed email and a wrong password', async () => {
    await app.signUp(ALICE);

    await app.signIn({ ...ALICE, password: 'wrong-password' }).expect(401);

    expect(app.mailer.sent).toHaveLength(1);
  });

  it('should lead to the sign-in page without opening a session, given the link', async () => {
    await app.signUp(ALICE);

    const response = await app.openLink(app.mailer.lastLinkTo(ALICE.email)).expect(302);

    expect(response.headers.location).toBe('http://localhost:3000/connexion?confirmation=1');
    expect(response.get('Set-Cookie')).toBeUndefined();
    await app.signIn(ALICE).expect(200);
  });

  it('should lead to the sign-in page with an error, given a forged link', async () => {
    await app.signUp(ALICE);
    const link = new URL(app.mailer.lastLinkTo(ALICE.email));
    link.searchParams.set('token', 'forged');

    const response = await app.openLink(link.href).expect(302);

    expect(response.headers.location).toBe(
      'http://localhost:3000/connexion?confirmation=1&error=INVALID_TOKEN',
    );
    await app.signIn(ALICE).expect(403);
  });

  it.each([
    [59, 'http://localhost:3000/connexion?confirmation=1'],
    [61, 'http://localhost:3000/connexion?confirmation=1&error=TOKEN_EXPIRED'],
  ])('should expire after an hour, given a link opened after %i minutes', async (minutes, page) => {
    await app.signUp(ALICE);
    waitMinutes(minutes);

    const response = await app.openLink(app.mailer.lastLinkTo(ALICE.email)).expect(302);

    expect(response.headers.location).toBe(page);
  });

  it('should send a new link, given a request for one', async () => {
    await app.signUp(ALICE);

    await app.http
      .post('/api/auth/send-verification-email')
      .send({ email: ALICE.email })
      .expect(200);

    expect(app.mailer.sent).toHaveLength(2);
  });

  it('should answer as for a new account, given an email already used', async () => {
    await app.openSession(ALICE);

    const known = await app.signUp(ALICE).expect(200);
    const unknown = await app.signUp({ ...ALICE, email: 'bob@nocio.example' }).expect(200);

    expect(known.body).toMatchObject({ token: null });
    expect(userFields(known.body)).toEqual(userFields(unknown.body));
  });

  it('should warn the owner of the email, given an email already used', async () => {
    await app.openSession(ALICE);

    await app.signUp({ ...ALICE, password: 'another-password' }).expect(200);

    expect(app.mailer.sent.at(-1)).toMatchObject({ subject: 'Vous avez déjà un compte' });
    expect(app.mailer.lastLinkTo(ALICE.email)).toBe('http://localhost:3000/mot-de-passe-oublie');
  });

  it('should keep the first password, given an email already used', async () => {
    await app.openSession(ALICE);

    await app.signUp({ ...ALICE, password: 'another-password' }).expect(200);

    await app.signIn(ALICE).expect(200);
    await app.signIn({ ...ALICE, password: 'another-password' }).expect(401);
  });

  it('should keep the account, given a mail server that fails', async () => {
    app.mailer.failing = true;

    await app.signUp(ALICE).expect(200);

    await app.signIn(ALICE).expect(403);
  });
});

describe('Password reset', () => {
  it('should send a link, given the email of an account', async () => {
    await app.openSession(ALICE);

    await app.requestPasswordReset(ALICE.email).expect(200);

    expect(app.mailer.sent.at(-1)).toMatchObject({
      to: ALICE.email,
      subject: 'Choisissez un nouveau mot de passe',
    });
  });

  it('should give the same answer and send nothing, given an unknown email', async () => {
    await app.openSession(ALICE);
    const known = await app.requestPasswordReset(ALICE.email).expect(200);
    app.mailer.reset();

    const unknown = await app.requestPasswordReset('bob@nocio.example').expect(200);

    expect(unknown.body).toEqual(known.body);
    expect(app.mailer.sent).toHaveLength(0);
  });

  it('should not wait for the mail server, given the email of an account', async () => {
    await app.openSession(ALICE);
    app.mailer.stalled = true;

    await app.requestPasswordReset(ALICE.email).expect(200);
  });

  it.each([
    [59, /^http:\/\/localhost:3000\/nouveau-mot-de-passe\?token=\w+$/],
    [61, /^http:\/\/localhost:3000\/nouveau-mot-de-passe\?error=INVALID_TOKEN$/],
  ])('should expire after an hour, given a link opened after %i minutes', async (minutes, page) => {
    await app.openSession(ALICE);
    await app.requestPasswordReset(ALICE.email);
    waitMinutes(minutes);

    const response = await app.openLink(app.mailer.lastLinkTo(ALICE.email)).expect(302);

    expect(response.headers.location).toMatch(page);
  });

  it('should replace the password, given a new one', async () => {
    await app.openSession(ALICE);
    await app.requestPasswordReset(ALICE.email);
    const token = await openPasswordLink();

    await app.resetPassword(token, 'new-password').expect(200);

    await app.signIn({ ...ALICE, password: 'new-password' }).expect(200);
    await app.signIn(ALICE).expect(401);
  });

  it('should close the open sessions, given a new password', async () => {
    const cookies = await app.openSession(ALICE);
    await app.requestPasswordReset(ALICE.email);
    const token = await openPasswordLink();

    await app.resetPassword(token, 'new-password').expect(200);

    await app.http.get('/users/me').set('Cookie', cookies).expect(401);
  });

  it('should lock out a stranger, given an account they created with the email of someone else', async () => {
    const stranger = { ...ALICE, password: 'stranger-password' };
    await app.signUp(stranger);
    await app.requestPasswordReset(ALICE.email);
    const token = await openPasswordLink();

    await app.resetPassword(token, ALICE.password).expect(200);

    await app.signIn(stranger).expect(401);
    await app.signIn(ALICE).expect(403);
    await app.openLink(app.mailer.lastLinkTo(ALICE.email)).expect(302);
    await app.signIn(ALICE).expect(200);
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
