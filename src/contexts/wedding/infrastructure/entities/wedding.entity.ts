import { Column, Entity, PrimaryColumn, Unique } from 'typeorm';

@Entity('weddings')
@Unique('uq_weddings_invitation_code', ['invitationCode'])
export class WeddingEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_weddings' })
  id!: string;

  @Column({ type: 'uuid' })
  invitationCode!: string;

  @Column({ type: 'timestamptz' })
  createdAt!: Date;
}
