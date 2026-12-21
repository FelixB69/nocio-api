import { Query } from '@nestjs/cqrs';
import type { BoardReadModel } from '../../../domain/repositories/board-read.repository';

export class GetBoardQuery extends Query<BoardReadModel> {
  constructor(readonly weddingId: string) {
    super();
  }
}
