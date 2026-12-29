import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SEAT_RELEASER } from '@/contexts/guest/application/seat-releaser';
import { GuestEntity } from '@/contexts/guest/infrastructure/entities/guest.entity';
import { CreateTableHandler } from './application/commands/create-table/create-table.handler';
import { DeleteTableHandler } from './application/commands/delete-table/delete-table.handler';
import { RemoveGuestFromTableHandler } from './application/commands/remove-guest-from-table/remove-guest-from-table.handler';
import { SeatGuestsHandler } from './application/commands/seat-guests/seat-guests.handler';
import { UpdateTableHandler } from './application/commands/update-table/update-table.handler';
import { ListTablesHandler } from './application/queries/list-tables/list-tables.handler';
import { TableSeatReleaser } from './application/services/table-seat-releaser';
import { GUEST_ANSWERS_REPOSITORY } from './domain/repositories/guest-answers.repository';
import { SEATING_TABLES_READ_REPOSITORY } from './domain/repositories/seating-tables-read.repository';
import { SEATING_TABLES_REPOSITORY } from './domain/repositories/seating-tables.repository';
import { SeatEntity } from './infrastructure/entities/seat.entity';
import { SeatingTableEntity } from './infrastructure/entities/seating-table.entity';
import { GuestAnswersTypeormRepository } from './infrastructure/repositories/guest-answers-typeorm.repository';
import { SeatingTablesReadTypeormRepository } from './infrastructure/repositories/seating-tables-read-typeorm.repository';
import { SeatingTablesTypeormRepository } from './infrastructure/repositories/seating-tables-typeorm.repository';
import { TablesController } from './presentation/controllers/tables.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SeatingTableEntity, SeatEntity, GuestEntity])],
  controllers: [TablesController],
  providers: [
    { provide: SEATING_TABLES_REPOSITORY, useClass: SeatingTablesTypeormRepository },
    { provide: SEATING_TABLES_READ_REPOSITORY, useClass: SeatingTablesReadTypeormRepository },
    { provide: GUEST_ANSWERS_REPOSITORY, useClass: GuestAnswersTypeormRepository },
    { provide: SEAT_RELEASER, useClass: TableSeatReleaser },
    CreateTableHandler,
    UpdateTableHandler,
    DeleteTableHandler,
    SeatGuestsHandler,
    RemoveGuestFromTableHandler,
    ListTablesHandler,
  ],
  exports: [SEAT_RELEASER],
})
export class SeatingModule {}
