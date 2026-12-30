import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';
import { CreateBudgetItemRequest } from './create-budget-item.request';

export class UpdateBudgetItemRequest extends PartialType(CreateBudgetItemRequest, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    nullable: true,
    description: 'A quote of this item. Without one, the estimate counts.',
  })
  @IsOptional()
  @IsUUID()
  readonly selectedQuoteId?: string | null;
}
