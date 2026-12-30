import { Inject } from '@nestjs/common';
import { type IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import {
  BUDGET_ITEMS_READ_REPOSITORY,
  type BudgetItemReadModel,
  type BudgetItemsReadRepository,
} from '../../../domain/repositories/budget-items-read.repository';
import { ListBudgetItemsQuery } from './list-budget-items.query';

@QueryHandler(ListBudgetItemsQuery)
export class ListBudgetItemsHandler implements IQueryHandler<ListBudgetItemsQuery> {
  constructor(
    @Inject(BUDGET_ITEMS_READ_REPOSITORY) private readonly items: BudgetItemsReadRepository,
  ) {}

  execute({ weddingId }: ListBudgetItemsQuery): Promise<BudgetItemReadModel[]> {
    return this.items.findAll(weddingId);
  }
}
