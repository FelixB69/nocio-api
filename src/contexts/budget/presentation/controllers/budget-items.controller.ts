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
import { AddQuoteCommand } from '../../application/commands/add-quote/add-quote.command';
import { CreateBudgetItemCommand } from '../../application/commands/create-budget-item/create-budget-item.command';
import { DeleteBudgetItemCommand } from '../../application/commands/delete-budget-item/delete-budget-item.command';
import { RemoveQuoteCommand } from '../../application/commands/remove-quote/remove-quote.command';
import { UpdateBudgetItemCommand } from '../../application/commands/update-budget-item/update-budget-item.command';
import { UpdateQuoteCommand } from '../../application/commands/update-quote/update-quote.command';
import { ListBudgetItemsQuery } from '../../application/queries/list-budget-items/list-budget-items.query';
import { AddQuoteRequest } from '../dtos/add-quote.request';
import { BudgetItemResponse } from '../dtos/budget-item.response';
import { CreateBudgetItemRequest } from '../dtos/create-budget-item.request';
import { UpdateBudgetItemRequest } from '../dtos/update-budget-item.request';
import { UpdateQuoteRequest } from '../dtos/update-quote.request';

@ApiTags('budget')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('budget-items')
export class BudgetItemsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List the budget items with their quotes, oldest first',
    operationId: 'listBudgetItems',
  })
  @ApiOkResponse({ type: BudgetItemResponse, isArray: true })
  list(@CurrentWeddingId() weddingId: string): Promise<BudgetItemResponse[]> {
    return this.queryBus.execute(new ListBudgetItemsQuery(weddingId));
  }

  @Post()
  @ApiOperation({ summary: 'Create a budget item', operationId: 'createBudgetItem' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  async create(
    @CurrentWeddingId() weddingId: string,
    @Body() { name, estimateInCents = null }: CreateBudgetItemRequest,
  ): Promise<CreatedResponse> {
    const settings = { name, estimateInCents };
    const id = await this.commandBus.execute(new CreateBudgetItemCommand(weddingId, settings));
    return { id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Change the name, the estimate or the selected quote of a budget item',
    operationId: 'updateBudgetItem',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  update(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() changes: UpdateBudgetItemRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateBudgetItemCommand(weddingId, id, changes));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a budget item and its quotes',
    operationId: 'deleteBudgetItem',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  delete(@CurrentWeddingId() weddingId: string, @Param('id') id: string): Promise<void> {
    return this.commandBus.execute(new DeleteBudgetItemCommand(weddingId, id));
  }

  @Post(':id/quotes')
  @ApiOperation({ summary: 'Add a quote to a budget item', operationId: 'addQuote' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  async addQuote(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() quote: AddQuoteRequest,
  ): Promise<CreatedResponse> {
    const quoteId = await this.commandBus.execute(new AddQuoteCommand(weddingId, id, quote));
    return { id: quoteId };
  }

  @Patch(':id/quotes/:quoteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Change the vendor or the prices of a quote',
    operationId: 'updateQuote',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'quoteId', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  updateQuote(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Param('quoteId') quoteId: string,
    @Body() changes: UpdateQuoteRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateQuoteCommand(weddingId, id, quoteId, changes));
  }

  @Delete(':id/quotes/:quoteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a quote, the estimate counts again if it was selected',
    operationId: 'removeQuote',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiParam({ name: 'quoteId', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  removeQuote(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Param('quoteId') quoteId: string,
  ): Promise<void> {
    return this.commandBus.execute(new RemoveQuoteCommand(weddingId, id, quoteId));
  }
}
