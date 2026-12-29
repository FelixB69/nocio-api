import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { SeatEntity } from '@/contexts/seating/infrastructure/entities/seat.entity';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
  await app.openWedding();
});
beforeEach(async () => {
  await app.clearTables();
  await app.clearGuests();
});
afterAll(() => app.stop());

const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';

async function createGuests(...names: string[]) {
  const groupId = await app.createGuestGroup(names[0]!, ...names);
  const group = (await app.guestGroups()).find(({ id }) => id === groupId)!;
  return { groupId, guestIds: group.guests.map(({ id }) => id) };
}

const seatGuests = (tableId: string, guestIds: string[]) =>
  app.http.post(`/tables/${tableId}/guests`).send({ guestIds });

const answer = (groupId: string, guestId: string, status: string) =>
  app.http.patch(`/guest-groups/${groupId}/answers`).send({ answers: [{ guestId, status }] });

const countSeats = () => app.get(DataSource).getRepository(SeatEntity).count();

async function guestIdsByTable(): Promise<Record<string, string[]>> {
  const tables = await app.tables();
  return Object.fromEntries(tables.map(({ name, guestIds }) => [name, guestIds]));
}

describe('Tables', () => {
  it('should put the table of the couple first, given older tables', async () => {
    const lilac = await app.createTable('Lilas');
    const roses = await app.createTable('Roses', 10);
    const couple = await app.createTable('Mariés', 6, true);

    expect(await app.tables()).toEqual([
      { id: couple, name: 'Mariés', seatCount: 6, isCoupleTable: true, guestIds: [] },
      { id: lilac, name: 'Lilas', seatCount: 8, isCoupleTable: false, guestIds: [] },
      { id: roses, name: 'Roses', seatCount: 10, isCoupleTable: false, guestIds: [] },
    ]);
  });

  it('should keep the guests, given a new name and fewer seats', async () => {
    const id = await app.createTable('Lilas');
    const { guestIds } = await createGuests('Jo', 'Henri');
    await seatGuests(id, guestIds).expect(204);

    await app.http.patch(`/tables/${id}`).send({ name: 'Roses', seatCount: 2 }).expect(204);

    expect(await app.tables()).toEqual([
      { id, name: 'Roses', seatCount: 2, isCoupleTable: false, guestIds },
    ]);
  });

  it('should keep the guests without a seat, given the deletion of their table', async () => {
    const id = await app.createTable('Lilas');
    const { guestIds } = await createGuests('Jo');
    await seatGuests(id, guestIds).expect(204);

    await app.http.delete(`/tables/${id}`).expect(204);

    expect(await app.tables()).toEqual([]);
    expect(await countSeats()).toBe(0);
    expect(await app.guestGroups()).toHaveLength(1);
  });
});

describe('Seats', () => {
  it('should keep the order of arrival, given guests seated in two times', async () => {
    const id = await app.createTable('Lilas');
    const { guestIds } = await createGuests('Jo', 'Henri', 'Inès');
    const [jo, henri, ines] = guestIds as [string, string, string];

    await seatGuests(id, [ines]).expect(204);
    await seatGuests(id, [henri, jo]).expect(204);

    expect(await guestIdsByTable()).toEqual({ Lilas: [ines, henri, jo] });
  });

  it('should move the guest, given another table', async () => {
    const lilac = await app.createTable('Lilas');
    const roses = await app.createTable('Roses');
    const { guestIds } = await createGuests('Jo', 'Henri');
    const [jo, henri] = guestIds as [string, string];
    await seatGuests(lilac, guestIds).expect(204);

    await seatGuests(roses, [jo]).expect(204);

    expect(await guestIdsByTable()).toEqual({ Lilas: [henri], Roses: [jo] });
    expect(await countSeats()).toBe(2);
  });

  it('should free the seat, given a guest removed twice', async () => {
    const id = await app.createTable('Lilas');
    const { guestIds } = await createGuests('Jo', 'Henri');
    const [jo, henri] = guestIds as [string, string];
    await seatGuests(id, guestIds).expect(204);

    await app.http.delete(`/tables/${id}/guests/${jo}`).expect(204);
    await app.http.delete(`/tables/${id}/guests/${jo}`).expect(204);

    expect(await guestIdsByTable()).toEqual({ Lilas: [henri] });
  });

  it('should seat only one, given two requests at once for the last seat', async () => {
    const id = await app.createTable('Lilas', 2);
    const { guestIds } = await createGuests('Jo', 'Henri', 'Inès');
    const [jo, henri, ines] = guestIds as [string, string, string];
    await seatGuests(id, [jo]).expect(204);

    const responses = await Promise.all([seatGuests(id, [henri]), seatGuests(id, [ines])]);

    expect(responses.map(({ status }) => status).sort()).toEqual([204, 409]);
    expect((await guestIdsByTable()).Lilas).toHaveLength(2);
  });

  it('should have one table for the couple, given two requests at once', async () => {
    const create = (name: string) =>
      app.http.post('/tables').send({ name, seatCount: 8, isCoupleTable: true });

    const responses = await Promise.all([create('Lilas'), create('Roses')]);

    expect(responses.map(({ status }) => status).sort()).toEqual([201, 409]);
    expect(await app.tables()).toHaveLength(1);
  });

  it('should free the seat for good, given a guest who declines then comes back', async () => {
    const id = await app.createTable('Lilas');
    const { groupId, guestIds } = await createGuests('Jo', 'Henri');
    const [jo, henri] = guestIds as [string, string];
    await seatGuests(id, guestIds).expect(204);

    await answer(groupId, jo, 'DECLINED').expect(204);
    expect(await guestIdsByTable()).toEqual({ Lilas: [henri] });

    await answer(groupId, jo, 'ATTENDING').expect(204);
    expect(await guestIdsByTable()).toEqual({ Lilas: [henri] });
  });

  it('should keep the seat, given a guest who confirms or a new guest name', async () => {
    const id = await app.createTable('Lilas');
    const { groupId, guestIds } = await createGuests('Jo');
    const [jo] = guestIds as [string];
    await seatGuests(id, [jo]).expect(204);

    await answer(groupId, jo, 'ATTENDING').expect(204);
    await app.http
      .patch(`/guest-groups/${groupId}`)
      .send({ guests: [{ id: jo, name: 'Mamie Jo' }, { name: 'Papi Henri' }] })
      .expect(204);

    expect(await guestIdsByTable()).toEqual({ Lilas: [jo] });
  });

  it('should free the seats, given a guest then a whole group removed from the list', async () => {
    const id = await app.createTable('Lilas');
    const cousins = await createGuests('Jo', 'Henri');
    const friends = await createGuests('Inès');
    const [jo, henri] = cousins.guestIds as [string, string];
    await seatGuests(id, [jo, henri, ...friends.guestIds]).expect(204);

    await app.http
      .patch(`/guest-groups/${cousins.groupId}`)
      .send({ removedGuestIds: [jo] })
      .expect(204);
    await app.http.delete(`/guest-groups/${friends.groupId}`).expect(204);

    expect(await guestIdsByTable()).toEqual({ Lilas: [henri] });
  });
});

describe('Table errors', () => {
  it.each([
    ['a blank name', { name: ' ', seatCount: 8 }, 'TABLE.NAME_REQUIRED'],
    ['a long name', { name: 'a'.repeat(21), seatCount: 8 }, 'TABLE.NAME_TOO_LONG'],
    ['one seat', { name: 'Lilas', seatCount: 1 }, 'TABLE.INVALID_SEAT_COUNT'],
    ['too many seats', { name: 'Lilas', seatCount: 21 }, 'TABLE.INVALID_SEAT_COUNT'],
    ['a number in letters', { name: 'Lilas', seatCount: '8' }, 'REQUEST.VALIDATION_FAILED'],
    ['no seat count', { name: 'Lilas' }, 'REQUEST.VALIDATION_FAILED'],
    ['guests', { name: 'Lilas', seatCount: 8, guestIds: [] }, 'REQUEST.VALIDATION_FAILED'],
  ])('should refuse the creation with 400, given %s', async (_, body, code) => {
    const response = await app.http.post('/tables').send(body).expect(400);

    expect(response.body).toMatchObject({ code });
    expect(await app.tables()).toEqual([]);
  });

  it('should answer 409 and say how many are seated, given too few seats', async () => {
    const id = await app.createTable('Lilas');
    const { guestIds } = await createGuests('Jo', 'Henri', 'Inès');
    await seatGuests(id, guestIds).expect(204);

    const response = await app.http.patch(`/tables/${id}`).send({ seatCount: 2 }).expect(409);

    expect(response.body).toMatchObject({
      code: 'TABLE.NOT_ENOUGH_SEATS',
      details: { seatCount: 2, neededSeats: 3 },
    });
  });

  it('should answer 409, given a guest who declined', async () => {
    const id = await app.createTable('Lilas');
    const { groupId, guestIds } = await createGuests('Jo');
    await answer(groupId, guestIds[0]!, 'DECLINED').expect(204);

    const response = await seatGuests(id, guestIds).expect(409);

    expect(response.body).toMatchObject({ code: 'TABLE.GUEST_DECLINED' });
  });

  it('should answer 404, given an unknown guest', async () => {
    const id = await app.createTable('Lilas');

    const response = await seatGuests(id, [UNKNOWN_ID]).expect(404);

    expect(response.body).toMatchObject({ code: 'TABLE.GUEST_NOT_FOUND' });
  });

  it.each([
    ['no guest', { guestIds: [] }],
    ['a malformed id', { guestIds: ['42'] }],
  ])('should refuse the guests with 400, given %s', async (_, body) => {
    const id = await app.createTable('Lilas');

    const response = await app.http.post(`/tables/${id}/guests`).send(body).expect(400);

    expect(response.body).toMatchObject({ code: 'REQUEST.VALIDATION_FAILED' });
  });

  it('should answer 404, given an unknown table', async () => {
    const { guestIds } = await createGuests('Jo');

    await app.http.patch(`/tables/${UNKNOWN_ID}`).send({ name: 'Roses' }).expect(404);
    await app.http.delete(`/tables/${UNKNOWN_ID}`).expect(404);
    await seatGuests(UNKNOWN_ID, guestIds).expect(404);
    await app.http.delete(`/tables/${UNKNOWN_ID}/guests/${guestIds[0]}`).expect(404);
  });
});

describe('Table access', () => {
  it('should answer 401, given no session', async () => {
    await app.http.get('/tables').set('Cookie', []).expect(401);
  });

  it('should hide the table and the guests, given a user of another wedding', async () => {
    const id = await app.createTable('Lilas');
    const { guestIds } = await createGuests('Jo');
    const [jo] = guestIds as [string];
    await seatGuests(id, [jo]).expect(204);
    const eve = await app.openSession({
      name: 'Eve',
      email: 'eve@nocio.example',
      password: 'correct-horse',
    });
    await app.http.post('/wedding').set('Cookie', eve).expect(201);
    const created = await app.http
      .post('/tables')
      .set('Cookie', eve)
      .send({ name: 'Eve', seatCount: 8 })
      .expect(201);
    const eveTable = (created.body as { id: string }).id;

    await app.http.patch(`/tables/${id}`).set('Cookie', eve).send({ name: 'Eve' }).expect(404);
    await app.http.delete(`/tables/${id}`).set('Cookie', eve).expect(404);
    await app.http.delete(`/tables/${id}/guests/${jo}`).set('Cookie', eve).expect(404);
    await app.http
      .post(`/tables/${eveTable}/guests`)
      .set('Cookie', eve)
      .send({ guestIds: [jo] })
      .expect(404);

    const list = await app.http.get('/tables').set('Cookie', eve).expect(200);
    expect(list.body).toEqual([
      { id: eveTable, name: 'Eve', seatCount: 8, isCoupleTable: false, guestIds: [] },
    ]);
    expect(await guestIdsByTable()).toEqual({ Lilas: [jo] });
  });
});
