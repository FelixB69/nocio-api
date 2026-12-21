import { Inject } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InvitationNotFoundError } from '../../../domain/errors/wedding.errors';
import {
  WEDDINGS_REPOSITORY,
  type WeddingsRepository,
} from '../../../domain/repositories/weddings.repository';
import { InvitationCode } from '../../../domain/value-objects/invitation-code';
import { JoinWeddingCommand } from './join-wedding.command';

@CommandHandler(JoinWeddingCommand)
export class JoinWeddingHandler implements ICommandHandler<JoinWeddingCommand> {
  constructor(@Inject(WEDDINGS_REPOSITORY) private readonly weddings: WeddingsRepository) {}

  async execute({ userId, invitationCode }: JoinWeddingCommand): Promise<void> {
    const code = InvitationCode.from(invitationCode);
    const wedding = await this.weddings.findByInvitationCode(code);
    if (wedding === null) throw new InvitationNotFoundError();
    await this.weddings.addMember(wedding, userId);
  }
}
