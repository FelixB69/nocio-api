import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { WeddingNotFoundError } from '../../../domain/errors/wedding.errors';
import type { WeddingSnapshot } from '../../../domain/models/wedding';
import {
  WEDDINGS_REPOSITORY,
  type WeddingsRepository,
} from '../../../domain/repositories/weddings.repository';
import { WeddingId } from '../../../domain/value-objects/wedding-id';
import { GetWeddingQuery } from './get-wedding.query';

@QueryHandler(GetWeddingQuery)
export class GetWeddingHandler implements IQueryHandler<GetWeddingQuery> {
  constructor(@Inject(WEDDINGS_REPOSITORY) private readonly weddings: WeddingsRepository) {}

  async execute({ weddingId }: GetWeddingQuery): Promise<WeddingSnapshot> {
    const wedding = await this.weddings.findById(WeddingId.from(weddingId));
    if (wedding === null) throw new WeddingNotFoundError();
    return wedding.toSnapshot();
  }
}
