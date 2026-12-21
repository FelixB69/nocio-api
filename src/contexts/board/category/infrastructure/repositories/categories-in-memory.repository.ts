import type { Category } from '../../domain/models/category';
import type { CategoriesRepository } from '../../domain/repositories/categories.repository';
import type { CategoryId } from '../../domain/value-objects/category-id';
import type { CategoryName } from '../../domain/value-objects/category-name';
import { CategoryMapper } from '../mappers/category.mapper';
import type { CategoryEntity } from '../entities/category.entity';

/** For the handler tests. Stores rows, so that an unsaved change is not visible. */
export class CategoriesInMemoryRepository implements CategoriesRepository {
  readonly rows = new Map<string, CategoryEntity>();

  constructor(categories: Category[] = []) {
    categories.forEach((category) => this.store(category));
  }

  async findById(weddingId: string, id: CategoryId): Promise<Category | null> {
    return this.all(weddingId).find((category) => category.id.equals(id)) ?? null;
  }

  async findByName(weddingId: string, name: CategoryName): Promise<Category | null> {
    return this.all(weddingId).find((category) => category.name.matches(name)) ?? null;
  }

  async save(category: Category): Promise<void> {
    this.store(category);
  }

  async remove(category: Category): Promise<void> {
    this.rows.delete(category.id.value);
  }

  private store(category: Category): void {
    this.rows.set(category.id.value, CategoryMapper.toPersistence(category));
  }

  private all(weddingId: string): Category[] {
    return [...this.rows.values()]
      .filter((row) => row.weddingId === weddingId)
      .map(CategoryMapper.toDomain);
  }
}
