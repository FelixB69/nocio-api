import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
} from 'typeorm';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';
import {
  TABLE_MAX_SEATS,
  TABLE_MIN_SEATS,
  TABLE_NAME_MAX_LENGTH,
} from '../../domain/constants/seating.constants';
import { SeatEntity } from './seat.entity';

@Entity('seating_tables')
@Check(
  'ck_seating_tables_seat_count',
  `"seat_count" BETWEEN ${TABLE_MIN_SEATS} AND ${TABLE_MAX_SEATS}`,
)
@Index('uq_seating_tables_wedding_id_couple', ['weddingId'], {
  unique: true,
  where: 'is_couple_table',
})
export class SeatingTableEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_seating_tables' })
  id!: string;

  @Index('ix_seating_tables_wedding_id')
  @Column({ type: 'uuid' })
  weddingId!: string;

  @ManyToOne(() => WeddingEntity, { nullable: false })
  @JoinColumn({ name: 'wedding_id', foreignKeyConstraintName: 'fk_seating_tables_wedding_id' })
  wedding?: WeddingEntity;

  @Column({ type: 'varchar', length: TABLE_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'integer' })
  seatCount!: number;

  @Column({ type: 'boolean' })
  isCoupleTable!: boolean;

  @OneToMany(() => SeatEntity, ({ table }) => table, { cascade: true })
  seats!: SeatEntity[];

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz' })
  updatedAt!: Date;
}
