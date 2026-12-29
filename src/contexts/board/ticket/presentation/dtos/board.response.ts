import { ApiProperty } from '@nestjs/swagger';
import { CategoryResponse } from '@/contexts/board/category/presentation/dtos/category.response';
import type {
  BoardColumnReadModel,
  BoardReadModel,
  BoardTicketReadModel,
} from '../../domain/repositories/board-read.repository';
import { TicketStatus } from '../../domain/types/ticket-status';

export class TicketResponse implements BoardTicketReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Réserver la salle' })
  readonly title!: string;

  @ApiProperty({ type: String, nullable: true })
  readonly description!: string | null;

  @ApiProperty({ type: String, format: 'date', nullable: true, example: '2027-01-14' })
  readonly dueDate!: string | null;

  @ApiProperty({ enum: TicketStatus, enumName: 'TicketStatus' })
  readonly status!: TicketStatus;

  @ApiProperty({ type: 'integer', minimum: 0, description: 'Index in the column' })
  readonly position!: number;

  @ApiProperty({ type: CategoryResponse, nullable: true })
  readonly category!: CategoryResponse | null;

  @ApiProperty({ type: String, format: 'date-time' })
  readonly createdAt!: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  readonly updatedAt!: Date;
}

export class BoardColumnResponse implements BoardColumnReadModel {
  @ApiProperty({ enum: TicketStatus, enumName: 'TicketStatus' })
  readonly status!: TicketStatus;

  @ApiProperty({ type: TicketResponse, isArray: true, description: 'Sorted by position' })
  readonly tickets!: TicketResponse[];
}

export class BoardResponse implements BoardReadModel {
  @ApiProperty({
    type: BoardColumnResponse,
    isArray: true,
    description: 'Always TODO, IN_PROGRESS and DONE, in this order',
  })
  readonly columns!: BoardColumnResponse[];
}
