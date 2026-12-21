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
import { CreateCategoryCommand } from '../../application/commands/create-category/create-category.command';
import { DeleteCategoryCommand } from '../../application/commands/delete-category/delete-category.command';
import { UpdateCategoryCommand } from '../../application/commands/update-category/update-category.command';
import { ListCategoriesQuery } from '../../application/queries/list-categories/list-categories.query';
import { CategoryResponse } from '../dtos/category.response';
import { CreateCategoryRequest } from '../dtos/create-category.request';
import { UpdateCategoryRequest } from '../dtos/update-category.request';

@ApiTags('categories')
@ApiUnauthorizedResponse({ type: ErrorResponse })
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List the categories by name', operationId: 'listCategories' })
  @ApiOkResponse({ type: CategoryResponse, isArray: true })
  list(@CurrentWeddingId() weddingId: string): Promise<CategoryResponse[]> {
    return this.queryBus.execute(new ListCategoriesQuery(weddingId));
  }

  @Post()
  @ApiOperation({ summary: 'Create a category', operationId: 'createCategory' })
  @ApiCreatedResponse({ type: CreatedResponse })
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiConflictResponse({ type: ErrorResponse, description: 'The name is already used' })
  async create(
    @CurrentWeddingId() weddingId: string,
    @Body() { name, color }: CreateCategoryRequest,
  ): Promise<CreatedResponse> {
    const id = await this.commandBus.execute(new CreateCategoryCommand(weddingId, name, color));
    return { id };
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Rename or recolor a category', operationId: 'updateCategory' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  @ApiConflictResponse({ type: ErrorResponse, description: 'The name is already used' })
  update(
    @CurrentWeddingId() weddingId: string,
    @Param('id') id: string,
    @Body() changes: UpdateCategoryRequest,
  ): Promise<void> {
    return this.commandBus.execute(new UpdateCategoryCommand(weddingId, id, changes));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a category; its tickets are kept without a category',
    operationId: 'deleteCategory',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse()
  @ApiBadRequestResponse({ type: ErrorResponse })
  @ApiNotFoundResponse({ type: ErrorResponse })
  delete(@CurrentWeddingId() weddingId: string, @Param('id') id: string): Promise<void> {
    return this.commandBus.execute(new DeleteCategoryCommand(weddingId, id));
  }
}
