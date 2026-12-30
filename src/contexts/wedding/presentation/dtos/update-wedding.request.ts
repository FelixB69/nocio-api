import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';
import { AMOUNT_MAX_IN_CENTS } from '@/shared/domain/amount-in-cents';

export class UpdateWeddingRequest {
  @ApiPropertyOptional({ type: String, format: 'date', nullable: true, example: '2027-06-19' })
  @IsOptional()
  @IsString()
  readonly date?: string | null;

  @ApiPropertyOptional({
    type: 'integer',
    minimum: 0,
    maximum: AMOUNT_MAX_IN_CENTS,
    nullable: true,
    example: 2_000_000,
  })
  @IsOptional()
  @IsNumber()
  readonly maxBudgetInCents?: number | null;
}
