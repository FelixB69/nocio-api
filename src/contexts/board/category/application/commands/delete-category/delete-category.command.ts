import { Command } from '@nestjs/cqrs';

export class DeleteCategoryCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly categoryId: string,
  ) {
    super();
  }
}
