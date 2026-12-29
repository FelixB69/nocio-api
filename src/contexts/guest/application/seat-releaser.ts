import type { DomainEvent } from '@/shared/domain/domain-event';

export const SEAT_RELEASER = Symbol('SEAT_RELEASER');

export interface SeatReleaser {
  releaseSeats(weddingId: string, guestIds: readonly string[]): Promise<DomainEvent[]>;
}
