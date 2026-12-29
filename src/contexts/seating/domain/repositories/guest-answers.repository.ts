import type { GuestStatus } from '@/contexts/guest/domain/types/guest-status';

export const GUEST_ANSWERS_REPOSITORY = Symbol('GUEST_ANSWERS_REPOSITORY');

export interface GuestAnswersRepository {
  findStatuses(
    weddingId: string,
    guestIds: readonly string[],
  ): Promise<ReadonlyMap<string, GuestStatus>>;
}
