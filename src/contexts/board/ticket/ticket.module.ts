import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryModule } from '../category/category.module';
import { CreateTicketHandler } from './application/commands/create-ticket/create-ticket.handler';
import { DeleteTicketHandler } from './application/commands/delete-ticket/delete-ticket.handler';
import { MoveTicketHandler } from './application/commands/move-ticket/move-ticket.handler';
import { UpdateTicketHandler } from './application/commands/update-ticket/update-ticket.handler';
import { GetBoardHandler } from './application/queries/get-board/get-board.handler';
import { BOARD_READ_REPOSITORY } from './domain/repositories/board-read.repository';
import { TICKETS_REPOSITORY } from './domain/repositories/tickets.repository';
import { TicketReorderingService } from './domain/services/ticket-reordering.service';
import { TicketEntity } from './infrastructure/entities/ticket.entity';
import { BoardReadTypeormRepository } from './infrastructure/repositories/board-read-typeorm.repository';
import { TicketsTypeormRepository } from './infrastructure/repositories/tickets-typeorm.repository';
import { BoardController } from './presentation/controllers/board.controller';
import { TicketsController } from './presentation/controllers/tickets.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TicketEntity]), CategoryModule],
  controllers: [BoardController, TicketsController],
  providers: [
    { provide: TICKETS_REPOSITORY, useClass: TicketsTypeormRepository },
    { provide: BOARD_READ_REPOSITORY, useClass: BoardReadTypeormRepository },
    TicketReorderingService,
    CreateTicketHandler,
    UpdateTicketHandler,
    MoveTicketHandler,
    DeleteTicketHandler,
    GetBoardHandler,
  ],
})
export class TicketModule {}
