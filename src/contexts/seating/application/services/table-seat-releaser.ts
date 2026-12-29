import { Inject, Injectable } from '@nestjs/common';
import type { SeatReleaser } from '@/contexts/guest/application/seat-releaser';
import { GuestId } from '@/contexts/guest/domain/value-objects/guest-id';
import type { DomainEvent } from '@/shared/domain/domain-event';
import {
  SEATING_TABLES_REPOSITORY,
  type SeatingTablesRepository,
} from '../../domain/repositories/seating-tables.repository';

@Injectable()
export class TableSeatReleaser implements SeatReleaser {
  constructor(
    @Inject(SEATING_TABLES_REPOSITORY) private readonly tables: SeatingTablesRepository,
  ) {}

  async releaseSeats(weddingId: string, rawGuestIds: readonly string[]): Promise<DomainEvent[]> {
    const guestIds = rawGuestIds.map((id) => GuestId.from(id).value);
    const tables = await this.tables.findByGuestIds(weddingId, guestIds);
    for (const table of tables) {
      table.removeGuests(guestIds, new Date());
      await this.tables.save(table);
    }
    return tables.flatMap((table) => table.pullDomainEvents());
  }
}
