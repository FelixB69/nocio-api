import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { IsUndefinable } from '@/shared/presentation/decorators/is-undefinable';
import { TICKET_TITLE_MAX_LENGTH } from '../../domain/constants/ticket.constants';

export class UpdateTicketRequest {
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: TICKET_TITLE_MAX_LENGTH })
  @IsUndefinable()
  @IsString()
  readonly title?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  readonly description?: string | null;

  @ApiPropertyOptional({ type: String, format: 'date', nullable: true, example: '2027-01-14' })
  @IsOptional()
  @IsString()
  readonly dueDate?: string | null;

  @ApiPropertyOptional({ type: String, format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  readonly categoryId?: string | null;
}
