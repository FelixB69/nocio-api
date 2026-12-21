import type { Category } from '../models/category';
import type { CategoryId } from '../value-objects/category-id';
import type { CategoryName } from '../value-objects/category-name';

export const CATEGORIES_REPOSITORY = Symbol('CATEGORIES_REPOSITORY');

/** Write side: loads and stores aggregates. */
export interface CategoriesRepository {
  findById(weddingId: string, id: CategoryId): Promise<Category | null>;

  /** Compares names whatever their case. */
  findByName(weddingId: string, name: CategoryName): Promise<Category | null>;

  save(category: Category): Promise<void>;

  /** The tickets of the category are kept, without a category. */
  remove(category: Category): Promise<void>;
}
