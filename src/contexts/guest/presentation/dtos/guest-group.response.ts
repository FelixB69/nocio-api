import { ApiProperty } from '@nestjs/swagger';
import type {
  GuestGroupReadModel,
  GuestReadModel,
} from '../../domain/repositories/guest-groups-read.repository';
import { GuestStatus } from '../../domain/types/guest-status';

export class GuestResponse implements GuestReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Mamie Jo' })
  readonly name!: string;

  @ApiProperty({ enum: GuestStatus, enumName: 'GuestStatus' })
  readonly status!: GuestStatus;
}

export class GuestGroupResponse implements GuestGroupReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Famille Martin' })
  readonly name!: string;

  @ApiProperty({ type: GuestResponse, isArray: true, description: 'Never empty' })
  readonly guests!: GuestResponse[];
}
