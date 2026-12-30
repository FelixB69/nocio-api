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
import { BUDGET_ITEM_NAME_MAX_LENGTH } from '../../domain/constants/budget.constants';
import { QuoteEntity } from './quote.entity';

@Entity('budget_items')
@Check('ck_budget_items_estimate_in_cents', `"estimate_in_cents" >= 0`)
export class BudgetItemEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_budget_items' })
  id!: string;

  @Index('ix_budget_items_wedding_id')
  @Column({ type: 'uuid' })
  weddingId!: string;

  @ManyToOne(() => WeddingEntity, { nullable: false })
  @JoinColumn({ name: 'wedding_id', foreignKeyConstraintName: 'fk_budget_items_wedding_id' })
  wedding?: WeddingEntity;

  @Column({ type: 'varchar', length: BUDGET_ITEM_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'integer', nullable: true })
  estimateInCents!: number | null;

  @OneToMany(() => QuoteEntity, ({ budgetItem }) => budgetItem, { cascade: true })
  quotes!: QuoteEntity[];

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz' })
  updatedAt!: Date;
}
