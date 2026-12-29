import { Check, Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique } from 'typeorm';
import { GUEST_NAME_MAX_LENGTH } from '../../domain/constants/guest.constants';
import { GuestStatus } from '../../domain/types/guest-status';
import { GuestGroupEntity } from './guest-group.entity';

@Entity('guests')
@Check('ck_guests_status', `"status" IN ('PENDING', 'ATTENDING', 'DECLINED')`)
@Check('ck_guests_position', `"position" >= 0`)
@Unique('uq_guests_group_id_position', ['groupId', 'position'], {
  deferrable: 'INITIALLY DEFERRED',
})
export class GuestEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_guests' })
  id!: string;

  @Column({ type: 'uuid' })
  groupId!: string;

  @ManyToOne(() => GuestGroupEntity, ({ guests }) => guests, {
    nullable: false,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'group_id', foreignKeyConstraintName: 'fk_guests_group_id' })
  group?: GuestGroupEntity;

  @Column({ type: 'varchar', length: GUEST_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  status!: GuestStatus;

  @Column({ type: 'integer' })
  position!: number;
}
