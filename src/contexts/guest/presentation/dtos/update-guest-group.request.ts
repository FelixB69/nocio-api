import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsUUID, ValidateNested } from 'class-validator';
import { IsUndefinable } from '@/shared/presentation/decorators/is-undefinable';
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
