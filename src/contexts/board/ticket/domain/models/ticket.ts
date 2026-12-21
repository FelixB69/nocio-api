import { CategoryId } from '@/contexts/board/category/domain/value-objects/category-id';
import { AggregateRoot } from '@/shared/domain/aggregate-root';
import { TicketCreated } from '../events/ticket-created.event';
import { TicketDeleted } from '../events/ticket-deleted.event';
import { TicketMoved } from '../events/ticket-moved.event';
import { TicketUpdated } from '../events/ticket-updated.event';
import { TicketStatus } from '../types/ticket-status';
import { TicketId } from '../value-objects/ticket-id';
import { TicketTitle } from '../value-objects/ticket-title';

export interface TicketSnapshot {
  readonly id: string;
  readonly weddingId: string;
  readonly title: string;
  readonly description: string | null;
  readonly status: TicketStatus;
  readonly position: number;
  readonly categoryId: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NewTicket {
  readonly weddingId: string;
  readonly title: string;
  readonly description: string | null;
  readonly categoryId: string | null;
  readonly position: number;
}

export type TicketChanges = Partial<Pick<NewTicket, 'title' | 'description' | 'categoryId'>>;

interface TicketProps {
  title: TicketTitle;
  description: string | null;
  status: TicketStatus;
  position: number;
  categoryId: CategoryId | null;
  readonly createdAt: Date;
  updatedAt: Date;
}

export class Ticket extends AggregateRoot<TicketId> {
  private constructor(
    id: TicketId,
    weddingId: string,
    private readonly props: TicketProps,
  ) {
    super(id, weddingId);
  }

  static create(input: NewTicket, now: Date): Ticket {
    const ticket = new Ticket(TicketId.generate(), input.weddingId, {
      title: TicketTitle.create(input.title),
      description: normalizeDescription(input.description),
      status: TicketStatus.TODO,
      position: input.position,
      categoryId: parseCategoryId(input.categoryId),
      createdAt: now,
      updatedAt: now,
    });
    ticket.addDomainEvent(new TicketCreated(ticket.id.value, ticket.weddingId, now));
    return ticket;
  }

  static reconstitute(snapshot: TicketSnapshot): Ticket {
    return new Ticket(TicketId.from(snapshot.id), snapshot.weddingId, {
      title: TicketTitle.create(snapshot.title),
      description: snapshot.description,
      status: snapshot.status,
      position: snapshot.position,
      categoryId: parseCategoryId(snapshot.categoryId),
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    });
  }

  get title(): TicketTitle {
    return this.props.title;
  }

  get status(): TicketStatus {
    return this.props.status;
  }

  get position(): number {
    return this.props.position;
  }

  /** Omitted fields stay as they are; null clears the description or the category. */
  update(changes: TicketChanges, now: Date): void {
    const { props } = this;
    const title = changes.title === undefined ? props.title : TicketTitle.create(changes.title);
    const description =
      changes.description === undefined
        ? props.description
        : normalizeDescription(changes.description);
    const categoryId =
      changes.categoryId === undefined ? props.categoryId : parseCategoryId(changes.categoryId);

    const unchanged =
      title.equals(props.title) &&
      description === props.description &&
      categoryId?.value === props.categoryId?.value;
    if (unchanged) return;

    Object.assign(props, { title, description, categoryId, updatedAt: now });
    this.addDomainEvent(new TicketUpdated(this.id.value, this.weddingId, now));
  }

  /** The user moved this ticket. */
  moveTo(status: TicketStatus, position: number, now: Date): void {
    const from = { status: this.props.status, position: this.props.position };
    Object.assign(this.props, { status, position, updatedAt: now });
    this.addDomainEvent(
      new TicketMoved(this.id.value, this.weddingId, from, { status, position }, now),
    );
  }

  /** Another ticket moved: this one only makes room, which is not a change of its own. */
  shiftTo(position: number): void {
    this.props.position = position;
  }

  delete(now: Date): void {
    this.addDomainEvent(new TicketDeleted(this.id.value, this.weddingId, now));
  }

  toSnapshot(): TicketSnapshot {
    const { title, categoryId, ...rest } = this.props;
    return {
      ...rest,
      id: this.id.value,
      weddingId: this.weddingId,
      title: title.value,
      categoryId: categoryId?.value ?? null,
    };
  }
}

function normalizeDescription(raw: string | null): string | null {
  return raw?.trim() || null;
}

function parseCategoryId(raw: string | null): CategoryId | null {
  return raw === null ? null : CategoryId.from(raw);
}
