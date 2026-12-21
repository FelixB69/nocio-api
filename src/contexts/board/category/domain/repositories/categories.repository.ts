import type { Category } from '../models/category';
import type { CategoryId } from '../value-objects/category-id';
import type { CategoryName } from '../value-objects/category-name';

export const CATEGORIES_REPOSITORY = Symbol('CATEGORIES_REPOSITORY');

export interface CategoriesRepository {
  findById(weddingId: string, id: CategoryId): Promise<Category | null>;

  findByName(weddingId: string, name: CategoryName): Promise<Category | null>;

  save(category: Category): Promise<void>;

  remove(category: Category): Promise<void>;
}
