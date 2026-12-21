import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import type { AppConfig } from '@/config/app-config';
import { APP_CONFIG } from '@/config/config.module';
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
@Controller('tickets')
export class TicketsController {
  constructor(
    private readonly commandBus: CommandBus,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a ticket at the bottom of TODO', operationId: 'createTicket' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse, description: 'The category does not exist' })
  async create(@Body() body: CreateTicketRequest): Promise<CreatedResponse> {
    const { title, description = null, categoryId = null } = body;
    const id = await this.commandBus.execute(
      new CreateTicketCommand(this.config.weddingId, title, description, categoryId),
    );
    return { id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Change the title, the description or the category',
    operationId: 'updateTicket',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  update(@Param('id') id: string, @Body() changes: UpdateTicketRequest): Promise<void> {
    return this.commandBus.execute(new UpdateTicketCommand(this.config.weddingId, id, changes));
  }

  @Patch(':id/move')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Move a ticket', operationId: 'moveTicket' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  move(@Param('id') id: string, @Body() { status, position }: MoveTicketRequest): Promise<void> {
    return this.commandBus.execute(
      new MoveTicketCommand(this.config.weddingId, id, status, position),
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a ticket', operationId: 'deleteTicket' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  delete(@Param('id') id: string): Promise<void> {
    return this.commandBus.execute(new DeleteTicketCommand(this.config.weddingId, id));
  }
}
