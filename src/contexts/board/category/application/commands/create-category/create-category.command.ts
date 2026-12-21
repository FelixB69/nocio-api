import { Command } from '@nestjs/cqrs';

export class CreateCategoryCommand extends Command<string> {
  constructor(
    readonly weddingId: string,
    readonly name: string,
    readonly color: string,
  ) {
    super();
  }
}
