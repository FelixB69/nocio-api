import { Command } from '@nestjs/cqrs';

/** Resolves to the id of the new category. */
export class CreateCategoryCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly name: string,
    readonly color: string,
  ) {
    super();
  }
}
