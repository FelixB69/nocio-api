import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { CreatedResponse } from '@/shared/presentation/dtos/created.response';
import { ErrorResponse } from '@/shared/presentation/dtos/error.response';
import { CreateWeddingCommand } from '../../application/commands/create-wedding/create-wedding.command';
import { JoinWeddingCommand } from '../../application/commands/join-wedding/join-wedding.command';
import { UpdateWeddingCommand } from '../../application/commands/update-wedding/update-wedding.command';
import { GetWeddingQuery } from '../../application/queries/get-wedding/get-wedding.query';
import { CurrentWeddingId } from '../decorators/current-wedding-id';
import { JoinWeddingRequest } from '../dtos/join-wedding.request';
import { UpdateWeddingRequest } from '../dtos/update-wedding.request';
import { WeddingResponse } from '../dtos/wedding.response';

@ApiTags('wedding')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('wedding')
export class WeddingController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get the wedding of the signed-in user', operationId: 'getWedding' })
  @ApiOkResponse({ type: WeddingResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'The user has no wedding yet' })
  async get(@CurrentWeddingId() weddingId: string): Promise<WeddingResponse> {
    const { id, invitationCode, date, maxBudgetInCents, memberNames } = await this.queryBus.execute(
      new GetWeddingQuery(weddingId),
    );
    return { id, invitationCode, date, maxBudgetInCents, memberNames };
  }

  @Post()
  @ApiOperation({ summary: 'Create a wedding and join it', operationId: 'createWedding' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiConflictResponse({ type: ErrorResponse, description: 'The user already has a wedding' })
  async create(@Session() { user }: UserSession): Promise<CreatedResponse> {
    const id = await this.commandBus.execute(new CreateWeddingCommand(user.id));
    return { id };
  }

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Change the date or the maximum budget', operationId: 'updateWedding' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'The user has no wedding yet' })
  update(
    @CurrentWeddingId() weddingId: string,
    @Body() changes: UpdateWeddingRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateWeddingCommand(weddingId, changes));
  }

  @Post('join')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Join the wedding of the partner', operationId: 'joinWedding' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'The invitation does not exist' })
  @ApiConflictResponse({ type: ErrorResponse, description: 'The user already has a wedding' })
  join(
    @Session() { user }: UserSession,
    @Body() { invitationCode }: JoinWeddingRequest,
  ): Promise<void> {
    return this.commandBus.execute(new JoinWeddingCommand(user.id, invitationCode));
  }
}
