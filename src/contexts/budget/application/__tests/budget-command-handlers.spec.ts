import { beforeEach, describe, expect, it } from 'vitest';
import {
  FakeWeddingTransaction,
  Journal,
  RecordingEventPublisher,
} from '@/shared/application/__tests/fakes';
import { BudgetItemNotFoundError, QuoteNotFoundError } from '../../domain/errors/budget.errors';
import { BudgetItemCreated } from '../../domain/events/budget-item-created.event';
import { BudgetItemDeleted } from '../../domain/events/budget-item-deleted.event';
import { BudgetItemQuotesChanged } from '../../domain/events/budget-item-quotes-changed.event';
import { BudgetItemUpdated } from '../../domain/events/budget-item-updated.event';
import { BudgetItem, type BudgetItemChanges } from '../../domain/models/budget-item';
import { BudgetItemsInMemoryRepository } from '../../infrastructure/repositories/budget-items-in-memory.repository';
import { AddQuoteCommand } from '../commands/add-quote/add-quote.command';
import { AddQuoteHandler } from '../commands/add-quote/add-quote.handler';
import { CreateBudgetItemCommand } from '../commands/create-budget-item/create-budget-item.command';
import { CreateBudgetItemHandler } from '../commands/create-budget-item/create-budget-item.handler';
import { DeleteBudgetItemCommand } from '../commands/delete-budget-item/delete-budget-item.command';
import { DeleteBudgetItemHandler } from '../commands/delete-budget-item/delete-budget-item.handler';
import { RemoveQuoteCommand } from '../commands/remove-quote/remove-quote.command';
import { RemoveQuoteHandler } from '../commands/remove-quote/remove-quote.handler';
import { UpdateBudgetItemCommand } from '../commands/update-budget-item/update-budget-item.command';
import { UpdateBudgetItemHandler } from '../commands/update-budget-item/update-budget-item.handler';
import { UpdateQuoteCommand } from '../commands/update-quote/update-quote.command';
import { UpdateQuoteHandler } from '../commands/update-quote/update-quote.handler';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_WEDDING_ID = '00000000-0000-4000-8000-000000000002';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const LONG_AGO = new Date('2027-01-01T10:00:00Z');
const PERRIN = {
  vendorName: 'Maison Perrin',
  fixedPriceInCents: 50_000,
  pricePerPersonInCents: 8_500,
};
const HALLES = { vendorName: 'Les Halles', fixedPriceInCents: 790_000, pricePerPersonInCents: 0 };

let journal: Journal;
let events: RecordingEventPublisher;
let transaction: FakeWeddingTransaction;
let items: BudgetItemsInMemoryRepository;
let catererId: string;
let perrinId: string;

beforeEach(() => {
  journal = new Journal();
  events = new RecordingEventPublisher(journal);
  transaction = new FakeWeddingTransaction(journal);
  const caterer = BudgetItem.create(
    { weddingId: WEDDING_ID, name: 'Traiteur', estimateInCents: 800_000 },
    LONG_AGO,
  );
  perrinId = caterer.addQuote(PERRIN, LONG_AGO);
  catererId = caterer.id.value;
  items = new BudgetItemsInMemoryRepository([caterer]);
});

const storedItem = (id: string) => items.rows.get(id);

const inaccessibleItems: [string, string, () => string][] = [
  ['an unknown item', WEDDING_ID, () => UNKNOWN_ID],
  ['the item of another wedding', OTHER_WEDDING_ID, () => catererId],
];

describe('CreateBudgetItemHandler', () => {
  it('should store the item and return its id, given a name and an estimate', async () => {
    const id = await new CreateBudgetItemHandler(items, transaction, events).execute(
      new CreateBudgetItemCommand(WEDDING_ID, { name: 'Photo', estimateInCents: 180_000 }),
    );

    expect(storedItem(id)).toMatchObject({ name: 'Photo', estimateInCents: 180_000, quotes: [] });
    expect(events.events).toEqual([expect.any(BudgetItemCreated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });
});

describe('UpdateBudgetItemHandler', () => {
  const execute = (weddingId: string, id: string, changes: BudgetItemChanges) =>
    new UpdateBudgetItemHandler(items, transaction, events).execute(
      new UpdateBudgetItemCommand(weddingId, id, changes),
    );

  it('should store the choice, given no selected quote anymore', async () => {
    await execute(WEDDING_ID, catererId, { selectedQuoteId: null });

    expect(storedItem(catererId)?.quotes).toMatchObject([{ id: perrinId, isSelected: false }]);
    expect(events.events).toEqual([expect.any(BudgetItemUpdated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it.each(inaccessibleItems)('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id(), { name: 'Repas' })).rejects.toThrow(
      BudgetItemNotFoundError,
    );
  });
});

describe('DeleteBudgetItemHandler', () => {
  const execute = (weddingId: string, id: string) =>
    new DeleteBudgetItemHandler(items, transaction, events).execute(
      new DeleteBudgetItemCommand(weddingId, id),
    );

  it('should remove the item, given an existing one', async () => {
    await execute(WEDDING_ID, catererId);

    expect(items.rows.size).toBe(0);
    expect(events.events).toEqual([expect.any(BudgetItemDeleted)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it.each(inaccessibleItems)('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id())).rejects.toThrow(BudgetItemNotFoundError);

    expect(items.rows.size).toBe(1);
  });
});

describe('AddQuoteHandler', () => {
  const execute = (weddingId: string, id: string) =>
    new AddQuoteHandler(items, transaction, events).execute(
      new AddQuoteCommand(weddingId, id, HALLES),
    );

  it('should store the quote and return its id, given an existing item', async () => {
    const id = await execute(WEDDING_ID, catererId);

    expect(storedItem(catererId)?.quotes).toMatchObject([
      { id: perrinId },
      { id, ...HALLES, isSelected: false },
    ]);
    expect(events.events).toEqual([expect.any(BudgetItemQuotesChanged)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it.each(inaccessibleItems)('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id())).rejects.toThrow(BudgetItemNotFoundError);
  });
});

describe('UpdateQuoteHandler', () => {
  const execute = (weddingId: string, id: string, quoteId: string) =>
    new UpdateQuoteHandler(items, transaction, events).execute(
      new UpdateQuoteCommand(weddingId, id, quoteId, { pricePerPersonInCents: 9_000 }),
    );

  it('should store the changes, given an existing quote', async () => {
    await execute(WEDDING_ID, catererId, perrinId);

    expect(storedItem(catererId)?.quotes).toMatchObject([
      { ...PERRIN, pricePerPersonInCents: 9_000 },
    ]);
    expect(events.events).toEqual([expect.any(BudgetItemQuotesChanged)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should fail, given an unknown quote', async () => {
    await expect(execute(WEDDING_ID, catererId, UNKNOWN_ID)).rejects.toThrow(QuoteNotFoundError);
  });

  it.each(inaccessibleItems)('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id(), perrinId)).rejects.toThrow(BudgetItemNotFoundError);
  });
});

describe('RemoveQuoteHandler', () => {
  const execute = (weddingId: string, id: string) =>
    new RemoveQuoteHandler(items, transaction, events).execute(
      new RemoveQuoteCommand(weddingId, id, perrinId),
    );

  it('should remove the quote and keep the item, given an existing quote', async () => {
    await execute(WEDDING_ID, catererId);

    expect(storedItem(catererId)).toMatchObject({ name: 'Traiteur', quotes: [] });
    expect(events.events).toEqual([expect.any(BudgetItemQuotesChanged)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it.each(inaccessibleItems)('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id())).rejects.toThrow(BudgetItemNotFoundError);
  });
});
