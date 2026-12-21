import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { BoardModule } from './contexts/board/board.module';
import { UserModule } from './contexts/user/user.module';
import { WeddingModule } from './contexts/wedding/wedding.module';
import { DatabaseModule } from './database/database.module';
import { SharedModule } from './shared/shared.module';

@Module({
  imports: [ConfigModule, DatabaseModule, SharedModule, UserModule, WeddingModule, BoardModule],
})
export class AppModule {}
