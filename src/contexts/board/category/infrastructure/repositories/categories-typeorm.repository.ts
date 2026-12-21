import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUniqueViolation } from '@/shared/infrastructure/is-unique-violation';
import { CategoryNameAlreadyUsedError } from '../../domain/errors/category.errors';
import type { Category } from '../../domain/models/category';
import type { CategoriesRepository } from '../../domain/repositories/categories.repository';
import type { CategoryId } from '../../domain/value-objects/category-id';
import type { CategoryName } from '../../domain/value-objects/category-name';
import { CATEGORY_NAME_UNIQUE_INDEX, CategoryEntity } from '../entities/category.entity';
import { CategoryMapper } from '../mappers/category.mapper';

@Injectable()
export class CategoriesTypeormRepository implements CategoriesRepository {
  constructor(
    @InjectRepository(CategoryEntity) private readonly repository: Repository<CategoryEntity>,
  ) {}

  async findById(weddingId: string, id: CategoryId): Promise<Category | null> {
    const entity = await this.repository.findOneBy({ weddingId, id: id.value });
    return entity && CategoryMapper.toDomain(entity);
  }

  async findByName(weddingId: string, name: CategoryName): Promise<Category | null> {
    const entity = await this.repository
      .createQueryBuilder('category')
      .where('category.weddingId = :weddingId', { weddingId })
      .andWhere('lower(category.name) = lower(:name)', { name: name.value })
      .getOne();
    return entity && CategoryMapper.toDomain(entity);
  }

  async save(category: Category): Promise<void> {
    try {
      await this.repository.save(CategoryMapper.toPersistence(category));
    } catch (error) {
      if (isUniqueViolation(error, CATEGORY_NAME_UNIQUE_INDEX)) {
        throw new CategoryNameAlreadyUsedError(category.name.value);
      }
      throw error;
    }
  }

  async remove(category: Category): Promise<void> {
    await this.repository.delete({ weddingId: category.weddingId, id: category.id.value });
  }
}
