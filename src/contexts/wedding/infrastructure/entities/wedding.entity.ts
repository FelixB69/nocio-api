import { Check, Column, Entity, PrimaryColumn, Unique } from 'typeorm';

@Entity('weddings')
@Check('ck_weddings_max_budget_in_cents', `"max_budget_in_cents" >= 0`)
@Unique('uq_weddings_invitation_code', ['invitationCode'])
export class WeddingEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_weddings' })
  id!: string;

  @Column({ type: 'uuid' })
  invitationCode!: string;

  @Column({ type: 'date', nullable: true })
  date!: string | null;

  @Column({ type: 'integer', nullable: true })
  maxBudgetInCents!: number | null;

  @Column({ type: 'timestamptz' })
  createdAt!: Date;
}
