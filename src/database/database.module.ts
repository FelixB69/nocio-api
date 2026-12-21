import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  addTransactionalDataSource,
  getDataSourceByName,
  initializeTransactionalContext,
  StorageDriver,
} from 'typeorm-transactional';
import AppDataSource from './data-source';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => AppDataSource.options,
      dataSourceFactory: async () => {
        // Nest calls this again when a connection attempt fails; registering twice throws.
        if (getDataSourceByName('default') === undefined) {
          initializeTransactionalContext({ storageDriver: StorageDriver.ASYNC_LOCAL_STORAGE });
          addTransactionalDataSource(AppDataSource);
        }
        return AppDataSource;
      },
    }),
  ],
})
export class DatabaseModule {}
