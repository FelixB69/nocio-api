import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
  await app.openWedding();
});
beforeEach(() => app.clearBoard());
afterAll(() => app.stop());

const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';

describe('Categories', () => {
  it('should list the categories by name whatever the case, given several ones', async () => {
    await app.createCategory('musique');
    await app.createCategory('Lieu');
    await app.createCategory('Tenues', 'VIOLET');

    const response = await app.http.get('/categories').expect(200);

    expect(response.body).toEqual([
      { id: expect.any(String) as string, name: 'Lieu', color: 'GREEN' },
      { id: expect.any(String) as string, name: 'musique', color: 'GREEN' },
      { id: expect.any(String) as string, name: 'Tenues', color: 'VIOLET' },
    ]);
  });

  it('should answer 409, given a name used in another case', async () => {
    await app.createCategory('Décoration');

    const response = await app.http
      .post('/categories')
      .send({ name: 'DÉCORATION', color: 'BLUE' })
      .expect(409);

    expect(response.body).toEqual({
      code: 'CATEGORY.NAME_ALREADY_USED',
      message: 'Une catégorie « DÉCORATION » existe déjà.',
      details: { name: 'DÉCORATION' },
    });
  });

  it('should create only one, given the same name sent several times at once', async () => {
    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        app.http.post('/categories').send({ name: 'Lieu', color: 'BLUE' }),
      ),
    );

    expect(responses.map(({ status }) => status).sort()).toEqual([201, 409, 409, 409, 409]);
  });

  it('should answer 409 to a rename, given the name of another category', async () => {
    await app.createCategory('Lieu');
    const id = await app.createCategory('Musique');

    await app.http.patch(`/categories/${id}`).send({ name: 'lieu' }).expect(409);
    await app.http.patch(`/categories/${id}`).send({ name: 'MUSIQUE', color: 'RED' }).expect(204);

    const response = await app.http.get('/categories').expect(200);
    expect(response.body).toContainEqual({ id, name: 'MUSIQUE', color: 'RED' });
  });

  it.each([
    ['a blank name', { name: ' ', color: 'RED' }, 'CATEGORY.NAME_REQUIRED'],
    ['an unknown color', { name: 'Lieu', color: '#fff' }, 'REQUEST.VALIDATION_FAILED'],
  ])('should answer 400, given %s', async (_, body, code) => {
    const response = await app.http.post('/categories').send(body).expect(400);

    expect(response.body).toMatchObject({ code });
  });

  it('should answer 404, given an unknown category', async () => {
    await app.http.delete(`/categories/${UNKNOWN_ID}`).expect(404);
    await app.http.patch(`/categories/${UNKNOWN_ID}`).send({ color: 'RED' }).expect(404);
  });
});
