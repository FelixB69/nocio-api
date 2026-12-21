import { Category } from '../../domain/models/category';
import { CategoryEntity } from '../entities/category.entity';

export const CategoryMapper = {
  toDomain: (entity: CategoryEntity): Category => Category.reconstitute(entity),

  toPersistence: (category: Category): CategoryEntity =>
    Object.assign(new CategoryEntity(), category.toSnapshot()),
};
