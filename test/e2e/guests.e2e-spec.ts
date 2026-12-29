import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { GuestEntity } from '@/contexts/guest/infrastructure/entities/guest.entity';
import type { GuestGroupResponse } from '@/contexts/guest/presentation/dtos/guest-group.response';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
  await app.openWedding();
});
beforeEach(() => app.clearGuests());
afterAll(() => app.stop());

const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';

const guestNames = async () =>
  (await app.guestGroups()).map(({ guests }) => guests.map(({ name }) => name));

const countGuests = () => app.get(DataSource).getRepository(GuestEntity).count();

describe('Guest groups', () => {
  it('should list the groups by name, given several ones', async () => {
    await app.createGuestGroup('Zumba', 'Adam');
    await app.createGuestGroup('Équipe de foot', 'Zoé');
    await app.createGuestGroup('Famille Martin', 'Bruno');
    await app.createGuestGroup('escalade', 'Chloé');

    const names = (await app.guestGroups()).map(({ name }) => name);

    expect(names).toEqual(['Équipe de foot', 'escalade', 'Famille Martin', 'Zumba']);
  });

  it('should rename the group and keep its guests, given a group name only', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir', 'Chloé');
    const [{ guests }] = (await app.guestGroups()) as [GuestGroupResponse];

    await app.http.patch(`/guest-groups/${id}`).send({ name: ' Les voisins ' }).expect(204);

    expect(await app.guestGroups()).toEqual([{ id, name: 'Les voisins', guests }]);
  });

  it('should wait for every answer, given a new group', async () => {
    const id = await app.createGuestGroup(' Les cousins ', ' Samir ', 'Chloé');

    expect(await app.guestGroups()).toEqual([
      {
        id,
        name: 'Les cousins',
        guests: [
          { id: expect.any(String) as string, name: 'Samir', status: 'PENDING' },
          { id: expect.any(String) as string, name: 'Chloé', status: 'PENDING' },
        ],
      },
    ]);
  });

  it('should rename, add and remove guests, given the three changes at once', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir', 'Chloé', 'Inès');
    const [samir, chloe] = (await app.guestGroups())[0]!.guests;

    await app.http
      .patch(`/guest-groups/${id}`)
      .send({
        guests: [{ id: chloe!.id, name: 'Chloë' }, { name: 'Paul' }],
        removedGuestIds: [samir!.id],
      })
      .expect(204);

    expect(await guestNames()).toEqual([['Chloë', 'Inès', 'Paul']]);
    expect(await countGuests()).toBe(3);
  });

  it('should keep both guests, given two additions at the same time', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');

    const add = (name: string) =>
      app.http.patch(`/guest-groups/${id}`).send({ guests: [{ name }] });
    const responses = await Promise.all([add('Chloé'), add('Inès')]);

    expect(responses.map(({ status }) => status)).toEqual([204, 204]);
    const [names] = await guestNames();
    expect(names!.toSorted()).toEqual(['Chloé', 'Inès', 'Samir']);
  });

  it('should keep the answer, given a new name', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');
    const guestId = (await app.guestGroups())[0]!.guests[0]!.id;
    const answers = [{ guestId, status: 'ATTENDING' }];
    await app.http.patch(`/guest-groups/${id}/answers`).send({ answers }).expect(204);

    await app.http
      .patch(`/guest-groups/${id}`)
      .send({ guests: [{ id: guestId, name: 'Sami' }] })
      .expect(204);

    expect((await app.guestGroups())[0]!.guests).toEqual([
      { id: guestId, name: 'Sami', status: 'ATTENDING' },
    ]);
  });

  it('should delete the guests with their group, given a deletion', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir', 'Chloé');
    await app.createGuestGroup('Mamie Jo', 'Mamie Jo');

    await app.http.delete(`/guest-groups/${id}`).expect(204);

    expect(await guestNames()).toEqual([['Mamie Jo']]);
    expect(await countGuests()).toBe(1);
  });
});

describe('Guest answers', () => {
  it('should let each guest answer differently, given two answers', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir', 'Chloé', 'Inès');
    const [samir, chloe] = (await app.guestGroups())[0]!.guests;

    await app.http
      .patch(`/guest-groups/${id}/answers`)
      .send({
        answers: [
          { guestId: samir!.id, status: 'DECLINED' },
          { guestId: chloe!.id, status: 'ATTENDING' },
        ],
      })
      .expect(204);

    const { guests } = (await app.guestGroups())[0]!;
    expect(guests.map(({ status }) => status)).toEqual(['DECLINED', 'ATTENDING', 'PENDING']);
  });

  it('should record no answer at all, given a guest of another group', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');
    await app.createGuestGroup('Zoé', 'Zoé');
    const [samir, zoe] = (await app.guestGroups()).map(({ guests }) => guests[0]!);

    const response = await app.http
      .patch(`/guest-groups/${id}/answers`)
      .send({
        answers: [
          { guestId: samir!.id, status: 'ATTENDING' },
          { guestId: zoe!.id, status: 'ATTENDING' },
        ],
      })
      .expect(404);

    expect(response.body).toMatchObject({ code: 'GUEST.NOT_FOUND' });
    const statuses = (await app.guestGroups()).map(({ guests }) => guests[0]!.status);
    expect(statuses).toEqual(['PENDING', 'PENDING']);
  });
});

describe('Guest errors', () => {
  it.each([
    ['no group name', { guests: [{ name: 'Samir' }] }, 'REQUEST.VALIDATION_FAILED'],
    ['a blank group name', { name: ' ', guests: [{ name: 'Samir' }] }, 'GUEST_GROUP.NAME_REQUIRED'],
    ['no guest', { name: 'Les cousins', guests: [] }, 'GUEST_GROUP.EMPTY'],
    ['a blank guest name', { name: 'Les cousins', guests: [{ name: ' ' }] }, 'GUEST.NAME_REQUIRED'],
    ['a missing list', { name: 'Les cousins' }, 'REQUEST.VALIDATION_FAILED'],
    ['a list of names', { name: 'Les cousins', guests: ['Samir'] }, 'REQUEST.VALIDATION_FAILED'],
    ['a null guest', { name: 'Les cousins', guests: [null] }, 'REQUEST.VALIDATION_FAILED'],
    [
      'an answer',
      { name: 'Les cousins', guests: [{ name: 'Samir', status: 'ATTENDING' }] },
      'REQUEST.VALIDATION_FAILED',
    ],
  ])('should refuse the creation with 400, given %s', async (_, body, code) => {
    const response = await app.http.post('/guest-groups').send(body).expect(400);

    expect(response.body).toMatchObject({ code });
    expect(await countGuests()).toBe(0);
  });

  it('should name the invalid field, given a list of guests', async () => {
    const response = await app.http
      .post('/guest-groups')
      .send({ name: 'Les cousins', guests: [{ name: 'Samir' }, { name: 3 }] })
      .expect(400);

    expect(response.body).toMatchObject({
      details: { 'guests.1.name': ['name must be a string'] },
    });
  });

  it.each([
    ['a blank name', { name: ' ' }, 'GUEST_GROUP.NAME_REQUIRED'],
    ['a null name', { name: null }, 'REQUEST.VALIDATION_FAILED'],
  ])('should refuse to rename the group with 400, given %s', async (_, body, code) => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');

    const response = await app.http.patch(`/guest-groups/${id}`).send(body).expect(400);

    expect(response.body).toMatchObject({ code });
    expect((await app.guestGroups())[0]!.name).toBe('Les cousins');
  });

  it('should refuse the removal of every guest with 400, given their ids', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');
    const guestId = (await app.guestGroups())[0]!.guests[0]!.id;

    const response = await app.http
      .patch(`/guest-groups/${id}`)
      .send({ removedGuestIds: [guestId] })
      .expect(400);

    expect(response.body).toMatchObject({ code: 'GUEST_GROUP.EMPTY' });
    expect(await guestNames()).toEqual([['Samir']]);
  });

  it.each([
    ['an unknown status', { answers: [{ guestId: UNKNOWN_ID, status: 'MAYBE' }] }],
    ['no answer', { answers: [] }],
  ])('should refuse the answers with 400, given %s', async (_, body) => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');

    const response = await app.http.patch(`/guest-groups/${id}/answers`).send(body).expect(400);

    expect(response.body).toMatchObject({ code: 'REQUEST.VALIDATION_FAILED' });
  });

  it('should answer 404, given an unknown group', async () => {
    const answers = [{ guestId: UNKNOWN_ID, status: 'ATTENDING' }];

    await app.http.patch(`/guest-groups/${UNKNOWN_ID}`).send({}).expect(404);
    await app.http.patch(`/guest-groups/${UNKNOWN_ID}/answers`).send({ answers }).expect(404);
    await app.http.delete(`/guest-groups/${UNKNOWN_ID}`).expect(404);
  });
});

describe('Guest access', () => {
  it('should answer 401, given no session', async () => {
    await app.http.get('/guest-groups').set('Cookie', []).expect(401);
  });

  it('should hide the group, given a user of another wedding', async () => {
    const id = await app.createGuestGroup('Les cousins', 'Samir');
    const guestId = (await app.guestGroups())[0]!.guests[0]!.id;
    const eve = await app.openSession({
      name: 'Eve',
      email: 'eve@nocio.example',
      password: 'correct-horse',
    });
    await app.http.post('/wedding').set('Cookie', eve).expect(201);

    const list = await app.http.get('/guest-groups').set('Cookie', eve).expect(200);
    await app.http
      .patch(`/guest-groups/${id}`)
      .set('Cookie', eve)
      .send({ guests: [{ name: 'Eve' }] })
      .expect(404);
    await app.http
      .patch(`/guest-groups/${id}/answers`)
      .set('Cookie', eve)
      .send({ answers: [{ guestId, status: 'DECLINED' }] })
      .expect(404);
    await app.http.delete(`/guest-groups/${id}`).set('Cookie', eve).expect(404);

    expect(list.body).toEqual([]);
    expect(await app.guestGroups()).toEqual([
      {
        id,
        name: 'Les cousins',
        guests: [{ id: guestId, name: 'Samir', status: 'PENDING' }],
      },
    ]);
  });
});
