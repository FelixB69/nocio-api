import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentWeddingId } from '@/contexts/wedding/presentation/decorators/current-wedding-id';
import { CreatedResponse } from '@/shared/presentation/dtos/created.response';
import { ErrorResponse } from '@/shared/presentation/dtos/error.response';
import { AnswerForGuestsCommand } from '../../application/commands/answer-for-guests/answer-for-guests.command';
import { CreateGuestGroupCommand } from '../../application/commands/create-guest-group/create-guest-group.command';
import { DeleteGuestGroupCommand } from '../../application/commands/delete-guest-group/delete-guest-group.command';
import { UpdateGuestGroupCommand } from '../../application/commands/update-guest-group/update-guest-group.command';
import { ListGuestGroupsQuery } from '../../application/queries/list-guest-groups/list-guest-groups.query';
import { AnswerForGuestsRequest } from '../dtos/answer-for-guests.request';
import { CreateGuestGroupRequest } from '../dtos/create-guest-group.request';
import { GuestGroupResponse } from '../dtos/guest-group.response';
import { UpdateGuestGroupRequest } from '../dtos/update-guest-group.request';

@ApiTags('guests')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('guest-groups')
export class GuestGroupsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List the guest groups by the name of their first guest',
    operationId: 'listGuestGroups',
  })
  @ApiOkResponse({ type: GuestGroupResponse, isArray: true })
  list(@CurrentWeddingId() weddingId: string): Promise<GuestGroupResponse[]> {
    return this.queryBus.execute(new ListGuestGroupsQuery(weddingId));
  }

  @Post()
  @ApiOperation({
    summary: 'Create a group of guests invited together',
    operationId: 'createGuestGroup',
  })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  async create(
    @CurrentWeddingId() weddingId: string,
    @Body() { guests }: CreateGuestGroupRequest,
  ): Promise<CreatedResponse> {
    const id = await this.commandBus.execute(new CreateGuestGroupCommand(weddingId, guests));
    return { id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Rename, add or remove guests of a group',
    operationId: 'updateGuestGroup',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  update(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() changes: UpdateGuestGroupRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateGuestGroupCommand(weddingId, id, changes));
  }

  @Patch(':id/answers')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Record the answers of one or several guests of a group',
    operationId: 'answerForGuests',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  answer(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() { answers }: AnswerForGuestsRequest,
  ): Promise<void> {
    return this.commandBus.execute(new AnswerForGuestsCommand(weddingId, id, answers));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a group and its guests', operationId: 'deleteGuestGroup' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  delete(@CurrentWeddingId() weddingId: string, @Param('id') id: string): Promise<void> {
    return this.commandBus.execute(new DeleteGuestGroupCommand(weddingId, id));
  }
}
