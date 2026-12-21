import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  CategoriesReadRepository,
  CategoryReadModel,
} from '../../domain/repositories/categories-read.repository';
import { CategoryEntity } from '../entities/category.entity';

@Injectable()
export class CategoriesReadTypeormRepository implements CategoriesReadRepository {
  constructor(
    @InjectRepository(CategoryEntity) private readonly repository: Repository<CategoryEntity>,
  ) {}

  findAll(weddingId: string): Promise<CategoryReadModel[]> {
    return this.repository
      .createQueryBuilder('category')
      .select('category.id', 'id')
      .addSelect('category.name', 'name')
      .addSelect('category.color', 'color')
      .where('category.weddingId = :weddingId', { weddingId })
      .orderBy('lower(category.name)')
      .getRawMany<CategoryReadModel>();
  }
}
