import { CategoryNotFoundError } from '@/contexts/board/category/domain/errors/category.errors';
import type { CategoriesRepository } from '@/contexts/board/category/domain/repositories/categories.repository';
import { CategoryId } from '@/contexts/board/category/domain/value-objects/category-id';

export async function ensureCategoryExists(
  categories: CategoriesRepository,
  weddingId: string,
  categoryId: string | null | undefined,
): Promise<void> {
  if (categoryId === null || categoryId === undefined) return;
  const category = await categories.findById(weddingId, CategoryId.from(categoryId));
  if (category === null) throw new CategoryNotFoundError();
}
