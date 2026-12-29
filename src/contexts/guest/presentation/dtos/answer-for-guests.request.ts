import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsEnum, IsUUID, ValidateNested } from 'class-validator';
import { GuestStatus } from '../../domain/types/guest-status';

export class GuestAnswerRequest {
  @ApiProperty({ type: String, format: 'uuid' })
  @IsUUID()
  readonly guestId!: string;

  @ApiProperty({ enum: GuestStatus, enumName: 'GuestStatus' })
  @IsEnum(GuestStatus)
  readonly status!: GuestStatus;
}

export class AnswerForGuestsRequest {
  @ApiProperty({ type: GuestAnswerRequest, isArray: true, minItems: 1 })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => GuestAnswerRequest)
  readonly answers!: GuestAnswerRequest[];
}
