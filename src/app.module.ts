import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { BoardModule } from './contexts/board/board.module';
import { BudgetModule } from './contexts/budget/budget.module';
import { GuestModule } from './contexts/guest/guest.module';
import { SeatingModule } from './contexts/seating/seating.module';
import { UserModule } from './contexts/user/user.module';
import { WeddingModule } from './contexts/wedding/wedding.module';
import { DatabaseModule } from './database/database.module';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    SharedModule,
    UserModule,
    WeddingModule,
    BoardModule,
    GuestModule,
    SeatingModule,
    BudgetModule,
  ],
})
export class AppModule {}
