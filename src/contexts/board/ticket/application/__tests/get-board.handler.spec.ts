import { describe, expect, it } from 'vitest';
import { WEDDING_ID } from '../../domain/__tests/ticket-fixtures';
import type { BoardTicketReadModel } from '../../domain/repositories/board-read.repository';
import { TicketStatus } from '../../domain/types/ticket-status';
import { GetBoardHandler } from '../queries/get-board/get-board.handler';
import { GetBoardQuery } from '../queries/get-board/get-board.query';

const row = (id: string, status: TicketStatus, position: number): BoardTicketReadModel => ({
  id,
  title: id,
  description: null,
  dueDate: null,
  status,
  position,
  category: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

const getBoard = (rows: BoardTicketReadModel[]) =>
  new GetBoardHandler({ findTickets: async () => rows }).execute(new GetBoardQuery(WEDDING_ID));

describe('GetBoardHandler', () => {
  it('should group the tickets by column in display order, given tickets sorted by status', async () => {
    const board = await getBoard([
      row('done', TicketStatus.DONE, 0),
      row('first', TicketStatus.TODO, 0),
      row('second', TicketStatus.TODO, 1),
    ]);

    expect(
      board.columns.map(({ status, tickets }) => [status, tickets.map(({ id }) => id)]),
    ).toEqual([
      ['TODO', ['first', 'second']],
      ['IN_PROGRESS', []],
      ['DONE', ['done']],
    ]);
  });

  it('should return three empty columns, given no ticket', async () => {
    const board = await getBoard([]);

    expect(board.columns.map(({ tickets }) => tickets)).toEqual([[], [], []]);
  });
});
