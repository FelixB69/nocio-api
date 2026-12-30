import { DataSource } from 'typeorm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { QuoteEntity } from '@/contexts/budget/infrastructure/entities/quote.entity';
import { TestApp } from './support/test-app';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
  await app.openWedding();
});
beforeEach(() => app.clearBudget());
afterAll(() => app.stop());

const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const PERRIN = {
  vendorName: 'Maison Perrin',
  fixedPriceInCents: 50_000,
  pricePerPersonInCents: 8_500,
};
const HALLES = { vendorName: 'Les Halles', fixedPriceInCents: 790_000, pricePerPersonInCents: 0 };

async function addQuote(itemId: string, quote: object): Promise<string> {
  const response = await app.http.post(`/budget-items/${itemId}/quotes`).send(quote).expect(201);
  return (response.body as { id: string }).id;
}

const selectQuote = (itemId: string, selectedQuoteId: string | null) =>
  app.http.patch(`/budget-items/${itemId}`).send({ selectedQuoteId });

const countQuotes = () => app.get(DataSource).getRepository(QuoteEntity).count();

describe('Budget items', () => {
  it('should list the items in order of creation, given one without an estimate', async () => {
    const caterer = await app.createBudgetItem('Traiteur', 800_000);
    const photo = await app.createBudgetItem('Photo');

    expect(await app.budgetItems()).toEqual([
      {
        id: caterer,
        name: 'Traiteur',
        estimateInCents: 800_000,
        quotes: [],
        selectedQuoteId: null,
      },
      { id: photo, name: 'Photo', estimateInCents: null, quotes: [], selectedQuoteId: null },
    ]);
  });

  it('should keep the quotes, given a new name and no estimate anymore', async () => {
    const id = await app.createBudgetItem('Traiteur', 800_000);
    const perrin = await addQuote(id, PERRIN);
    await selectQuote(id, perrin).expect(204);

    await app.http
      .patch(`/budget-items/${id}`)
      .send({ name: 'Repas', estimateInCents: null })
      .expect(204);

    expect(await app.budgetItems()).toEqual([
      {
        id,
        name: 'Repas',
        estimateInCents: null,
        quotes: [{ id: perrin, ...PERRIN }],
        selectedQuoteId: perrin,
      },
    ]);
  });

  it('should delete the quotes too, given the deletion of an item', async () => {
    const id = await app.createBudgetItem('Traiteur');
    await addQuote(id, PERRIN);

    await app.http.delete(`/budget-items/${id}`).expect(204);

    expect(await app.budgetItems()).toEqual([]);
    expect(await countQuotes()).toBe(0);
  });
});

describe('Quotes', () => {
  it('should select the first quote only, given two added one after the other', async () => {
    const id = await app.createBudgetItem('Traiteur', 800_000);

    const perrin = await addQuote(id, PERRIN);
    const halles = await addQuote(id, HALLES);

    const [item] = await app.budgetItems();
    expect(item).toMatchObject({
      quotes: [{ id: perrin }, { id: halles }],
      selectedQuoteId: perrin,
    });
  });

  it('should replace the selected quote both ways, given two quotes', async () => {
    const id = await app.createBudgetItem('Traiteur');
    const perrin = await addQuote(id, PERRIN);
    const halles = await addQuote(id, HALLES);

    for (const quoteId of [perrin, halles, perrin, null]) {
      await selectQuote(id, quoteId).expect(204);

      const [item] = await app.budgetItems();
      expect(item).toMatchObject({
        quotes: [{ id: perrin }, { id: halles }],
        selectedQuoteId: quoteId,
      });
    }
  });

  it('should change the price only, given a new one', async () => {
    const id = await app.createBudgetItem('Traiteur');
    const perrin = await addQuote(id, PERRIN);

    await app.http
      .patch(`/budget-items/${id}/quotes/${perrin}`)
      .send({ pricePerPersonInCents: 9_000 })
      .expect(204);

    const [item] = await app.budgetItems();
    expect(item?.quotes).toEqual([{ id: perrin, ...PERRIN, pricePerPersonInCents: 9_000 }]);
  });

  it('should go back to the estimate, given the removal of the selected quote', async () => {
    const id = await app.createBudgetItem('Traiteur', 800_000);
    const perrin = await addQuote(id, PERRIN);
    const halles = await addQuote(id, HALLES);
    await selectQuote(id, perrin).expect(204);

    await app.http.delete(`/budget-items/${id}/quotes/${perrin}`).expect(204);

    const [item] = await app.budgetItems();
    expect(item).toMatchObject({ quotes: [{ id: halles }], selectedQuoteId: null });
    expect(await countQuotes()).toBe(1);
  });

  it('should keep every quote, given several added at once', async () => {
    const id = await app.createBudgetItem('Traiteur');

    await Promise.all([addQuote(id, PERRIN), addQuote(id, HALLES), addQuote(id, PERRIN)]);

    expect((await app.budgetItems())[0]?.quotes).toHaveLength(3);
  });
});

describe('Budget errors', () => {
  it.each([
    ['a blank name', { name: ' ' }, 'BUDGET_ITEM.NAME_REQUIRED'],
    ['a long name', { name: 'a'.repeat(81) }, 'BUDGET_ITEM.NAME_TOO_LONG'],
    ['half a cent', { name: 'Photo', estimateInCents: 0.5 }, 'AMOUNT.INVALID'],
    ['a million and a cent', { name: 'Photo', estimateInCents: 100_000_001 }, 'AMOUNT.INVALID'],
    ['an amount in letters', { name: 'Photo', estimateInCents: '5' }, 'REQUEST.VALIDATION_FAILED'],
    ['no name', { estimateInCents: 5 }, 'REQUEST.VALIDATION_FAILED'],
  ])('should refuse the item with 400, given %s', async (_, body, code) => {
    const response = await app.http.post('/budget-items').send(body).expect(400);

    expect(response.body).toMatchObject({ code });
    expect(await app.budgetItems()).toEqual([]);
  });

  it.each([
    ['a blank vendor', { vendorName: ' ' }, 'QUOTE.VENDOR_NAME_REQUIRED'],
    ['a long vendor', { vendorName: 'a'.repeat(81) }, 'QUOTE.VENDOR_NAME_TOO_LONG'],
    ['no price', { fixedPriceInCents: 0, pricePerPersonInCents: 0 }, 'QUOTE.PRICE_REQUIRED'],
    ['a negative price', { fixedPriceInCents: -1 }, 'AMOUNT.INVALID'],
    ['a missing price', { pricePerPersonInCents: undefined }, 'REQUEST.VALIDATION_FAILED'],
  ])('should refuse the quote with 400, given %s', async (_, quote, code) => {
    const id = await app.createBudgetItem('Traiteur');

    const response = await app.http
      .post(`/budget-items/${id}/quotes`)
      .send({ ...PERRIN, ...quote })
      .expect(400);

    expect(response.body).toMatchObject({ code });
    expect(await countQuotes()).toBe(0);
  });

  it('should refuse null with 400, given a name or a price', async () => {
    const id = await app.createBudgetItem('Traiteur');
    const quote = await addQuote(id, PERRIN);

    const itemUpdate = await app.http.patch(`/budget-items/${id}`).send({ name: null }).expect(400);
    const quoteUpdate = await app.http
      .patch(`/budget-items/${id}/quotes/${quote}`)
      .send({ fixedPriceInCents: null })
      .expect(400);

    expect(itemUpdate.body).toMatchObject({ code: 'REQUEST.VALIDATION_FAILED' });
    expect(quoteUpdate.body).toMatchObject({ code: 'REQUEST.VALIDATION_FAILED' });
  });

  it('should answer 404, given the quote of another item', async () => {
    const caterer = await app.createBudgetItem('Traiteur');
    const photo = await app.createBudgetItem('Photo');
    const perrin = await addQuote(caterer, PERRIN);

    const selection = await selectQuote(photo, perrin).expect(404);
    await app.http.delete(`/budget-items/${photo}/quotes/${perrin}`).expect(404);

    expect(selection.body).toMatchObject({ code: 'QUOTE.NOT_FOUND' });
    expect(await countQuotes()).toBe(1);
  });

  it('should answer 404, given an unknown item', async () => {
    await app.http.patch(`/budget-items/${UNKNOWN_ID}`).send({ name: 'Photo' }).expect(404);
    await app.http.delete(`/budget-items/${UNKNOWN_ID}`).expect(404);
    await app.http.post(`/budget-items/${UNKNOWN_ID}/quotes`).send(PERRIN).expect(404);
  });
});

describe('Budget access', () => {
  it('should answer 401, given no session', async () => {
    await app.http.get('/budget-items').set('Cookie', []).expect(401);
  });

  it('should hide the item and its quotes, given a user of another wedding', async () => {
    const id = await app.createBudgetItem('Traiteur');
    const perrin = await addQuote(id, PERRIN);
    const eve = await app.openSession({
      name: 'Eve',
      email: 'eve@nocio.example',
      password: 'correct-horse',
    });
    await app.http.post('/wedding').set('Cookie', eve).expect(201);

    const path = `/budget-items/${id}`;
    await app.http.patch(path).set('Cookie', eve).send({ name: 'Eve' }).expect(404);
    await app.http.delete(path).set('Cookie', eve).expect(404);
    await app.http.post(`${path}/quotes`).set('Cookie', eve).send(HALLES).expect(404);
    await app.http
      .patch(`${path}/quotes/${perrin}`)
      .set('Cookie', eve)
      .send({ vendorName: 'Eve' })
      .expect(404);
    await app.http.delete(`${path}/quotes/${perrin}`).set('Cookie', eve).expect(404);

    const list = await app.http.get('/budget-items').set('Cookie', eve).expect(200);
    expect(list.body).toEqual([]);
    expect(await app.budgetItems()).toMatchObject([
      { name: 'Traiteur', quotes: [{ id: perrin, ...PERRIN }] },
    ]);
  });
});
