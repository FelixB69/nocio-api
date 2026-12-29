import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  SeatingTablesReadRepository,
  TableReadModel,
} from '../../domain/repositories/seating-tables-read.repository';
import { SeatingTableEntity } from '../entities/seating-table.entity';

@Injectable()
export class SeatingTablesReadTypeormRepository implements SeatingTablesReadRepository {
  constructor(
    @InjectRepository(SeatingTableEntity) private readonly tables: Repository<SeatingTableEntity>,
  ) {}

  async findAll(weddingId: string): Promise<TableReadModel[]> {
    const tables = await this.tables.find({
      where: { weddingId },
      relations: { seats: true },
      order: { isCoupleTable: 'DESC', createdAt: 'ASC', id: 'ASC', seats: { position: 'ASC' } },
    });

    return tables.map(({ id, name, seatCount, isCoupleTable, seats }) => ({
      id,
      name,
      seatCount,
      isCoupleTable,
      guestIds: seats.map(({ guestId }) => guestId),
    }));
  }
}
