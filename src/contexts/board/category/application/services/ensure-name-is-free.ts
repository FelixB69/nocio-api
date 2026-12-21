import { CategoryNameAlreadyUsedError } from '../../domain/errors/category.errors';
import type { Category } from '../../domain/models/category';
import type { CategoriesRepository } from '../../domain/repositories/categories.repository';

export async function ensureNameIsFree(
  categories: CategoriesRepository,
  category: Category,
): Promise<void> {
  const namesake = await categories.findByName(category.weddingId, category.name);
  if (namesake !== null && !namesake.id.equals(category.id)) {
    throw new CategoryNameAlreadyUsedError(category.name.value);
  }
}
