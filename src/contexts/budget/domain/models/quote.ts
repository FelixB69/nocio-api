import { AmountInCents } from '@/shared/domain/amount-in-cents';
import { QuotePriceRequiredError } from '../errors/budget.errors';
import { QuoteId } from '../value-objects/quote-id';
import { VendorName } from '../value-objects/vendor-name';

export interface NewQuote {
  readonly vendorName: string;
  readonly fixedPriceInCents: number;
  readonly pricePerPersonInCents: number;
}

export interface QuoteSnapshot extends NewQuote {
  readonly id: string;
}

export class Quote {
  private constructor(
    readonly id: QuoteId,
    private readonly vendorName: VendorName,
    private readonly fixedPrice: AmountInCents,
    private readonly pricePerPerson: AmountInCents,
  ) {
    if (fixedPrice.value + pricePerPerson.value === 0) throw new QuotePriceRequiredError();
  }

  static create(quote: NewQuote): Quote {
    return Quote.reconstitute({ ...quote, id: QuoteId.generate().value });
  }

  static reconstitute(snapshot: QuoteSnapshot): Quote {
    return new Quote(
      QuoteId.from(snapshot.id),
      VendorName.create(snapshot.vendorName),
      AmountInCents.create(snapshot.fixedPriceInCents),
      AmountInCents.create(snapshot.pricePerPersonInCents),
    );
  }

  update(changes: Partial<NewQuote>): Quote {
    const current = this.toSnapshot();
    const updated = Quote.reconstitute({
      id: current.id,
      vendorName: changes.vendorName ?? current.vendorName,
      fixedPriceInCents: changes.fixedPriceInCents ?? current.fixedPriceInCents,
      pricePerPersonInCents: changes.pricePerPersonInCents ?? current.pricePerPersonInCents,
    });
    const isUnchanged =
      updated.vendorName.equals(this.vendorName) &&
      updated.fixedPrice.equals(this.fixedPrice) &&
      updated.pricePerPerson.equals(this.pricePerPerson);
    return isUnchanged ? this : updated;
  }

  toSnapshot(): QuoteSnapshot {
    return {
      id: this.id.value,
      vendorName: this.vendorName.value,
      fixedPriceInCents: this.fixedPrice.value,
      pricePerPersonInCents: this.pricePerPerson.value,
    };
  }
}
