import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadConfig } from '@/config/app-config';
import { CategoryEntity } from '@/contexts/board/category/infrastructure/entities/category.entity';
import { TicketEntity } from '@/contexts/board/ticket/infrastructure/entities/ticket.entity';
import { BudgetItemEntity } from '@/contexts/budget/infrastructure/entities/budget-item.entity';
import { QuoteEntity } from '@/contexts/budget/infrastructure/entities/quote.entity';
import { AccountEntity } from '@/contexts/user/infrastructure/entities/account.entity';
import { SessionEntity } from '@/contexts/user/infrastructure/entities/session.entity';
import { UserEntity } from '@/contexts/user/infrastructure/entities/user.entity';
import { VerificationEntity } from '@/contexts/user/infrastructure/entities/verification.entity';
import { GuestEntity } from '@/contexts/guest/infrastructure/entities/guest.entity';
import { GuestGroupEntity } from '@/contexts/guest/infrastructure/entities/guest-group.entity';
import { SeatEntity } from '@/contexts/seating/infrastructure/entities/seat.entity';
import { SeatingTableEntity } from '@/contexts/seating/infrastructure/entities/seating-table.entity';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';
import { SnakeNamingStrategy } from './snake-naming.strategy';

const AppDataSource = new DataSource({
  type: 'postgres',
  url: loadConfig().databaseUrl,
  entities: [
    CategoryEntity,
    TicketEntity,
    UserEntity,
    SessionEntity,
    AccountEntity,
    VerificationEntity,
    WeddingEntity,
    GuestGroupEntity,
    GuestEntity,
    SeatingTableEntity,
    SeatEntity,
    BudgetItemEntity,
    QuoteEntity,
  ],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
});

export default AppDataSource;
