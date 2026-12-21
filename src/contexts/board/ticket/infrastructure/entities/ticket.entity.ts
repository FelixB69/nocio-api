import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  Unique,
} from 'typeorm';
import { CategoryEntity } from '@/contexts/board/category/infrastructure/entities/category.entity';
import { TICKET_TITLE_MAX_LENGTH } from '../../domain/constants/ticket.constants';
import { TicketStatus } from '../../domain/types/ticket-status';

@Entity('tickets')
@Check('ck_tickets_status', `"status" IN ('TODO', 'IN_PROGRESS', 'DONE')`)
@Check('ck_tickets_position', `"position" >= 0`)
// Deferred: positions may overlap while a move renumbers a column, not once it is committed.
@Unique('uq_tickets_wedding_id_status_position', ['weddingId', 'status', 'position'], {
  deferrable: 'INITIALLY DEFERRED',
})
export class TicketEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_tickets' })
  id!: string;

  @Column({ type: 'uuid' })
  weddingId!: string;

  @Column({ type: 'varchar', length: TICKET_TITLE_MAX_LENGTH })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 20 })
  status!: TicketStatus;

  @Column({ type: 'integer' })
  position!: number;

  @Index('ix_tickets_category_id')
  @Column({ type: 'uuid', nullable: true })
  categoryId!: string | null;

  /** Declares the foreign key and serves the board query; never loaded on the write side. */
  @ManyToOne(() => CategoryEntity, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'category_id', foreignKeyConstraintName: 'fk_tickets_category_id' })
  category?: CategoryEntity | null;

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz' })
  updatedAt!: Date;
}
