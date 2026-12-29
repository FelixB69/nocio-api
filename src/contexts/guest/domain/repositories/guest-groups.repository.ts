import type { GuestGroup } from '../models/guest-group';
import type { GuestGroupId } from '../value-objects/guest-group-id';

export const GUEST_GROUPS_REPOSITORY = Symbol('GUEST_GROUPS_REPOSITORY');

export interface GuestGroupsRepository {
  findById(weddingId: string, id: GuestGroupId): Promise<GuestGroup | null>;

  save(group: GuestGroup): Promise<void>;

  remove(group: GuestGroup): Promise<void>;
}
