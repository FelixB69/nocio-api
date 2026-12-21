import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ErrorResponse {
  @ApiProperty({ type: String, example: 'TICKET.NOT_FOUND' })
  readonly code!: string;

  @ApiProperty({ type: String, example: "Ce ticket n'existe pas." })
  readonly message!: string;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  readonly details?: Readonly<Record<string, unknown>>;
}
