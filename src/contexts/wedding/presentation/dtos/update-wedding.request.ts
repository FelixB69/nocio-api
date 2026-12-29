import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateWeddingRequest {
  @ApiPropertyOptional({ type: String, format: 'date', nullable: true, example: '2027-06-19' })
  @IsOptional()
  @IsString()
  readonly date?: string | null;
}
