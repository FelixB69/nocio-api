import { describe, expect, it } from 'vitest';
import { InvalidAmountError } from '@/shared/domain/errors/invalid-amount.error';
import {
  BudgetItemNameRequiredError,
  BudgetItemNameTooLongError,
  QuoteNotFoundError,
  QuotePriceRequiredError,
  VendorNameRequiredError,
  VendorNameTooLongError,
} from '../errors/budget.errors';
import { BudgetItemCreated } from '../events/budget-item-created.event';
import { BudgetItemDeleted } from '../events/budget-item-deleted.event';
import { BudgetItemQuotesChanged } from '../events/budget-item-quotes-changed.event';
import { BudgetItemUpdated } from '../events/budget-item-updated.event';
import { BudgetItem, type NewBudgetItem } from '../models/budget-item';
import type { NewQuote } from '../models/quote';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const YESTERDAY = new Date('2027-01-01T10:00:00Z');
const NOW = new Date('2027-01-02T10:00:00Z');
const PERRIN: NewQuote = {
  vendorName: 'Maison Perrin',
  fixedPriceInCents: 50_000,
  pricePerPersonInCents: 8_500,
};
const HALLES: NewQuote = {
  vendorName: 'Les Halles',
  fixedPriceInCents: 790_000,
  pricePerPersonInCents: 0,
};

const create = (item: Partial<NewBudgetItem> = {}) =>
  BudgetItem.create(
    { weddingId: WEDDING_ID, name: 'Traiteur', estimateInCents: 800_000, ...item },
    YESTERDAY,
  );

function existing(...quotes: NewQuote[]) {
  const item = create();
  const quoteIds = quotes.map((quote) => item.addQuote(quote, YESTERDAY));
  item.pullDomainEvents();
  return { item, quoteIds };
}

describe('BudgetItem.create', () => {
  it('should start without a quote, given a name and an estimate', () => {
    const item = create({ name: ' Traiteur ' });

    expect(item.toSnapshot()).toEqual({
      id: item.id.value,
      weddingId: WEDDING_ID,
      name: 'Traiteur',
      estimateInCents: 800_000,
      quotes: [],
      selectedQuoteId: null,
      createdAt: YESTERDAY,
      updatedAt: YESTERDAY,
    });
    expect(item.pullDomainEvents()).toEqual([
      new BudgetItemCreated(item.id.value, WEDDING_ID, YESTERDAY),
    ]);
  });

  it('should be accepted, given no estimate yet', () => {
    expect(create({ estimateInCents: null }).toSnapshot().estimateInCents).toBeNull();
  });

  it.each([
    ['a blank name', { name: ' ' }, BudgetItemNameRequiredError],
    ['a name of 81 characters', { name: 'a'.repeat(81) }, BudgetItemNameTooLongError],
    ['a negative estimate', { estimateInCents: -1 }, InvalidAmountError],
  ])('should be refused, given %s', (_, item, error) => {
    expect(() => create(item)).toThrow(error);
  });
});

describe('BudgetItem.update', () => {
  it('should change the given fields only, given a name', () => {
    const { item } = existing(PERRIN);

    item.update({ name: 'Repas' }, NOW);

    expect(item.toSnapshot()).toMatchObject({
      name: 'Repas',
      estimateInCents: 800_000,
      quotes: [PERRIN],
      updatedAt: NOW,
    });
    expect(item.pullDomainEvents()).toEqual([
      new BudgetItemUpdated(item.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should erase the estimate, given null', () => {
    const { item } = existing();

    item.update({ estimateInCents: null }, NOW);

    expect(item.toSnapshot().estimateInCents).toBeNull();
  });

  it('should replace the selected quote, given another one', () => {
    const { item, quoteIds } = existing(PERRIN, HALLES);
    item.update({ selectedQuoteId: quoteIds[0] }, YESTERDAY);

    item.update({ selectedQuoteId: quoteIds[1] }, NOW);

    expect(item.toSnapshot()).toMatchObject({ selectedQuoteId: quoteIds[1], updatedAt: NOW });
  });

  it('should go back to the estimate, given no selected quote anymore', () => {
    const { item, quoteIds } = existing(PERRIN);
    item.update({ selectedQuoteId: quoteIds[0] }, YESTERDAY);

    item.update({ selectedQuoteId: null }, NOW);

    expect(item.toSnapshot().selectedQuoteId).toBeNull();
  });

  it('should keep the item as it is, given the quote of another item', () => {
    const { item } = existing(PERRIN);
    const before = item.toSnapshot();

    expect(() => item.update({ name: 'Repas', selectedQuoteId: UNKNOWN_ID }, NOW)).toThrow(
      QuoteNotFoundError,
    );

    expect(item.toSnapshot()).toEqual(before);
  });

  it('should change nothing, given the same values', () => {
    const { item, quoteIds } = existing(PERRIN);
    item.update({ selectedQuoteId: quoteIds[0] }, YESTERDAY);
    item.pullDomainEvents();

    item.update({ name: 'Traiteur', estimateInCents: 800_000, selectedQuoteId: quoteIds[0] }, NOW);

    expect(item.toSnapshot().updatedAt).toBe(YESTERDAY);
    expect(item.pullDomainEvents()).toEqual([]);
  });
});

describe('BudgetItem.addQuote', () => {
  it('should select the quote, given the first one', () => {
    const { item } = existing();

    const id = item.addQuote(PERRIN, NOW);

    expect(item.toSnapshot()).toMatchObject({ quotes: [{ id }], selectedQuoteId: id });
  });

  it('should leave the choice open, given a couple back to the estimate', () => {
    const { item } = existing(PERRIN);
    item.update({ selectedQuoteId: null }, YESTERDAY);

    item.addQuote(HALLES, NOW);

    expect(item.toSnapshot().selectedQuoteId).toBeNull();
  });

  it('should add the quote after the others and keep the selected one, given a second quote', () => {
    const { item, quoteIds } = existing(PERRIN);

    const id = item.addQuote({ ...HALLES, vendorName: ' Les Halles ' }, NOW);

    expect(item.toSnapshot()).toMatchObject({
      quotes: [
        { id: quoteIds[0], ...PERRIN },
        { id, ...HALLES },
      ],
      selectedQuoteId: quoteIds[0],
      updatedAt: NOW,
    });
    expect(item.pullDomainEvents()).toEqual([
      new BudgetItemQuotesChanged(item.id.value, WEDDING_ID, NOW),
    ]);
  });

  it.each([
    ['a blank vendor', { vendorName: ' ' }, VendorNameRequiredError],
    ['a vendor of 81 characters', { vendorName: 'a'.repeat(81) }, VendorNameTooLongError],
    [
      'no price at all',
      { fixedPriceInCents: 0, pricePerPersonInCents: 0 },
      QuotePriceRequiredError,
    ],
    ['a negative price', { fixedPriceInCents: -1 }, InvalidAmountError],
    ['half a cent per person', { pricePerPersonInCents: 0.5 }, InvalidAmountError],
  ])('should be refused, given %s', (_, quote, error) => {
    const { item } = existing();

    expect(() => item.addQuote({ ...PERRIN, ...quote }, NOW)).toThrow(error);

    expect(item.toSnapshot()).toMatchObject({ quotes: [], updatedAt: YESTERDAY });
  });
});

describe('BudgetItem.updateQuote', () => {
  it('should change the given fields and stay selected, given a new price', () => {
    const { item, quoteIds } = existing(PERRIN, HALLES);
    const [perrinId] = quoteIds as [string, string];
    item.update({ selectedQuoteId: perrinId }, YESTERDAY);
    item.pullDomainEvents();

    item.updateQuote(perrinId, { pricePerPersonInCents: 9_000 }, NOW);

    expect(item.toSnapshot()).toMatchObject({
      quotes: [{ ...PERRIN, pricePerPersonInCents: 9_000 }, HALLES],
      selectedQuoteId: perrinId,
      updatedAt: NOW,
    });
    expect(item.pullDomainEvents()).toEqual([
      new BudgetItemQuotesChanged(item.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should change nothing, given the same values', () => {
    const { item, quoteIds } = existing(PERRIN);

    item.updateQuote(quoteIds[0]!, PERRIN, NOW);

    expect(item.toSnapshot().updatedAt).toBe(YESTERDAY);
    expect(item.pullDomainEvents()).toEqual([]);
  });

  it('should be refused, given its only price erased', () => {
    const { item, quoteIds } = existing(HALLES);

    expect(() => item.updateQuote(quoteIds[0]!, { fixedPriceInCents: 0 }, NOW)).toThrow(
      QuotePriceRequiredError,
    );
  });

  it('should fail, given an unknown quote', () => {
    const { item } = existing(PERRIN);

    expect(() => item.updateQuote(UNKNOWN_ID, HALLES, NOW)).toThrow(QuoteNotFoundError);
  });
});

describe('BudgetItem.removeQuote', () => {
  it('should go back to the estimate, given the selected quote', () => {
    const { item, quoteIds } = existing(PERRIN, HALLES);
    const [perrinId] = quoteIds as [string, string];
    item.update({ selectedQuoteId: perrinId }, YESTERDAY);
    item.pullDomainEvents();

    item.removeQuote(perrinId, NOW);

    expect(item.toSnapshot()).toMatchObject({
      quotes: [HALLES],
      selectedQuoteId: null,
      updatedAt: NOW,
    });
    expect(item.pullDomainEvents()).toEqual([
      new BudgetItemQuotesChanged(item.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should keep the selected quote, given another one', () => {
    const { item, quoteIds } = existing(PERRIN, HALLES);
    const [perrinId, hallesId] = quoteIds as [string, string];
    item.update({ selectedQuoteId: perrinId }, YESTERDAY);

    item.removeQuote(hallesId, NOW);

    expect(item.toSnapshot()).toMatchObject({ quotes: [PERRIN], selectedQuoteId: perrinId });
  });

  it('should fail, given an unknown quote', () => {
    const { item } = existing(PERRIN);

    expect(() => item.removeQuote(UNKNOWN_ID, NOW)).toThrow(QuoteNotFoundError);
  });
});

describe('BudgetItem.delete', () => {
  it('should tell it is deleted, given an existing item', () => {
    const { item } = existing();

    item.delete(NOW);

    expect(item.pullDomainEvents()).toEqual([
      new BudgetItemDeleted(item.id.value, WEDDING_ID, NOW),
    ]);
  });
});
