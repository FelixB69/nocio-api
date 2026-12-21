import { Controller, Get, Inject } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AppConfig } from '@/config/app-config';
import { APP_CONFIG } from '@/config/config.module';
import { GetBoardQuery } from '../../application/queries/get-board/get-board.query';
import { BoardResponse } from '../dtos/board.response';

@ApiTags('board')
@Controller('board')
export class BoardController {
  constructor(
    private readonly queryBus: QueryBus,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get the three columns and their tickets', operationId: 'getBoard' })
  @ApiOkResponse({ type: BoardResponse })
  get(): Promise<BoardResponse> {
    return this.queryBus.execute(new GetBoardQuery(this.config.weddingId));
  }
}
