import type { SeatingTable } from '../../domain/models/seating-table';
import type { SeatingTablesRepository } from '../../domain/repositories/seating-tables.repository';
import type { TableId } from '../../domain/value-objects/table-id';
import type { SeatingTableEntity } from '../entities/seating-table.entity';
import { SeatingTableMapper } from '../mappers/seating-table.mapper';

export class SeatingTablesInMemoryRepository implements SeatingTablesRepository {
  readonly rows = new Map<string, SeatingTableEntity>();

  constructor(tables: SeatingTable[] = []) {
    tables.forEach((table) => this.store(table));
  }

  async findById(weddingId: string, id: TableId): Promise<SeatingTable | null> {
    return this.findTables(weddingId, (row) => row.id === id.value)[0] ?? null;
  }

  async findCoupleTable(weddingId: string): Promise<SeatingTable | null> {
    return this.findTables(weddingId, ({ isCoupleTable }) => isCoupleTable)[0] ?? null;
  }

  async findByGuestIds(weddingId: string, guestIds: readonly string[]): Promise<SeatingTable[]> {
    return this.findTables(weddingId, ({ seats }) =>
      seats.some(({ guestId }) => guestIds.includes(guestId)),
    );
  }

  async save(table: SeatingTable): Promise<void> {
    this.store(table);
  }

  async remove(table: SeatingTable): Promise<void> {
    this.rows.delete(table.id.value);
  }

  private findTables(
    weddingId: string,
    matches: (row: SeatingTableEntity) => boolean,
  ): SeatingTable[] {
    return [...this.rows.values()]
      .filter((row) => row.weddingId === weddingId && matches(row))
      .map((row) => SeatingTableMapper.toDomain(row));
  }

  private store(table: SeatingTable): void {
    this.rows.set(table.id.value, SeatingTableMapper.toPersistence(table));
  }
}
