import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type {
  BudgetItemReadModel,
  BudgetItemsReadRepository,
} from '../../domain/repositories/budget-items-read.repository';
import { BudgetItemEntity } from '../entities/budget-item.entity';
import { findSelectedQuoteId } from '../mappers/budget-item.mapper';

@Injectable()
export class BudgetItemsReadTypeormRepository implements BudgetItemsReadRepository {
  constructor(
    @InjectRepository(BudgetItemEntity) private readonly items: Repository<BudgetItemEntity>,
  ) {}

  async findAll(weddingId: string): Promise<BudgetItemReadModel[]> {
    const items = await this.items.find({
      where: { weddingId },
      relations: { quotes: true },
      order: { createdAt: 'ASC', id: 'ASC', quotes: { position: 'ASC' } },
    });

    return items.map(({ id, name, estimateInCents, quotes }) => ({
      id,
      name,
      estimateInCents,
      quotes: quotes.map(({ id, vendorName, fixedPriceInCents, pricePerPersonInCents }) => ({
        id,
        vendorName,
        fixedPriceInCents,
        pricePerPersonInCents,
      })),
      selectedQuoteId: findSelectedQuoteId(quotes),
    }));
  }
}
