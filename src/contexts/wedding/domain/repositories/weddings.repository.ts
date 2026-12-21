import type { Wedding } from '../models/wedding';
import type { InvitationCode } from '../value-objects/invitation-code';
import type { WeddingId } from '../value-objects/wedding-id';

export const WEDDINGS_REPOSITORY = Symbol('WEDDINGS_REPOSITORY');

export interface WeddingsRepository {
  findById(id: WeddingId): Promise<Wedding | null>;

  findByInvitationCode(code: InvitationCode): Promise<Wedding | null>;

  save(wedding: Wedding): Promise<void>;

  /** Fails with `WeddingAlreadyJoinedError` when the user already has a wedding. */
  addMember(wedding: Wedding, userId: string): Promise<void>;
}
