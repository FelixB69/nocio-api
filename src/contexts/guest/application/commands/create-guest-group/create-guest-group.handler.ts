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
import { GuestGroup } from '../../../domain/models/guest-group';
import {
  GUEST_GROUPS_REPOSITORY,
  type GuestGroupsRepository,
} from '../../../domain/repositories/guest-groups.repository';
import { CreateGuestGroupCommand } from './create-guest-group.command';

@CommandHandler(CreateGuestGroupCommand)
export class CreateGuestGroupHandler implements ICommandHandler<CreateGuestGroupCommand> {
  constructor(
    @Inject(GUEST_GROUPS_REPOSITORY) private readonly groups: GuestGroupsRepository,
    @Inject(WEDDING_TRANSACTION) private readonly transaction: WeddingTransaction,
    @Inject(DOMAIN_EVENT_PUBLISHER) private readonly events: DomainEventPublisher,
  ) {}

  async execute({ weddingId, name, guests }: CreateGuestGroupCommand): Promise<string> {
    const group = GuestGroup.create({ weddingId, name, guests }, new Date());
    await this.transaction.run(weddingId, () => this.groups.save(group));

    this.events.publishAll(group.pullDomainEvents());
    return group.id.value;
  }
}
