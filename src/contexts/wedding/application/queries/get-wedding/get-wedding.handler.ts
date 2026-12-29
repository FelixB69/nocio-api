import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { WeddingNotFoundError } from '../../../domain/errors/wedding.errors';
import {
  WEDDINGS_REPOSITORY,
  type WeddingsRepository,
} from '../../../domain/repositories/weddings.repository';
import { WeddingId } from '../../../domain/value-objects/wedding-id';
import { GetWeddingQuery, type WeddingWithMembers } from './get-wedding.query';

@QueryHandler(GetWeddingQuery)
export class GetWeddingHandler implements IQueryHandler<GetWeddingQuery> {
  constructor(@Inject(WEDDINGS_REPOSITORY) private readonly weddings: WeddingsRepository) {}

  async execute({ weddingId }: GetWeddingQuery): Promise<WeddingWithMembers> {
    const id = WeddingId.from(weddingId);
    const wedding = await this.weddings.findById(id);
    if (wedding === null) throw new WeddingNotFoundError();
    return { ...wedding.toSnapshot(), memberNames: await this.weddings.findMemberNames(id) };
  }
}
