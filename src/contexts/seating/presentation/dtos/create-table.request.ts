import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsString } from 'class-validator';
import { IsUndefinable } from '@/shared/presentation/decorators/is-undefinable';
import {
  TABLE_MAX_SEATS,
  TABLE_MIN_SEATS,
  TABLE_NAME_MAX_LENGTH,
} from '../../domain/constants/seating.constants';

export class CreateTableRequest {
  @ApiProperty({ type: String, minLength: 1, maxLength: TABLE_NAME_MAX_LENGTH, example: 'Lilas' })
  @IsString()
  readonly name!: string;

  @ApiProperty({ type: 'integer', minimum: TABLE_MIN_SEATS, maximum: TABLE_MAX_SEATS, example: 8 })
  @IsNumber()
  readonly seatCount!: number;

  @ApiPropertyOptional({
    type: Boolean,
    description:
      'Only one table per wedding. The couple takes two of the seats. A new table is not the couple table unless stated.',
  })
  @IsUndefinable()
  @IsBoolean()
  readonly isCoupleTable?: boolean;
}
