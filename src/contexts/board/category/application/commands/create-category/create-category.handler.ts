import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  DOMAIN_EVENT_PUBLISHER,
  type DomainEventPublisher,
} from '@/shared/application/domain-event-publisher';
import {
  WEDDING_TRANSACTION,
  type WeddingTransaction,
} from '@/shared/application/wedding-transaction';
import { Category } from '../../../domain/models/category';
import {
  CATEGORIES_REPOSITORY,
  type CategoriesRepository,
} from '../../../domain/repositories/categories.repository';
import { ensureNameIsFree } from '../../services/ensure-name-is-free';
import { CreateCategoryCommand } from './create-category.command';

@CommandHandler(CreateCategoryCommand)
export class CreateCategoryHandler implements ICommandHandler<CreateCategoryCommand> {
  constructor(
    @Inject(CATEGORIES_REPOSITORY) private readonly categories: CategoriesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, name, color }: CreateCategoryCommand): Promise<string> {
    const category = Category.create({ weddingId, name, color }, new Date());
    await this.transaction.run(weddingId, async () => {
      await ensureNameIsFree(this.categories, category);
      await this.categories.save(category);
    });

    this.events.publishAll(category.pullDomainEvents());
    return category.id.value;
  }
}
