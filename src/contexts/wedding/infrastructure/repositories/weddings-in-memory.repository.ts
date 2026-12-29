import { WeddingAlreadyJoinedError } from '../../domain/errors/wedding.errors';
import { Wedding, type WeddingSnapshot } from '../../domain/models/wedding';
import type { WeddingsRepository } from '../../domain/repositories/weddings.repository';
import type { InvitationCode } from '../../domain/value-objects/invitation-code';
import type { WeddingId } from '../../domain/value-objects/wedding-id';

export class WeddingsInMemoryRepository implements WeddingsRepository {
  readonly rows = new Map<string, WeddingSnapshot>();
  readonly weddingIdByUser = new Map<string, string>();
  readonly nameByUser = new Map<string, string>();

  async findById(id: WeddingId): Promise<Wedding | null> {
    const row = this.rows.get(id.value);
    return row ? Wedding.reconstitute(row) : null;
  }

  async findByInvitationCode(code: InvitationCode): Promise<Wedding | null> {
    const row = [...this.rows.values()].find(({ invitationCode }) => invitationCode === code.value);
    return row ? Wedding.reconstitute(row) : null;
  }

  async findMemberNames(id: WeddingId): Promise<string[]> {
    return [...this.nameByUser]
      .filter(([userId]) => this.weddingIdByUser.get(userId) === id.value)
      .map(([, name]) => name);
  }

  async save(wedding: Wedding): Promise<void> {
    this.rows.set(wedding.id.value, wedding.toSnapshot());
  }

  async addMember(wedding: Wedding, userId: string): Promise<void> {
    if (this.weddingIdByUser.has(userId)) throw new WeddingAlreadyJoinedError();
    this.weddingIdByUser.set(userId, wedding.id.value);
  }
}
