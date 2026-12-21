import { Query } from '@nestjs/cqrs';
import type { CategoryReadModel } from '../../../domain/repositories/categories-read.repository';

export class ListCategoriesQuery extends Query<CategoryReadModel[]> {
  constructor(readonly weddingId: string) {
    super();
  }
}
