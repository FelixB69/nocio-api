import { Query } from '@nestjs/cqrs';
import type { WeddingSnapshot } from '../../../domain/models/wedding';

export class GetWeddingQuery extends Query<WeddingSnapshot> {
  constructor(readonly weddingId: string) {
    super();
  }
}
