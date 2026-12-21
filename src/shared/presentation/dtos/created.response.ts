import { ApiProperty } from '@nestjs/swagger';

export class CreatedResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;
}
