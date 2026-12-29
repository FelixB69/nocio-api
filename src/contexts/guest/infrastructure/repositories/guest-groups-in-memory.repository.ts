import type { GuestGroup } from '../../domain/models/guest-group';
import type { GuestGroupsRepository } from '../../domain/repositories/guest-groups.repository';
import type { GuestGroupId } from '../../domain/value-objects/guest-group-id';
import type { GuestGroupEntity } from '../entities/guest-group.entity';
import { GuestGroupMapper } from '../mappers/guest-group.mapper';

export class GuestGroupsInMemoryRepository implements GuestGroupsRepository {
  readonly rows = new Map<string, GuestGroupEntity>();

  constructor(groups: GuestGroup[] = []) {
    groups.forEach((group) => this.store(group));
  }

  async findById(weddingId: string, id: GuestGroupId): Promise<GuestGroup | null> {
    const row = this.rows.get(id.value);
    return row?.weddingId === weddingId ? GuestGroupMapper.toDomain(row) : null;
  }

  async save(group: GuestGroup): Promise<void> {
    this.store(group);
  }

  async remove(group: GuestGroup): Promise<void> {
    this.rows.delete(group.id.value);
  }

  private store(group: GuestGroup): void {
    this.rows.set(group.id.value, GuestGroupMapper.toPersistence(group));
  }
}
