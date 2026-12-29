import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  GUEST_GROUPS_READ_REPOSITORY,
  type GuestGroupReadModel,
  type GuestGroupsReadRepository,
} from '../../../domain/repositories/guest-groups-read.repository';
import { ListGuestGroupsQuery } from './list-guest-groups.query';

@QueryHandler(ListGuestGroupsQuery)
export class ListGuestGroupsHandler implements IQueryHandler<ListGuestGroupsQuery> {
  constructor(
    @Inject(GUEST_GROUPS_READ_REPOSITORY) private readonly groups: GuestGroupsReadRepository,
  ) {}

  execute({ weddingId }: ListGuestGroupsQuery): Promise<GuestGroupReadModel[]> {
    return this.groups.findAll(weddingId);
  }
}
