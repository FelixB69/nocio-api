import { ApiProperty } from '@nestjs/swagger';

export class UserResponse {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Alice' })
  readonly name!: string;

  @ApiProperty({ type: String, format: 'email' })
  readonly email!: string;

  @ApiProperty({ type: Boolean })
  readonly emailVerified!: boolean;

  @ApiProperty({ type: String, nullable: true })
  readonly image!: string | null;

  @ApiProperty({ type: String, format: 'uuid', nullable: true })
  readonly weddingId!: string | null;
}
