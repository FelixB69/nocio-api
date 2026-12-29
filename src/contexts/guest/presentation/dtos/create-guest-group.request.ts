import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsString, ValidateNested } from 'class-validator';
import {
  GUEST_GROUP_MAX_SIZE,
  GUEST_GROUP_NAME_MAX_LENGTH,
  GUEST_NAME_MAX_LENGTH,
} from '../../domain/constants/guest.constants';

export class NewGuestRequest {
  @ApiProperty({ type: String, minLength: 1, maxLength: GUEST_NAME_MAX_LENGTH })
  @IsString()
  readonly name!: string;
}

export class CreateGuestGroupRequest {
  @ApiProperty({
    type: String,
    minLength: 1,
    maxLength: GUEST_GROUP_NAME_MAX_LENGTH,
    example: 'Famille Martin',
  })
  @IsString()
  readonly name!: string;

  @ApiProperty({
    type: NewGuestRequest,
    isArray: true,
    minItems: 1,
    maxItems: GUEST_GROUP_MAX_SIZE,
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NewGuestRequest)
  readonly guests!: NewGuestRequest[];
}
