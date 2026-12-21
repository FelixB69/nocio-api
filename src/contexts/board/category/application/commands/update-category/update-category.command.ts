import { Command } from '@nestjs/cqrs';

export class UpdateCategoryCommand extends Command<void> {
  constructor(
    readonly weddingId: string,
    readonly categoryId: string,
    readonly changes: { readonly name?: string; readonly color?: string },
  ) {
    super();
  }
}
