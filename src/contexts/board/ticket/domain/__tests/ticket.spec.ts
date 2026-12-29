import { describe, expect, it } from 'vitest';
import { CategoryId } from '@/contexts/board/category/domain/value-objects/category-id';
import {
  InvalidTicketDueDateError,
  TicketTitleRequiredError,
  TicketTitleTooLongError,
} from '../errors/ticket.errors';
import { TicketCreated } from '../events/ticket-created.event';
import { TicketDeleted } from '../events/ticket-deleted.event';
import { TicketMoved } from '../events/ticket-moved.event';
import { TicketUpdated } from '../events/ticket-updated.event';
import { Ticket } from '../models/ticket';
import { TicketStatus } from '../types/ticket-status';
import { NOW, WEDDING_ID, YESTERDAY, aTicket } from './ticket-fixtures';

const create = (
  input: { title?: string; description?: string | null; dueDate?: string | null } = {},
) =>
  Ticket.create(
    {
      weddingId: WEDDING_ID,
      title: input.title ?? 'Choisir le traiteur',
      description: input.description ?? null,
      dueDate: input.dueDate ?? null,
      categoryId: null,
      position: 3,
    },
    NOW,
  );

describe('Ticket.create', () => {
  it('should start in TODO at the given position, given a valid title', () => {
    const ticket = create({
      title: '  Choisir le traiteur  ',
      description: ' Trois devis ',
      dueDate: '2027-01-14',
    });

    expect(ticket.toSnapshot()).toEqual({
      id: ticket.id.value,
      weddingId: WEDDING_ID,
      title: 'Choisir le traiteur',
      description: 'Trois devis',
      dueDate: '2027-01-14',
      status: TicketStatus.TODO,
      position: 3,
      categoryId: null,
      createdAt: NOW,
      updatedAt: NOW,
    });
  });

  it('should emit TicketCreated once, given a new ticket', () => {
    const ticket = create();

    const events = ticket.pullDomainEvents();

    expect(events).toEqual([new TicketCreated(ticket.id.value, WEDDING_ID, NOW)]);
    expect(ticket.pullDomainEvents()).toEqual([]);
  });

  it('should have no description, given a blank one', () => {
    const ticket = create({ description: '   ' });

    expect(ticket.toSnapshot().description).toBeNull();
  });

  it.each(['', '   '])('should reject the ticket, given the title "%s"', (title) => {
    expect(() => create({ title })).toThrow(TicketTitleRequiredError);
  });

  it('should reject the ticket, given a due date that does not exist', () => {
    expect(() => create({ dueDate: '2027-02-30' })).toThrow(InvalidTicketDueDateError);
  });

  it('should accept 120 characters and reject 121, given a long title', () => {
    expect(create({ title: 'a'.repeat(120) }).title.value).toHaveLength(120);
    expect(() => create({ title: 'a'.repeat(121) })).toThrow(TicketTitleTooLongError);
  });
});

describe('Ticket.update', () => {
  it('should leave the other fields as is, given only a title', () => {
    const categoryId = CategoryId.generate();
    const ticket = aTicket({
      description: 'Notes',
      dueDate: '2027-01-14',
      categoryId: categoryId.value,
    });

    ticket.update({ title: 'Nouveau titre' }, NOW);

    expect(ticket.toSnapshot()).toMatchObject({
      title: 'Nouveau titre',
      description: 'Notes',
      dueDate: '2027-01-14',
      categoryId: categoryId.value,
      createdAt: YESTERDAY,
      updatedAt: NOW,
    });
    expect(ticket.pullDomainEvents()).toEqual([
      new TicketUpdated(ticket.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should remove every optional field, given null', () => {
    const ticket = aTicket({
      description: 'Notes',
      dueDate: '2027-01-14',
      categoryId: CategoryId.generate().value,
    });

    ticket.update({ categoryId: null, description: null, dueDate: null }, NOW);

    expect(ticket.toSnapshot()).toMatchObject({
      categoryId: null,
      description: null,
      dueDate: null,
    });
  });

  it('should record the change, given only another due date', () => {
    const ticket = aTicket({ dueDate: '2027-01-14' });

    ticket.update({ dueDate: '2027-01-15' }, NOW);

    expect(ticket.toSnapshot()).toMatchObject({ dueDate: '2027-01-15', updatedAt: NOW });
    expect(ticket.pullDomainEvents()).toHaveLength(1);
  });

  it('should do nothing, given identical values', () => {
    const ticket = aTicket({ title: 'Titre', description: 'Notes', dueDate: '2027-01-14' });

    ticket.update(
      { title: ' Titre ', description: 'Notes', dueDate: '2027-01-14', categoryId: null },
      NOW,
    );

    expect(ticket.toSnapshot().updatedAt).toEqual(YESTERDAY);
    expect(ticket.pullDomainEvents()).toEqual([]);
  });

  it('should keep the ticket unchanged, given an invalid title', () => {
    const ticket = aTicket({ title: 'Titre' });

    expect(() => ticket.update({ description: 'Notes', title: '' }, NOW)).toThrow(
      TicketTitleRequiredError,
    );
    expect(ticket.toSnapshot()).toMatchObject({ title: 'Titre', description: null });
  });
});

describe('Ticket events', () => {
  it('should describe the move, given another column', () => {
    const ticket = aTicket({ position: 2 });

    ticket.moveTo(TicketStatus.DONE, 0, NOW);

    expect(ticket.pullDomainEvents()).toEqual([
      new TicketMoved(
        ticket.id.value,
        WEDDING_ID,
        { status: TicketStatus.TODO, position: 2 },
        { status: TicketStatus.DONE, position: 0 },
        NOW,
      ),
    ]);
  });

  it('should emit TicketDeleted, given a deletion', () => {
    const ticket = aTicket();

    ticket.delete(NOW);

    expect(ticket.pullDomainEvents()).toEqual([
      new TicketDeleted(ticket.id.value, WEDDING_ID, NOW),
    ]);
  });
});
