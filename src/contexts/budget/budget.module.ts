import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AddQuoteHandler } from './application/commands/add-quote/add-quote.handler';
import { CreateBudgetItemHandler } from './application/commands/create-budget-item/create-budget-item.handler';
import { DeleteBudgetItemHandler } from './application/commands/delete-budget-item/delete-budget-item.handler';
import { RemoveQuoteHandler } from './application/commands/remove-quote/remove-quote.handler';
import { UpdateBudgetItemHandler } from './application/commands/update-budget-item/update-budget-item.handler';
import { UpdateQuoteHandler } from './application/commands/update-quote/update-quote.handler';
import { ListBudgetItemsHandler } from './application/queries/list-budget-items/list-budget-items.handler';
import { BUDGET_ITEMS_READ_REPOSITORY } from './domain/repositories/budget-items-read.repository';
import { BUDGET_ITEMS_REPOSITORY } from './domain/repositories/budget-items.repository';
import { BudgetItemEntity } from './infrastructure/entities/budget-item.entity';
import { BudgetItemsReadTypeormRepository } from './infrastructure/repositories/budget-items-read-typeorm.repository';
import { BudgetItemsTypeormRepository } from './infrastructure/repositories/budget-items-typeorm.repository';
import { BudgetItemsController } from './presentation/controllers/budget-items.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BudgetItemEntity])],
  controllers: [BudgetItemsController],
  providers: [
    { provide: BUDGET_ITEMS_REPOSITORY, useClass: BudgetItemsTypeormRepository },
    { provide: BUDGET_ITEMS_READ_REPOSITORY, useClass: BudgetItemsReadTypeormRepository },
    CreateBudgetItemHandler,
    UpdateBudgetItemHandler,
    DeleteBudgetItemHandler,
    AddQuoteHandler,
    UpdateQuoteHandler,
    RemoveQuoteHandler,
    ListBudgetItemsHandler,
  ],
})
export class BudgetModule {}
