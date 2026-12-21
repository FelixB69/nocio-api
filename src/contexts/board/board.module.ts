import { Module } from '@nestjs/common';
import { CategoryModule } from './category/category.module';
import { TicketModule } from './ticket/ticket.module';

@Module({ imports: [CategoryModule, TicketModule] })
export class BoardModule {}
