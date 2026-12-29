import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  GuestGroupReadModel,
  GuestGroupsReadRepository,
} from '../../domain/repositories/guest-groups-read.repository';
import { GuestGroupEntity } from '../entities/guest-group.entity';

const { compare } = new Intl.Collator('fr');

@Injectable()
export class GuestGroupsReadTypeormRepository implements GuestGroupsReadRepository {
  constructor(
    @InjectRepository(GuestGroupEntity) private readonly repository: Repository<GuestGroupEntity>,
  ) {}

  async findAll(weddingId: string): Promise<GuestGroupReadModel[]> {
    const groups = await this.repository.find({
      where: { weddingId },
      relations: { guests: true },
      order: { createdAt: 'ASC', id: 'ASC', guests: { position: 'ASC' } },
    });

    return groups
      .map(({ id, guests }) => ({
        id,
        guests: guests.map(({ id, name, status }) => ({ id, name, status })),
      }))
      .sort((a, b) => compare(a.guests[0]!.name, b.guests[0]!.name));
  }
}
