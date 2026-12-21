import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BOARD_READ_REPOSITORY,
  type BoardReadModel,
  type BoardReadRepository,
} from '../../../domain/repositories/board-read.repository';
import { TicketStatus } from '../../../domain/types/ticket-status';
import { GetBoardQuery } from './get-board.query';

@QueryHandler(GetBoardQuery)
export class GetBoardHandler implements IQueryHandler<GetBoardQuery> {
  constructor(@Inject(BOARD_READ_REPOSITORY) private readonly board: BoardReadRepository) {}

  async execute({ weddingId }: GetBoardQuery): Promise<BoardReadModel> {
    const tickets = await this.board.findTickets(weddingId);
    return {
      columns: Object.values(TicketStatus).map((status) => ({
        status,
        tickets: tickets.filter((ticket) => ticket.status === status),
      })),
    };
  }
}
