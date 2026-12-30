import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString } from 'class-validator';
import { AMOUNT_MAX_IN_CENTS } from '@/shared/domain/amount-in-cents';
import { VENDOR_NAME_MAX_LENGTH } from '../../domain/constants/budget.constants';

export class AddQuoteRequest {
  @ApiProperty({
    type: String,
    minLength: 1,
    maxLength: VENDOR_NAME_MAX_LENGTH,
    example: 'Maison Perrin',
  })
  @IsString()
  readonly vendorName!: string;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: AMOUNT_MAX_IN_CENTS,
    example: 50_000,
    description: 'Taxes included. One of the two prices must be above 0.',
  })
  @IsNumber()
  readonly fixedPriceInCents!: number;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    maximum: AMOUNT_MAX_IN_CENTS,
    example: 8_500,
    description: 'Taxes included, added to the fixed price for each person, couple included',
  })
  @IsNumber()
  readonly pricePerPersonInCents!: number;
}
