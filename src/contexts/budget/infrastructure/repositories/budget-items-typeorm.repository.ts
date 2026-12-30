import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { BudgetItem } from '../../domain/models/budget-item';
import type { BudgetItemsRepository } from '../../domain/repositories/budget-items.repository';
import type { BudgetItemId } from '../../domain/value-objects/budget-item-id';
import { BudgetItemEntity } from '../entities/budget-item.entity';
import { BudgetItemMapper } from '../mappers/budget-item.mapper';

@Injectable()
export class BudgetItemsTypeormRepository implements BudgetItemsRepository {
  constructor(
    @InjectRepository(BudgetItemEntity) private readonly items: Repository<BudgetItemEntity>,
  ) {}

  async findById(weddingId: string, id: BudgetItemId): Promise<BudgetItem | null> {
    const entity = await this.items.findOne({
      where: { weddingId, id: id.value },
      relations: { quotes: true },
      order: { quotes: { position: 'ASC' } },
    });
    return entity && BudgetItemMapper.toDomain(entity);
  }

  async save(item: BudgetItem): Promise<void> {
    await this.items.save(BudgetItemMapper.toPersistence(item));
  }

  async remove(item: BudgetItem): Promise<void> {
    await this.items.delete({ weddingId: item.weddingId, id: item.id.value });
  }
}
