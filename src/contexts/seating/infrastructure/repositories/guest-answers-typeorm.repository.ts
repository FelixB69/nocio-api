import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import type { GuestStatus } from '@/contexts/guest/domain/types/guest-status';
import { GuestEntity } from '@/contexts/guest/infrastructure/entities/guest.entity';
import type { GuestAnswersRepository } from '../../domain/repositories/guest-answers.repository';

@Injectable()
export class GuestAnswersTypeormRepository implements GuestAnswersRepository {
  constructor(@InjectRepository(GuestEntity) private readonly guests: Repository<GuestEntity>) {}

  async findStatuses(
    weddingId: string,
    guestIds: readonly string[],
  ): Promise<ReadonlyMap<string, GuestStatus>> {
    const guests = await this.guests.findBy({ id: In(guestIds), group: { weddingId } });
    return new Map(guests.map(({ id, status }) => [id, status]));
  }
}
