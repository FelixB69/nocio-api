import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique } from 'typeorm';
import { GuestEntity } from '@/contexts/guest/infrastructure/entities/guest.entity';
import { SeatingTableEntity } from './seating-table.entity';

@Entity('seats')
@Check('ck_seats_position', `"position" >= 0`)
@Unique('uq_seats_table_id_position', ['tableId', 'position'], {
  deferrable: 'INITIALLY DEFERRED',
})
export class SeatEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_seats' })
  guestId!: string;

  @ManyToOne(() => GuestEntity, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'guest_id', foreignKeyConstraintName: 'fk_seats_guest_id' })
  guest?: GuestEntity;

  @Column({ type: 'uuid' })
  tableId!: string;

  @ManyToOne(() => SeatingTableEntity, ({ seats }) => seats, {
    nullable: false,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'table_id', foreignKeyConstraintName: 'fk_seats_table_id' })
  table?: SeatingTableEntity;

  @Column({ type: 'integer' })
  position!: number;
}
