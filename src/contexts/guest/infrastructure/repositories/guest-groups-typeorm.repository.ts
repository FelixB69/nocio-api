import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { GuestGroup } from '../../domain/models/guest-group';
import type { GuestGroupsRepository } from '../../domain/repositories/guest-groups.repository';
import type { GuestGroupId } from '../../domain/value-objects/guest-group-id';
import { GuestGroupEntity } from '../entities/guest-group.entity';
import { GuestGroupMapper } from '../mappers/guest-group.mapper';

@Injectable()
export class GuestGroupsTypeormRepository implements GuestGroupsRepository {
  constructor(
    @InjectRepository(GuestGroupEntity) private readonly repository: Repository<GuestGroupEntity>,
  ) {}

  async findById(weddingId: string, id: GuestGroupId): Promise<GuestGroup | null> {
    const entity = await this.repository.findOne({
      where: { weddingId, id: id.value },
      relations: { guests: true },
      order: { guests: { position: 'ASC' } },
    });
    return entity && GuestGroupMapper.toDomain(entity);
  }

  async save(group: GuestGroup): Promise<void> {
    await this.repository.save(GuestGroupMapper.toPersistence(group));
  }

  async remove(group: GuestGroup): Promise<void> {
    await this.repository.delete({ weddingId: group.weddingId, id: group.id.value });
  }
}
