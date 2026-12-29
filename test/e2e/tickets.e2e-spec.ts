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

describe('Board journey', () => {
  it('should follow a ticket from its creation to its deletion', async () => {
    const categoryId = await app.createCategory('Lieu');
    await app.createTicket('Premier');
    const id = await app.createTicket('Réserver la salle');

    await app.http
      .patch(`/tickets/${id}`)
      .send({ categoryId, description: 'Acompte', dueDate: '2027-01-14' })
      .expect(204);
    await app.http
      .patch(`/tickets/${id}/move`)
      .send({ status: 'IN_PROGRESS', position: 0 })
      .expect(204);

    const { columns } = await app.board();
    expect(columns.map(({ status }) => status)).toEqual(['TODO', 'IN_PROGRESS', 'DONE']);
    expect(columns[1]!.tickets).toEqual([
      {
        id,
        title: 'Réserver la salle',
        description: 'Acompte',
        dueDate: '2027-01-14',
        status: 'IN_PROGRESS',
        position: 0,
        category: { id: categoryId, name: 'Lieu', color: 'GREEN' },
        createdAt: expect.any(String) as string,
        updatedAt: expect.any(String) as string,
      },
    ]);

    await app.http.delete(`/categories/${categoryId}`).expect(204);
    expect((await app.board()).columns[1]!.tickets[0]).toMatchObject({ id, category: null });

    await app.http.delete(`/tickets/${id}`).expect(204);
    expect(await app.titles()).toEqual({ TODO: ['Premier'], IN_PROGRESS: [], DONE: [] });
  });
});

describe('PATCH /tickets/:id/move', () => {
  it('should persist the order, given moves up, down and out of bounds', async () => {
    const [a, , c] = [
      await app.createTicket('A'),
      await app.createTicket('B'),
      await app.createTicket('C'),
    ];

    await app.http.patch(`/tickets/${c}/move`).send({ status: 'TODO', position: 0 }).expect(204);
    expect((await app.titles()).TODO).toEqual(['C', 'A', 'B']);

    await app.http.patch(`/tickets/${a}/move`).send({ status: 'TODO', position: 99 }).expect(204);
    expect((await app.titles()).TODO).toEqual(['C', 'B', 'A']);
  });

  it('should keep contiguous positions, given concurrent creations and moves', async () => {
    const ids = await Promise.all(
      Array.from({ length: 12 }, (_, index) => app.createTicket(`T${index}`)),
    );

    await Promise.all(
      ids.map((id, index) =>
        app.http
          .patch(`/tickets/${id}/move`)
          .send({ status: index % 2 ? 'DONE' : 'IN_PROGRESS', position: index % 3 })
          .expect(204),
      ),
    );

    const titles = await app.titles();
    expect(titles.TODO).toEqual([]);
    expect([...titles.IN_PROGRESS!, ...titles.DONE!]).toHaveLength(12);
  });
});

describe('PATCH /tickets/:id', () => {
  it('should clear the category and keep the title, given a null category', async () => {
    const categoryId = await app.createCategory('Lieu');
    const id = await app.createTicket('A', categoryId);

    await app.http.patch(`/tickets/${id}`).send({ categoryId: null }).expect(204);

    const { columns } = await app.board();
    expect(columns[0]!.tickets[0]).toMatchObject({ title: 'A', category: null });
  });
});

describe('Due date', () => {
  it('should give back the same day until it is cleared, given a ticket created with it', async () => {
    const response = await app.http
      .post('/tickets')
      .send({ title: 'A', dueDate: '2027-06-19' })
      .expect(201);
    const { id } = response.body as { id: string };
    const dueDate = async () => (await app.board()).columns[0]!.tickets[0]!.dueDate;
    expect(await dueDate()).toBe('2027-06-19');

    await app.http.patch(`/tickets/${id}/move`).send({ status: 'TODO', position: 0 }).expect(204);
    await app.http.patch(`/tickets/${id}`).send({ title: 'B' }).expect(204);
    expect(await dueDate()).toBe('2027-06-19');

    await app.http.patch(`/tickets/${id}`).send({ dueDate: null }).expect(204);
    expect(await dueDate()).toBeNull();
  });

  it('should be accepted, given a day already gone', async () => {
    const id = await app.createTicket('A');

    await app.http.patch(`/tickets/${id}`).send({ dueDate: '2020-01-01' }).expect(204);

    expect((await app.board()).columns[0]!.tickets[0]!.dueDate).toBe('2020-01-01');
  });
});

describe('Errors', () => {
  it.each([
    ['a missing title', {}, 'REQUEST.VALIDATION_FAILED'],
    ['a blank title', { title: '  ' }, 'TICKET.TITLE_REQUIRED'],
    ['a title of 121 characters', { title: 'a'.repeat(121) }, 'TICKET.TITLE_TOO_LONG'],
    ['an unknown field', { title: 'A', status: 'DONE' }, 'REQUEST.VALIDATION_FAILED'],
    [
      'a due date that does not exist',
      { title: 'A', dueDate: '2027-02-30' },
      'TICKET.INVALID_DUE_DATE',
    ],
    ['a due date that is not text', { title: 'A', dueDate: 20270114 }, 'REQUEST.VALIDATION_FAILED'],
    ['a malformed category id', { title: 'A', categoryId: '42' }, 'REQUEST.VALIDATION_FAILED'],
  ])('should answer 400 to POST /tickets, given %s', async (_, body, code) => {
    const response = await app.http.post('/tickets').send(body).expect(400);

    expect(response.body).toMatchObject({ code, message: expect.any(String) as string });
  });

  it('should answer 400, given malformed JSON', async () => {
    const response = await app.http
      .post('/tickets')
      .set('Content-Type', 'application/json')
      .send('{"title":')
      .expect(400);

    expect(response.body).toEqual({
      code: 'REQUEST.MALFORMED',
      message: 'Malformed request',
    });
  });

  it.each([
    ['a null title', '', { title: null }],
    ['a negative position', '/move', { status: 'TODO', position: -1 }],
    ['an unknown status', '/move', { status: 'LATER', position: 0 }],
  ])('should answer 400 to PATCH, given %s', async (_, path, body) => {
    const id = await app.createTicket('A');

    await app.http.patch(`/tickets/${id}${path}`).send(body).expect(400);

    expect((await app.titles()).TODO).toEqual(['A']);
  });

  it('should answer 400, given a malformed ticket id', async () => {
    const response = await app.http.delete('/tickets/42').expect(400);

    expect(response.body).toMatchObject({ code: 'ID.INVALID' });
  });

  it('should answer 404 to every ticket route, given an unknown ticket', async () => {
    const path = `/tickets/${UNKNOWN_ID}`;

    const responses = [
      await app.http.patch(path).send({ title: 'A' }),
      await app.http.patch(`${path}/move`).send({ status: 'DONE', position: 0 }),
      await app.http.delete(path),
    ];

    for (const { status, body } of responses) {
      expect(status).toBe(404);
      expect(body).toEqual({ code: 'TICKET.NOT_FOUND', message: 'Ticket not found' });
    }
  });

  it('should answer 404 and create nothing, given an unknown category', async () => {
    const response = await app.http
      .post('/tickets')
      .send({ title: 'A', categoryId: UNKNOWN_ID })
      .expect(404);

    expect(response.body).toMatchObject({ code: 'CATEGORY.NOT_FOUND' });
    expect((await app.titles()).TODO).toEqual([]);
  });

  it('should answer 404 in the common format, given an unknown route', async () => {
    const response = await app.http.get('/nowhere').expect(404);

    expect(response.body).toMatchObject({ code: 'ROUTE.NOT_FOUND' });
  });
});
