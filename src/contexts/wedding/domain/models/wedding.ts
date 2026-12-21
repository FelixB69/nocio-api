import { InvitationCode } from '../value-objects/invitation-code';
import { WeddingId } from '../value-objects/wedding-id';

export interface WeddingSnapshot {
  readonly id: string;
  readonly invitationCode: string;
  readonly createdAt: Date;
}

export class Wedding {
  private constructor(
    readonly id: WeddingId,
    readonly invitationCode: InvitationCode,
    private readonly createdAt: Date,
  ) {}

  static create(now: Date): Wedding {
    return new Wedding(WeddingId.generate(), InvitationCode.generate(), now);
  }

  static reconstitute({ id, invitationCode, createdAt }: WeddingSnapshot): Wedding {
    return new Wedding(WeddingId.from(id), InvitationCode.from(invitationCode), createdAt);
  }

  toSnapshot(): WeddingSnapshot {
    return {
      id: this.id.value,
      invitationCode: this.invitationCode.value,
      createdAt: this.createdAt,
    };
  }
}
