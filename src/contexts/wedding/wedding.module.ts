import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@/contexts/user/infrastructure/entities/user.entity';
import { CreateWeddingHandler } from './application/commands/create-wedding/create-wedding.handler';
import { JoinWeddingHandler } from './application/commands/join-wedding/join-wedding.handler';
import { UpdateWeddingHandler } from './application/commands/update-wedding/update-wedding.handler';
import { GetWeddingHandler } from './application/queries/get-wedding/get-wedding.handler';
import { WEDDINGS_REPOSITORY } from './domain/repositories/weddings.repository';
import { WeddingEntity } from './infrastructure/entities/wedding.entity';
import { WeddingsTypeormRepository } from './infrastructure/repositories/weddings-typeorm.repository';
import { WeddingController } from './presentation/controllers/wedding.controller';

@Module({
  imports: [TypeOrmModule.forFeature([WeddingEntity, UserEntity])],
  controllers: [WeddingController],
  providers: [
    { provide: WEDDINGS_REPOSITORY, useClass: WeddingsTypeormRepository },
    CreateWeddingHandler,
    JoinWeddingHandler,
    UpdateWeddingHandler,
    GetWeddingHandler,
  ],
})
export class WeddingModule {}
