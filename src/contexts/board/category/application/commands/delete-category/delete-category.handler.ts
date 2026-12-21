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
import { DeleteCategoryCommand } from './delete-category.command';

@CommandHandler(DeleteCategoryCommand)
export class DeleteCategoryHandler implements ICommandHandler<DeleteCategoryCommand> {
  constructor(
    @Inject(CATEGORIES_REPOSITORY) private readonly categories: CategoriesRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, categoryId }: DeleteCategoryCommand): Promise<void> {
    const deleted = await this.transaction.run(weddingId, async () => {
      const category = await this.categories.findById(weddingId, CategoryId.from(categoryId));
      if (category === null) throw new CategoryNotFoundError();
      category.delete(new Date());
      await this.categories.remove(category);
      return category;
    });

    this.events.publishAll(deleted.pullDomainEvents());
  }
}
