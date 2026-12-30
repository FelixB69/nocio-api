import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { AMOUNT_MAX_IN_CENTS } from '@/shared/domain/amount-in-cents';
import { BUDGET_ITEM_NAME_MAX_LENGTH } from '../../domain/constants/budget.constants';

export class CreateBudgetItemRequest {
  @ApiProperty({
    type: String,
    minLength: 1,
    maxLength: BUDGET_ITEM_NAME_MAX_LENGTH,
    example: 'Traiteur',
  })
  @IsString()
  readonly name!: string;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 0,
    maximum: AMOUNT_MAX_IN_CENTS,
    nullable: true,
    example: 800_000,
    description: 'Taxes included. Counts as long as no quote is selected.',
  })
  @IsOptional()
  @IsNumber()
  readonly estimateInCents?: number | null;
}
