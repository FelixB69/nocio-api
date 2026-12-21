import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class JoinWeddingRequest {
  @ApiProperty({ type: String, format: 'uuid' })
  @IsUUID()
  readonly invitationCode!: string;
}
