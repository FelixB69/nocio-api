import { Query } from '@nestjs/cqrs';
import type { BudgetItemReadModel } from '../../../domain/repositories/budget-items-read.repository';

export class ListBudgetItemsQuery extends Query<BudgetItemReadModel[]> {
  constructor(readonly weddingId: string) {
    super();
  }
}
