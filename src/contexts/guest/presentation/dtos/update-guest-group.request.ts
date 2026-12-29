import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsString, IsUUID, ValidateNested } from 'class-validator';
import { IsUndefinable } from '@/shared/presentation/decorators/is-undefinable';
import { GUEST_GROUP_NAME_MAX_LENGTH } from '../../domain/constants/guest.constants';
import { NewGuestRequest } from './create-guest-group.request';

export class ChangedGuestRequest extends NewGuestRequest {
  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    description: 'The guest to rename. Without an id, the guest is added.',
  })
  @IsUndefinable()
  @IsUUID()
  readonly id?: string;
}

export class UpdateGuestGroupRequest {
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: GUEST_GROUP_NAME_MAX_LENGTH })
  @IsUndefinable()
  @IsString()
  readonly name?: string;

  @ApiPropertyOptional({
    type: ChangedGuestRequest,
    isArray: true,
    description: 'Guests to rename or add. The others are kept as they are.',
  })
  @IsUndefinable()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChangedGuestRequest)
  readonly guests?: ChangedGuestRequest[];

  @ApiPropertyOptional({ type: String, format: 'uuid', isArray: true })
  @IsUndefinable()
  @IsArray()
  @IsUUID(undefined, { each: true })
  readonly removedGuestIds?: string[];
}
