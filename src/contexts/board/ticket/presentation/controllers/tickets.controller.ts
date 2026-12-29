import { Body, Controller, Delete, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { CurrentWeddingId } from '@/contexts/wedding/presentation/decorators/current-wedding-id';
import { CreatedResponse } from '@/shared/presentation/dtos/created.response';
import { ErrorResponse } from '@/shared/presentation/dtos/error.response';
import { CreateTicketCommand } from '../../application/commands/create-ticket/create-ticket.command';
import { DeleteTicketCommand } from '../../application/commands/delete-ticket/delete-ticket.command';
import { MoveTicketCommand } from '../../application/commands/move-ticket/move-ticket.command';
import { UpdateTicketCommand } from '../../application/commands/update-ticket/update-ticket.command';
import { CreateTicketRequest } from '../dtos/create-ticket.request';
import { MoveTicketRequest } from '../dtos/move-ticket.request';
import { UpdateTicketRequest } from '../dtos/update-ticket.request';

@ApiTags('tickets')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('tickets')
export class TicketsController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @ApiOperation({ summary: 'Create a ticket at the bottom of TODO', operationId: 'createTicket' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'The category does not exist' })
  async create(
    @CurrentWeddingId() weddingId: string,
    @Body() body: CreateTicketRequest,
  ): Promise<CreatedResponse> {
    const { title, description = null, categoryId = null, dueDate = null } = body;
    const id = await this.commandBus.execute(
      new CreateTicketCommand(weddingId, title, description, categoryId, dueDate),
    );
    return { id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Change the title, the description, the due date or the category',
    operationId: 'updateTicket',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  update(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() changes: UpdateTicketRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateTicketCommand(weddingId, id, changes));
  }

  @Patch(':id/move')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Move a ticket', operationId: 'moveTicket' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  move(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() { status, position }: MoveTicketRequest,
  ): Promise<void> {
    return this.commandBus.execute(new MoveTicketCommand(weddingId, id, status, position));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a ticket', operationId: 'deleteTicket' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  delete(@CurrentWeddingId() weddingId: string, @Param('id') id: string): Promise<void> {
    return this.commandBus.execute(new DeleteTicketCommand(weddingId, id));
  }
}
