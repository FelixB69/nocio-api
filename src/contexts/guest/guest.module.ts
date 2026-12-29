import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeatingModule } from '@/contexts/seating/seating.module';
import { AnswerForGuestsHandler } from './application/commands/answer-for-guests/answer-for-guests.handler';
import { CreateGuestGroupHandler } from './application/commands/create-guest-group/create-guest-group.handler';
import { DeleteGuestGroupHandler } from './application/commands/delete-guest-group/delete-guest-group.handler';
import { UpdateGuestGroupHandler } from './application/commands/update-guest-group/update-guest-group.handler';
import { ListGuestGroupsHandler } from './application/queries/list-guest-groups/list-guest-groups.handler';
import { GUEST_GROUPS_READ_REPOSITORY } from './domain/repositories/guest-groups-read.repository';
import { GUEST_GROUPS_REPOSITORY } from './domain/repositories/guest-groups.repository';
import { GuestGroupEntity } from './infrastructure/entities/guest-group.entity';
import { GuestGroupsReadTypeormRepository } from './infrastructure/repositories/guest-groups-read-typeorm.repository';
import { GuestGroupsTypeormRepository } from './infrastructure/repositories/guest-groups-typeorm.repository';
import { GuestGroupsController } from './presentation/controllers/guest-groups.controller';

@Module({
  imports: [TypeOrmModule.forFeature([GuestGroupEntity]), SeatingModule],
  controllers: [GuestGroupsController],
  providers: [
    { provide: GUEST_GROUPS_REPOSITORY, useClass: GuestGroupsTypeormRepository },
    { provide: GUEST_GROUPS_READ_REPOSITORY, useClass: GuestGroupsReadTypeormRepository },
    CreateGuestGroupHandler,
    UpdateGuestGroupHandler,
    AnswerForGuestsHandler,
    DeleteGuestGroupHandler,
    ListGuestGroupsHandler,
  ],
})
export class GuestModule {}
