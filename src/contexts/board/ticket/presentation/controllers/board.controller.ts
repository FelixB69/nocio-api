import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { CurrentWeddingId } from '@/contexts/wedding/presentation/decorators/current-wedding-id';
import { ErrorResponse } from '@/shared/presentation/dtos/error.response';
import { GetBoardQuery } from '../../application/queries/get-board/get-board.query';
import { BoardResponse } from '../dtos/board.response';

@ApiTags('board')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('board')
export class BoardController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  @ApiOperation({ summary: 'Get the three columns and their tickets', operationId: 'getBoard' })
  @ApiOkResponse({ type: BoardResponse })
  get(@CurrentWeddingId() weddingId: string): Promise<BoardResponse> {
    return this.queryBus.execute(new GetBoardQuery(weddingId));
  }
}
