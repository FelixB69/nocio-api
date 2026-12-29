import { Query } from '@nestjs/cqrs';
import type { WeddingSnapshot } from '../../../domain/models/wedding';

export interface WeddingWithMembers extends WeddingSnapshot {
  readonly memberNames: string[];
}

export class GetWeddingQuery extends Query<WeddingWithMembers> {
  constructor(readonly weddingId: string) {
    super();
  }
}
