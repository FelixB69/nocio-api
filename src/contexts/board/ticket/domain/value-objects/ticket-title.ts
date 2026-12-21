import { ValueObject } from '@/shared/domain/value-object';
import { TICKET_TITLE_MAX_LENGTH } from '../constants/ticket.constants';
import { TicketTitleRequiredError, TicketTitleTooLongError } from '../errors/ticket.errors';

export class TicketTitle extends ValueObject<string> {
  static create(raw: string): TicketTitle {
    const title = raw.trim();
    if (title.length === 0) throw new TicketTitleRequiredError();
    if (title.length > TICKET_TITLE_MAX_LENGTH) throw new TicketTitleTooLongError();
    return new TicketTitle(title);
  }
}
