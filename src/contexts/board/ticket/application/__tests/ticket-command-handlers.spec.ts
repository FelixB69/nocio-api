import { beforeEach, describe, expect, it } from 'vitest';
import { CategoryNotFoundError } from '@/contexts/board/category/domain/errors/category.errors';
import { Category } from '@/contexts/board/category/domain/models/category';
import { CategoriesInMemoryRepository } from '@/contexts/board/category/infrastructure/repositories/categories-in-memory.repository';
import {
  FakeWeddingTransaction,
  Journal,
  RecordingEventPublisher,
} from '@/shared/application/__tests/fakes';
import { WEDDING_ID, aColumn, aTicket } from '../../domain/__tests/ticket-fixtures';
import { TicketNotFoundError, TicketTitleRequiredError } from '../../domain/errors/ticket.errors';
import { TicketCreated } from '../../domain/events/ticket-created.event';
import { TicketDeleted } from '../../domain/events/ticket-deleted.event';
import { TicketMoved } from '../../domain/events/ticket-moved.event';
import { TicketUpdated } from '../../domain/events/ticket-updated.event';
import type { Ticket } from '../../domain/models/ticket';
import { TicketReorderingService } from '../../domain/services/ticket-reordering.service';
import { TicketStatus } from '../../domain/types/ticket-status';
import { TicketId } from '../../domain/value-objects/ticket-id';
import { TicketsInMemoryRepository } from '../../infrastructure/repositories/tickets-in-memory.repository';
import { CreateTicketCommand } from '../commands/create-ticket/create-ticket.command';
import { CreateTicketHandler } from '../commands/create-ticket/create-ticket.handler';
import { DeleteTicketCommand } from '../commands/delete-ticket/delete-ticket.command';
import { DeleteTicketHandler } from '../commands/delete-ticket/delete-ticket.handler';
import { MoveTicketCommand } from '../commands/move-ticket/move-ticket.command';
import { MoveTicketHandler } from '../commands/move-ticket/move-ticket.handler';
import { UpdateTicketCommand } from '../commands/update-ticket/update-ticket.command';
import { UpdateTicketHandler } from '../commands/update-ticket/update-ticket.handler';

const { TODO, IN_PROGRESS } = TicketStatus;
const OTHER_WEDDING_ID = '00000000-0000-4000-8000-000000000002';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';

const category = Category.create(
  { weddingId: WEDDING_ID, name: 'Lieu', color: 'GREEN' },
  new Date(),
);
const categoryId = category.id.value;

let journal: Journal;
let events: RecordingEventPublisher;
let transaction: FakeWeddingTransaction;
let categories: CategoriesInMemoryRepository;

beforeEach(() => {
  journal = new Journal();
  events = new RecordingEventPublisher(journal);
  transaction = new FakeWeddingTransaction(journal);
  categories = new CategoriesInMemoryRepository([category]);
});

function titlesOf(repository: TicketsInMemoryRepository, status: TicketStatus): string[] {
  return [...repository.rows.values()]
    .filter((row) => row.status === status)
    .sort((left, right) => left.position - right.position)
    .map((row) => row.title);
}

describe('CreateTicketHandler', () => {
  const setup = (tickets: Ticket[] = []) => {
    const repository = new TicketsInMemoryRepository(tickets);
    const handler = new CreateTicketHandler(repository, categories, transaction, events);
    return { repository, handler };
  };

  it('should add the ticket at the bottom of TODO and return its id, given a valid command', async () => {
    const { repository, handler } = setup(aColumn(TODO, ['A', 'B']));

    const id = await handler.execute(
      new CreateTicketCommand(WEDDING_ID, 'C', 'Notes', categoryId, '2027-01-14'),
    );

    expect(repository.rows.get(id)).toMatchObject({
      title: 'C',
      description: 'Notes',
      status: TODO,
      position: 2,
      categoryId,
      dueDate: '2027-01-14',
    });
  });

  it('should publish the event after the commit, given a valid command', async () => {
    const { handler } = setup();

    await handler.execute(new CreateTicketCommand(WEDDING_ID, 'A', null, null, null));

    expect(events.events).toEqual([expect.any(TicketCreated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should store nothing, given an unknown category', async () => {
    const { repository, handler } = setup();

    const execution = handler.execute(
      new CreateTicketCommand(WEDDING_ID, 'A', null, UNKNOWN_ID, null),
    );

    await expect(execution).rejects.toThrow(CategoryNotFoundError);
    expect(repository.rows.size).toBe(0);
    expect(events.events).toEqual([]);
  });

  it('should store nothing, given a blank title', async () => {
    const { repository, handler } = setup();

    const execution = handler.execute(new CreateTicketCommand(WEDDING_ID, ' ', null, null, null));

    await expect(execution).rejects.toThrow(TicketTitleRequiredError);
    expect(repository.rows.size).toBe(0);
  });
});

describe('UpdateTicketHandler', () => {
  const setup = (ticket: Ticket) => {
    const repository = new TicketsInMemoryRepository([ticket]);
    const handler = new UpdateTicketHandler(repository, categories, transaction, events);
    return { repository, handler, id: ticket.id.value };
  };

  it('should change the category only, given only a category', async () => {
    const { repository, handler, id } = setup(aTicket({ title: 'A', description: 'Notes' }));

    await handler.execute(new UpdateTicketCommand(WEDDING_ID, id, { categoryId }));

    expect(repository.rows.get(id)).toMatchObject({ title: 'A', description: 'Notes', categoryId });
    expect(events.events).toEqual([expect.any(TicketUpdated)]);
  });

  it('should change the due date only, given only a due date', async () => {
    const { repository, handler, id } = setup(aTicket({ title: 'A', categoryId }));

    await handler.execute(new UpdateTicketCommand(WEDDING_ID, id, { dueDate: '2027-01-14' }));

    expect(repository.rows.get(id)).toMatchObject({
      title: 'A',
      categoryId,
      dueDate: '2027-01-14',
    });
  });

  it('should remove the category, given null', async () => {
    const { repository, handler, id } = setup(aTicket({ categoryId }));

    await handler.execute(new UpdateTicketCommand(WEDDING_ID, id, { categoryId: null }));

    expect(repository.rows.get(id)?.categoryId).toBeNull();
  });

  it('should change nothing, given an unknown category', async () => {
    const { repository, handler, id } = setup(aTicket({ title: 'A' }));

    const execution = handler.execute(
      new UpdateTicketCommand(WEDDING_ID, id, { title: 'B', categoryId: UNKNOWN_ID }),
    );

    await expect(execution).rejects.toThrow(CategoryNotFoundError);
    expect(repository.rows.get(id)?.title).toBe('A');
  });

  it.each([
    ['an unknown ticket', UNKNOWN_ID, WEDDING_ID],
    ['the ticket of another wedding', undefined, OTHER_WEDDING_ID],
  ])('should fail, given %s', async (_, ticketId, weddingId) => {
    const { handler, id } = setup(aTicket());

    const execution = handler.execute(
      new UpdateTicketCommand(weddingId, ticketId ?? id, { title: 'B' }),
    );

    await expect(execution).rejects.toThrow(TicketNotFoundError);
  });
});

describe('MoveTicketHandler', () => {
  const setup = (tickets: Ticket[]) => {
    const repository = new TicketsInMemoryRepository(tickets);
    const handler = new MoveTicketHandler(
      repository,
      new TicketReorderingService(),
      transaction,
      events,
    );
    return { repository, handler };
  };

  it('should store the new order of both columns, given another column', async () => {
    const tickets = [...aColumn(TODO, ['A', 'B', 'C']), ...aColumn(IN_PROGRESS, ['X', 'Y'])];
    const { repository, handler } = setup(tickets);

    await handler.execute(new MoveTicketCommand(WEDDING_ID, tickets[0]!.id.value, IN_PROGRESS, 1));

    expect(titlesOf(repository, TODO)).toEqual(['B', 'C']);
    expect(titlesOf(repository, IN_PROGRESS)).toEqual(['X', 'A', 'Y']);
    expect(events.events).toEqual([expect.any(TicketMoved)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should store the new order, given the same column', async () => {
    const tickets = aColumn(TODO, ['A', 'B', 'C']);
    const { repository, handler } = setup(tickets);

    await handler.execute(new MoveTicketCommand(WEDDING_ID, tickets[2]!.id.value, TODO, 0));

    expect(titlesOf(repository, TODO)).toEqual(['C', 'A', 'B']);
  });

  it('should fail, given an unknown ticket', async () => {
    const { handler } = setup([]);

    const execution = handler.execute(new MoveTicketCommand(WEDDING_ID, UNKNOWN_ID, TODO, 0));

    await expect(execution).rejects.toThrow(TicketNotFoundError);
  });
});

describe('DeleteTicketHandler', () => {
  const setup = (tickets: Ticket[]) => {
    const repository = new TicketsInMemoryRepository(tickets);
    const handler = new DeleteTicketHandler(
      repository,
      new TicketReorderingService(),
      transaction,
      events,
    );
    return { repository, handler };
  };

  it('should remove the ticket and close the gap, given a ticket in the middle', async () => {
    const tickets = aColumn(TODO, ['A', 'B', 'C']);
    const { repository, handler } = setup(tickets);

    await handler.execute(new DeleteTicketCommand(WEDDING_ID, tickets[1]!.id.value));

    expect(titlesOf(repository, TODO)).toEqual(['A', 'C']);
    expect([...repository.rows.values()].map((row) => row.position)).toEqual([0, 1]);
    expect(events.events).toEqual([expect.any(TicketDeleted)]);
  });

  it('should fail, given an unknown ticket', async () => {
    const { handler } = setup([]);

    const execution = handler.execute(
      new DeleteTicketCommand(WEDDING_ID, TicketId.generate().value),
    );

    await expect(execution).rejects.toThrow(TicketNotFoundError);
  });
});
