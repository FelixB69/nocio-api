import type { SeatingTable } from '../models/seating-table';
import type { TableId } from '../value-objects/table-id';

export const SEATING_TABLES_REPOSITORY = Symbol('SEATING_TABLES_REPOSITORY');

export interface SeatingTablesRepository {
  findById(weddingId: string, id: TableId): Promise<SeatingTable | null>;

  findCoupleTable(weddingId: string): Promise<SeatingTable | null>;

  findByGuestIds(weddingId: string, guestIds: readonly string[]): Promise<SeatingTable[]>;

  save(table: SeatingTable): Promise<void>;

  remove(table: SeatingTable): Promise<void>;
}
