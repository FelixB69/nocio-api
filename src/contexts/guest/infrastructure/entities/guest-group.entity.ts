import { Column, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryColumn } from 'typeorm';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';
import { GUEST_GROUP_NAME_MAX_LENGTH } from '../../domain/constants/guest.constants';
import { GuestEntity } from './guest.entity';

@Entity('guest_groups')
export class GuestGroupEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_guest_groups' })
  id!: string;

  @Index('ix_guest_groups_wedding_id')
  @Column({ type: 'uuid' })
  weddingId!: string;

  @ManyToOne(() => WeddingEntity, { nullable: false })
  @JoinColumn({ name: 'wedding_id', foreignKeyConstraintName: 'fk_guest_groups_wedding_id' })
  wedding?: WeddingEntity;

  @Column({ type: 'varchar', length: GUEST_GROUP_NAME_MAX_LENGTH })
  name!: string;

  @OneToMany(() => GuestEntity, ({ group }) => group, { cascade: true })
  guests!: GuestEntity[];

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz' })
  updatedAt!: Date;
}
