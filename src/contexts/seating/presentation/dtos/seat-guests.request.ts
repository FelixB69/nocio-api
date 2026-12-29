import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export class SeatGuestsRequest {
  @ApiProperty({ type: String, format: 'uuid', isArray: true, minItems: 1 })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID(undefined, { each: true })
  readonly guestIds!: string[];
}
