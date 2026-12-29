export const SEATING_TABLES_READ_REPOSITORY = Symbol('SEATING_TABLES_READ_REPOSITORY');

export interface TableReadModel {
  readonly id: string;
  readonly name: string;
  readonly seatCount: number;
  readonly isCoupleTable: boolean;
  readonly guestIds: string[];
}

export interface SeatingTablesReadRepository {
  findAll(weddingId: string): Promise<TableReadModel[]>;
}
