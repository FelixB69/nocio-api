import { InvitationCode } from '../value-objects/invitation-code';
import { WeddingDate } from '../value-objects/wedding-date';
import { WeddingId } from '../value-objects/wedding-id';

export interface WeddingSnapshot {
  readonly id: string;
  readonly invitationCode: string;
  readonly date: string | null;
  readonly createdAt: Date;
}

export interface WeddingChanges {
  readonly date?: string | null;
}

export class Wedding {
  private constructor(
    readonly id: WeddingId,
    readonly invitationCode: InvitationCode,
    private date: WeddingDate | null,
    private readonly createdAt: Date,
  ) {}

  static create(now: Date): Wedding {
    return new Wedding(WeddingId.generate(), InvitationCode.generate(), null, now);
  }

  static reconstitute({ id, invitationCode, date, createdAt }: WeddingSnapshot): Wedding {
    return new Wedding(
      WeddingId.from(id),
      InvitationCode.from(invitationCode),
      date === null ? null : WeddingDate.create(date),
      createdAt,
    );
  }

  update({ date }: WeddingChanges): void {
    if (date !== undefined) this.date = date === null ? null : WeddingDate.create(date);
  }

  toSnapshot(): WeddingSnapshot {
    return {
      id: this.id.value,
      invitationCode: this.invitationCode.value,
      date: this.date?.value ?? null,
      createdAt: this.createdAt,
    };
  }
}
