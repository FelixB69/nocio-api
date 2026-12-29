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
  ApiConflictResponse,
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
import { CreateTableCommand } from '../../application/commands/create-table/create-table.command';
import { DeleteTableCommand } from '../../application/commands/delete-table/delete-table.command';
import { RemoveGuestFromTableCommand } from '../../application/commands/remove-guest-from-table/remove-guest-from-table.command';
import { SeatGuestsCommand } from '../../application/commands/seat-guests/seat-guests.command';
import { UpdateTableCommand } from '../../application/commands/update-table/update-table.command';
import { ListTablesQuery } from '../../application/queries/list-tables/list-tables.query';
import { CreateTableRequest } from '../dtos/create-table.request';
import { SeatGuestsRequest } from '../dtos/seat-guests.request';
import { TableResponse } from '../dtos/table.response';
import { UpdateTableRequest } from '../dtos/update-table.request';

@ApiTags('tables')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('tables')
export class TablesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List the tables, the one of the couple first',
    operationId: 'listTables',
  })
  @ApiOkResponse({ type: TableResponse, isArray: true })
  list(@CurrentWeddingId() weddingId: string): Promise<TableResponse[]> {
    return this.queryBus.execute(new ListTablesQuery(weddingId));
  }

  @Post()
  @ApiOperation({ summary: 'Create a table', operationId: 'createTable' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiConflictResponse({ type: ErrorResponse, description: 'The couple already has a table' })
  async create(
    @CurrentWeddingId() weddingId: string,
    @Body() { name, seatCount, isCoupleTable = false }: CreateTableRequest,
  ): Promise<CreatedResponse> {
    const settings = { name, seatCount, isCoupleTable };
    const id = await this.commandBus.execute(new CreateTableCommand(weddingId, settings));
    return { id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Change the name, the seats or the couple of a table',
    operationId: 'updateTable',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  @ApiConflictResponse({ type: ErrorResponse })
  update(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() changes: UpdateTableRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateTableCommand(weddingId, id, changes));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a table, its guests have no seat anymore',
    operationId: 'deleteTable',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  delete(@CurrentWeddingId() weddingId: string, @Param('id') id: string): Promise<void> {
    return this.commandBus.execute(new DeleteTableCommand(weddingId, id));
  }

  @Post(':id/guests')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Seat guests at a table, they leave their previous one',
    operationId: 'seatGuests',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  @ApiConflictResponse({ type: ErrorResponse })
  seatGuests(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() { guestIds }: SeatGuestsRequest,
  ): Promise<void> {
    return this.commandBus.execute(new SeatGuestsCommand(weddingId, id, guestIds));
  }

  @Delete(':id/guests/:guestId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Free the seat of a guest', operationId: 'removeGuestFromTable' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'guestId', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  removeGuest(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Param('guestId') guestId: string,
  ): Promise<void> {
    return this.commandBus.execute(new RemoveGuestFromTableCommand(weddingId, id, guestId));
  }
}
