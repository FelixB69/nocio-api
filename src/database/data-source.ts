import 'reflect-metadata';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { loadConfig } from '@/config/app-config';
import { SnakeNamingStrategy } from './snake-naming.strategy';

/** The only DataSource: the Nest app, the TypeORM CLI and the seed all use it. */
const AppDataSource = new DataSource({
  type: 'postgres',
  url: loadConfig().databaseUrl,
  entities: [],
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  namingStrategy: new SnakeNamingStrategy(),
  synchronize: false,
});

export default AppDataSource;
