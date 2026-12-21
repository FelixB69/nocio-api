import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { BoardModule } from './contexts/board/board.module';
import { DatabaseModule } from './database/database.module';
import { SharedModule } from './shared/shared.module';

@Module({ imports: [ConfigModule, DatabaseModule, SharedModule, BoardModule] })
export class AppModule {}
