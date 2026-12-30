import {
  Check,
  Column,
  Entity,
  Exclusion,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { VENDOR_NAME_MAX_LENGTH } from '../../domain/constants/budget.constants';
import { BudgetItemEntity } from './budget-item.entity';

@Entity('quotes')
@Check(
  'ck_quotes_price',
  `"fixed_price_in_cents" >= 0 AND "price_per_person_in_cents" >= 0 AND "fixed_price_in_cents" + "price_per_person_in_cents" > 0`,
)
@Check('ck_quotes_position', `"position" >= 0`)
@Unique('uq_quotes_budget_item_id_position', ['budgetItemId', 'position'], {
  deferrable: 'INITIALLY DEFERRED',
})
@Exclusion(
  'ex_quotes_budget_item_id_selected',
  `USING btree ("budget_item_id" WITH =) WHERE ("is_selected")`,
  { deferrable: 'INITIALLY DEFERRED' },
)
export class QuoteEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_quotes' })
  id!: string;

  @Column({ type: 'uuid' })
  budgetItemId!: string;

  @ManyToOne(() => BudgetItemEntity, ({ quotes }) => quotes, {
    nullable: false,
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'budget_item_id', foreignKeyConstraintName: 'fk_quotes_budget_item_id' })
  budgetItem?: Relation<BudgetItemEntity>;

  @Column({ type: 'varchar', length: VENDOR_NAME_MAX_LENGTH })
  vendorName!: string;

  @Column({ type: 'integer' })
  fixedPriceInCents!: number;

  @Column({ type: 'integer' })
  pricePerPersonInCents!: number;

  @Column({ type: 'boolean' })
  isSelected!: boolean;

  @Column({ type: 'integer' })
  position!: number;
}
