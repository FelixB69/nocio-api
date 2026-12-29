import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  SEATING_TABLES_READ_REPOSITORY,
  type SeatingTablesReadRepository,
  type TableReadModel,
} from '../../../domain/repositories/seating-tables-read.repository';
import { ListTablesQuery } from './list-tables.query';

@QueryHandler(ListTablesQuery)
export class ListTablesHandler implements IQueryHandler<ListTablesQuery> {
  constructor(
    @Inject(SEATING_TABLES_READ_REPOSITORY) private readonly tables: SeatingTablesReadRepository,
  ) {}

  execute({ weddingId }: ListTablesQuery): Promise<TableReadModel[]> {
    return this.tables.findAll(weddingId);
  }
}
