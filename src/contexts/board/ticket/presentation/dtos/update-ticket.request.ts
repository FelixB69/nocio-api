import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';
import { IsUndefinable } from '@/shared/presentation/decorators/is-undefinable';
import { TICKET_TITLE_MAX_LENGTH } from '../../domain/constants/ticket.constants';

/** An omitted field stays as it is; null clears it. */
export class UpdateTicketRequest {
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: TICKET_TITLE_MAX_LENGTH })
  @IsUndefinable()
  @IsString()
  readonly title?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  readonly description?: string | null;

  @ApiPropertyOptional({ type: String, format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  readonly categoryId?: string | null;
}
