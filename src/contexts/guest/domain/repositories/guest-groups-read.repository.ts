import type { GuestStatus } from '../types/guest-status';

export const GUEST_GROUPS_READ_REPOSITORY = Symbol('GUEST_GROUPS_READ_REPOSITORY');

export interface GuestReadModel {
  readonly id: string;
  readonly name: string;
  readonly status: GuestStatus;
}

export interface GuestGroupReadModel {
  readonly id: string;
  readonly name: string;
  readonly guests: GuestReadModel[];
}

export interface GuestGroupsReadRepository {
  findAll(weddingId: string): Promise<GuestGroupReadModel[]>;
}
