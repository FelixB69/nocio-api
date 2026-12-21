import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  CATEGORIES_READ_REPOSITORY,
  type CategoriesReadRepository,
  type CategoryReadModel,
} from '../../../domain/repositories/categories-read.repository';
import { ListCategoriesQuery } from './list-categories.query';

@QueryHandler(ListCategoriesQuery)
export class ListCategoriesHandler implements IQueryHandler<ListCategoriesQuery> {
  constructor(
    @Inject(CATEGORIES_READ_REPOSITORY) private readonly categories: CategoriesReadRepository,
  ) {}

  execute({ weddingId }: ListCategoriesQuery): Promise<CategoryReadModel[]> {
    return this.categories.findAll(weddingId);
  }
}
