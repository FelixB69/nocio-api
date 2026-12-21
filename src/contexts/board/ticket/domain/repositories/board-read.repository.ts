import type { CategoryReadModel } from '@/contexts/board/category/domain/repositories/categories-read.repository';
import type { TicketStatus } from '../types/ticket-status';

export const BOARD_READ_REPOSITORY = Symbol('BOARD_READ_REPOSITORY');

export interface BoardTicketReadModel {
  readonly id: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TicketStatus;
  readonly position: number;
  readonly category: CategoryReadModel | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface BoardColumnReadModel {
  readonly status: TicketStatus;
  readonly tickets: BoardTicketReadModel[];
}

export interface BoardReadModel {
  readonly columns: BoardColumnReadModel[];
}

/** Read side: flat models, no aggregate. */
export interface BoardReadRepository {
  /** Sorted by position within each status. */
  findTickets(weddingId: string): Promise<BoardTicketReadModel[]>;
}
