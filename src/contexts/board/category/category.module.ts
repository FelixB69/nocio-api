import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreateCategoryHandler } from './application/commands/create-category/create-category.handler';
import { DeleteCategoryHandler } from './application/commands/delete-category/delete-category.handler';
import { UpdateCategoryHandler } from './application/commands/update-category/update-category.handler';
import { ListCategoriesHandler } from './application/queries/list-categories/list-categories.handler';
import { CATEGORIES_READ_REPOSITORY } from './domain/repositories/categories-read.repository';
import { CATEGORIES_REPOSITORY } from './domain/repositories/categories.repository';
import { CategoryEntity } from './infrastructure/entities/category.entity';
import { CategoriesReadTypeormRepository } from './infrastructure/repositories/categories-read-typeorm.repository';
import { CategoriesTypeormRepository } from './infrastructure/repositories/categories-typeorm.repository';
import { CategoriesController } from './presentation/controllers/categories.controller';

@Module({
  imports: [TypeOrmModule.forFeature([CategoryEntity])],
  controllers: [CategoriesController],
  providers: [
    { provide: CATEGORIES_REPOSITORY, useClass: CategoriesTypeormRepository },
    { provide: CATEGORIES_READ_REPOSITORY, useClass: CategoriesReadTypeormRepository },
    CreateCategoryHandler,
    UpdateCategoryHandler,
    DeleteCategoryHandler,
    ListCategoriesHandler,
  ],
  exports: [CATEGORIES_REPOSITORY],
})
export class CategoryModule {}
