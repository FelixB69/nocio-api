import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { UserEntity } from '@/contexts/user/infrastructure/entities/user.entity';
import { WeddingAlreadyJoinedError } from '../../domain/errors/wedding.errors';
import { Wedding } from '../../domain/models/wedding';
import type { WeddingsRepository } from '../../domain/repositories/weddings.repository';
import type { InvitationCode } from '../../domain/value-objects/invitation-code';
import type { WeddingId } from '../../domain/value-objects/wedding-id';
import { WeddingEntity } from '../entities/wedding.entity';

@Injectable()
export class WeddingsTypeormRepository implements WeddingsRepository {
  constructor(
    @InjectRepository(WeddingEntity) private readonly weddings: Repository<WeddingEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
  ) {}

  async findById(id: WeddingId): Promise<Wedding | null> {
    const entity = await this.weddings.findOneBy({ id: id.value });
    return entity && Wedding.reconstitute(entity);
  }

  async findByInvitationCode(code: InvitationCode): Promise<Wedding | null> {
    const entity = await this.weddings.findOneBy({ invitationCode: code.value });
    return entity && Wedding.reconstitute(entity);
  }

  async findMemberNames(id: WeddingId): Promise<string[]> {
    const members = await this.users.find({
      select: { id: true, name: true },
      where: { weddingId: id.value },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
    return members.map(({ name }) => name);
  }

  async save(wedding: Wedding): Promise<void> {
    await this.weddings.save(wedding.toSnapshot());
  }

  async addMember(wedding: Wedding, userId: string): Promise<void> {
    const { affected } = await this.users.update(
      { id: userId, weddingId: IsNull() },
      { weddingId: wedding.id.value },
    );
    if (affected === 0) throw new WeddingAlreadyJoinedError();
  }
}
