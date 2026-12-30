import { ApiProperty } from '@nestjs/swagger';
import type {
  BudgetItemReadModel,
  QuoteReadModel,
} from '../../domain/repositories/budget-items-read.repository';

export class QuoteResponse implements QuoteReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Maison Perrin' })
  readonly vendorName!: string;

  @ApiProperty({ type: 'integer', example: 50_000 })
  readonly fixedPriceInCents!: number;

  @ApiProperty({ type: 'integer', example: 8_500 })
  readonly pricePerPersonInCents!: number;
}

export class BudgetItemResponse implements BudgetItemReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Traiteur' })
  readonly name!: string;

  @ApiProperty({ type: 'integer', nullable: true, example: 800_000 })
  readonly estimateInCents!: number | null;

  @ApiProperty({ type: QuoteResponse, isArray: true, description: 'Oldest first' })
  readonly quotes!: QuoteResponse[];

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  readonly selectedQuoteId!: string | null;
}
