import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  WEDDING_TRANSACTION,
  type WeddingTransaction,
} from '@/shared/application/wedding-transaction';
import { Wedding } from '../../../domain/models/wedding';
import {
  WEDDINGS_REPOSITORY,
  type WeddingsRepository,
} from '../../../domain/repositories/weddings.repository';
import { CreateWeddingCommand } from './create-wedding.command';

@CommandHandler(CreateWeddingCommand)
export class CreateWeddingHandler implements ICommandHandler<CreateWeddingCommand> {
  constructor(
    @Inject(WEDDINGS_REPOSITORY) private readonly weddings: WeddingsRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
  ) {}

  async execute({ userId }: CreateWeddingCommand): Promise<string> {
    const wedding = Wedding.create(new Date());
    await this.transaction.run(wedding.id.value, async () => {
      await this.weddings.save(wedding);
      await this.weddings.addMember(wedding, userId);
    });
    return wedding.id.value;
  }
}
