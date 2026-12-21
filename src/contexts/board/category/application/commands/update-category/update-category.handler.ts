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
import { CategoryNotFoundError } from '../../../domain/errors/category.errors';
import {
  CATEGORIES_REPOSITORY,
  type CategoriesRepository,
} from '../../../domain/repositories/categories.repository';
import { CategoryId } from '../../../domain/value-objects/category-id';
import { ensureNameIsFree } from '../../services/ensure-name-is-free';
import { UpdateCategoryCommand } from './update-category.command';

@CommandHandler(UpdateCategoryCommand)
export class UpdateCategoryHandler implements ICommandHandler<UpdateCategoryCommand> {
  constructor(
    @Inject(CATEGORIES_REPOSITORY) private readonly categories: CategoriesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, categoryId, changes }: UpdateCategoryCommand): Promise<void> {
    const updated = await this.transaction.run(weddingId, async () => {
      const category = await this.categories.findById(weddingId, CategoryId.from(categoryId));
      if (category === null) throw new CategoryNotFoundError();
      category.update(changes, new Date());
      await ensureNameIsFree(this.categories, category);
      await this.categories.save(category);
      return category;
    });

    this.events.publishAll(updated.pullDomainEvents());
  }
}
