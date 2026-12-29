import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import {
  WEDDING_TRANSACTION,
  type WeddingTransaction,
} from '@/shared/application/wedding-transaction';
import { WeddingNotFoundError } from '../../../domain/errors/wedding.errors';
import {
  WEDDINGS_REPOSITORY,
  type WeddingsRepository,
} from '../../../domain/repositories/weddings.repository';
import { WeddingId } from '../../../domain/value-objects/wedding-id';
import { UpdateWeddingCommand } from './update-wedding.command';

@CommandHandler(UpdateWeddingCommand)
export class UpdateWeddingHandler implements ICommandHandler<UpdateWeddingCommand> {
  constructor(
    @Inject(WEDDINGS_REPOSITORY) private readonly weddings: WeddingsRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
  ) {}

  async execute({ weddingId, changes }: UpdateWeddingCommand): Promise<void> {
    await this.transaction.run(weddingId, async () => {
      const wedding = await this.weddings.findById(WeddingId.from(weddingId));
      if (wedding === null) throw new WeddingNotFoundError();
      wedding.update(changes);
      await this.weddings.save(wedding);
    });
  }
}
