import { AmountInCents } from '@/shared/domain/amount-in-cents';
import { InvitationCode } from '../value-objects/invitation-code';
import { WeddingDate } from '../value-objects/wedding-date';
import { WeddingId } from '../value-objects/wedding-id';

export interface WeddingSnapshot {
  readonly id: string;
  readonly invitationCode: string;
  readonly date: string | null;
  readonly maxBudgetInCents: number | null;
  readonly createdAt: Date;
}

export interface WeddingChanges {
  readonly date?: string | null;
  readonly maxBudgetInCents?: number | null;
}

export class Wedding {
  private constructor(
    readonly id: WeddingId,
    readonly invitationCode: InvitationCode,
    private date: WeddingDate | null,
    private maxBudget: AmountInCents | null,
    private readonly createdAt: Date,
  ) {}

  static create(now: Date): Wedding {
    return new Wedding(WeddingId.generate(), InvitationCode.generate(), null, null, now);
  }

  static reconstitute(snapshot: WeddingSnapshot): Wedding {
    return new Wedding(
      WeddingId.from(snapshot.id),
      InvitationCode.from(snapshot.invitationCode),
      WeddingDate.createOrNull(snapshot.date),
      AmountInCents.createOrNull(snapshot.maxBudgetInCents),
      snapshot.createdAt,
    );
  }

  update(changes: WeddingChanges): void {
    const date = changes.date === undefined ? this.date : WeddingDate.createOrNull(changes.date);
    const maxBudget =
      changes.maxBudgetInCents === undefined
        ? this.maxBudget
        : AmountInCents.createOrNull(changes.maxBudgetInCents);

    this.date = date;
    this.maxBudget = maxBudget;
  }

  toSnapshot(): WeddingSnapshot {
    return {
      id: this.id.value,
      invitationCode: this.invitationCode.value,
      date: this.date?.value ?? null,
      maxBudgetInCents: this.maxBudget?.value ?? null,
      createdAt: this.createdAt,
    };
  }
}
