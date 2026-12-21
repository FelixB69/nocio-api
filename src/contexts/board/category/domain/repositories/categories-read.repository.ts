import type { CategoryColor } from '../types/category-color';

export const CATEGORIES_READ_REPOSITORY = Symbol('CATEGORIES_READ_REPOSITORY');

export interface CategoryReadModel {
  readonly id: string;
  readonly name: string;
  readonly color: CategoryColor;
}

export interface CategoriesReadRepository {
  findAll(weddingId: string): Promise<CategoryReadModel[]>;
}
