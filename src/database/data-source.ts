import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadConfig } from '@/config/app-config';
import { CategoryEntity } from '@/contexts/board/category/infrastructure/entities/category.entity';
import { TicketEntity } from '@/contexts/board/ticket/infrastructure/entities/ticket.entity';
import { SnakeNamingStrategy } from './snake-naming.strategy';

const AppDataSource = new DataSource({
  type: 'postgres',
  url: loadConfig().databaseUrl,
  entities: [CategoryEntity, TicketEntity],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
});

export default AppDataSource;
