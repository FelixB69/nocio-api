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
import { GuestGroupNotFoundError } from '../../../domain/errors/guest.errors';
import {
  GUEST_GROUPS_REPOSITORY,
  type GuestGroupsRepository,
} from '../../../domain/repositories/guest-groups.repository';
import { GuestGroupId } from '../../../domain/value-objects/guest-group-id';
import { AnswerForGuestsCommand } from './answer-for-guests.command';

@CommandHandler(AnswerForGuestsCommand)
export class AnswerForGuestsHandler implements ICommandHandler<AnswerForGuestsCommand> {
  constructor(
    @Inject(GUEST_GROUPS_REPOSITORY) private readonly groups: GuestGroupsRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, guestGroupId, answers }: AnswerForGuestsCommand): Promise<void> {
    const answered = await this.transaction.run(weddingId, async () => {
      const group = await this.groups.findById(weddingId, GuestGroupId.from(guestGroupId));
      if (group === null) throw new GuestGroupNotFoundError();
      group.answer(answers, new Date());
      await this.groups.save(group);
      return group;
    });

    this.events.publishAll(answered.pullDomainEvents());
  }
}
