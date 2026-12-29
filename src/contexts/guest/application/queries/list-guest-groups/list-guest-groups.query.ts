import { Query } from '@nestjs/cqrs';
import type { GuestGroupReadModel } from '../../../domain/repositories/guest-groups-read.repository';

export class ListGuestGroupsQuery extends Query<GuestGroupReadModel[]> {
  constructor(readonly weddingId: string) {
    super();
  }
}
