import type { TicketStatus } from './ticket-status';

export interface TicketPlace {
  readonly status: TicketStatus;
  readonly position: number;
}
