import type { Wedding } from '../models/wedding';
import type { InvitationCode } from '../value-objects/invitation-code';
import type { WeddingId } from '../value-objects/wedding-id';

export const WEDDINGS_REPOSITORY = Symbol('WEDDINGS_REPOSITORY');

export interface WeddingsRepository {
  findById(id: WeddingId): Promise<Wedding | null>;

  findByInvitationCode(code: InvitationCode): Promise<Wedding | null>;

  findMemberNames(id: WeddingId): Promise<string[]>;

  save(wedding: Wedding): Promise<void>;

  addMember(wedding: Wedding, userId: string): Promise<void>;
}
