import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, Min } from 'class-validator';
import { TicketStatus } from '../../domain/types/ticket-status';

export class MoveTicketRequest {
  @ApiProperty({ enum: TicketStatus, enumName: 'TicketStatus' })
  @IsEnum(TicketStatus)
  readonly status!: TicketStatus;

  @ApiProperty({
    type: 'integer',
    minimum: 0,
    description:
      'Index in the target column once the ticket has left its place. Beyond the end, the ticket goes to the bottom.',
  })
  @IsInt()
  @Min(0)
  readonly position!: number;
}
