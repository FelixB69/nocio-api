import type { BudgetItem } from '../../domain/models/budget-item';
import type { BudgetItemsRepository } from '../../domain/repositories/budget-items.repository';
import type { BudgetItemId } from '../../domain/value-objects/budget-item-id';
import type { BudgetItemEntity } from '../entities/budget-item.entity';
import { BudgetItemMapper } from '../mappers/budget-item.mapper';

export class BudgetItemsInMemoryRepository implements BudgetItemsRepository {
  readonly rows = new Map<string, BudgetItemEntity>();

  constructor(items: BudgetItem[] = []) {
    items.forEach((item) => this.store(item));
  }

  async findById(weddingId: string, id: BudgetItemId): Promise<BudgetItem | null> {
    const row = this.rows.get(id.value);
    return row?.weddingId === weddingId ? BudgetItemMapper.toDomain(row) : null;
  }

  async save(item: BudgetItem): Promise<void> {
    this.store(item);
  }

  async remove(item: BudgetItem): Promise<void> {
    this.rows.delete(item.id.value);
  }

  private store(item: BudgetItem): void {
    this.rows.set(item.id.value, BudgetItemMapper.toPersistence(item));
  }
}
