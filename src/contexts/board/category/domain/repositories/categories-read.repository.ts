import type { CategoryColor } from '../types/category-color';

export const CATEGORIES_READ_REPOSITORY = Symbol('CATEGORIES_READ_REPOSITORY');

export interface CategoryReadModel {
  readonly id: string;
  readonly name: string;
  readonly color: CategoryColor;
}

/** Read side: flat models, no aggregate. */
export interface CategoriesReadRepository {
  /** Sorted by name. */
  findAll(weddingId: string): Promise<CategoryReadModel[]>;
}
