import { ApiProperty } from '@nestjs/swagger';
import type { TableReadModel } from '../../domain/repositories/seating-tables-read.repository';

export class TableResponse implements TableReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Lilas' })
  readonly name!: string;

  @ApiProperty({ type: 'integer', example: 8 })
  readonly seatCount!: number;

  @ApiProperty({ type: Boolean, description: 'The couple takes two of the seats' })
  readonly isCoupleTable!: boolean;

  @ApiProperty({ type: String, format: 'uuid', isArray: true })
  readonly guestIds!: string[];
}
