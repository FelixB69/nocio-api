import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { type FindOptionsWhere, In, Repository } from 'typeorm';
import type { SeatingTable } from '../../domain/models/seating-table';
import type { SeatingTablesRepository } from '../../domain/repositories/seating-tables.repository';
import type { TableId } from '../../domain/value-objects/table-id';
import { SeatEntity } from '../entities/seat.entity';
import { SeatingTableEntity } from '../entities/seating-table.entity';
import { SeatingTableMapper } from '../mappers/seating-table.mapper';

@Injectable()
export class SeatingTablesTypeormRepository implements SeatingTablesRepository {
  constructor(
    @InjectRepository(SeatingTableEntity) private readonly tables: Repository<SeatingTableEntity>,
    @InjectRepository(SeatEntity) private readonly seats: Repository<SeatEntity>,
  ) {}

  async findById(weddingId: string, id: TableId): Promise<SeatingTable | null> {
    const [table] = await this.findTables({ weddingId, id: id.value });
    return table ?? null;
  }

  async findCoupleTable(weddingId: string): Promise<SeatingTable | null> {
    const [table] = await this.findTables({ weddingId, isCoupleTable: true });
    return table ?? null;
  }

  async findByGuestIds(weddingId: string, guestIds: readonly string[]): Promise<SeatingTable[]> {
    const seats = await this.seats.findBy({ guestId: In(guestIds) });
    return this.findTables({ weddingId, id: In(seats.map(({ tableId }) => tableId)) });
  }

  async save(table: SeatingTable): Promise<void> {
    await this.tables.save(SeatingTableMapper.toPersistence(table));
  }

  async remove(table: SeatingTable): Promise<void> {
    await this.tables.delete({ weddingId: table.weddingId, id: table.id.value });
  }

  private async findTables(where: FindOptionsWhere<SeatingTableEntity>): Promise<SeatingTable[]> {
    const entities = await this.tables.find({
      where,
      relations: { seats: true },
      order: { seats: { position: 'ASC' } },
    });
    return entities.map((entity) => SeatingTableMapper.toDomain(entity));
  }
}
