import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';
import { CATEGORY_NAME_MAX_LENGTH } from '../../domain/constants/category.constants';
import { CategoryColor } from '../../domain/types/category-color';

export const CATEGORY_NAME_UNIQUE_INDEX = 'uq_categories_wedding_id_lower_name';

/**
 * The index is on lower(name), written by hand in the first migration: `synchronize: false` keeps
 * `migration:generate` from dropping it.
 */
@Entity('categories')
@Index(CATEGORY_NAME_UNIQUE_INDEX, { synchronize: false })
export class CategoryEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_categories' })
  id!: string;

  @Column({ type: 'uuid' })
  weddingId!: string;

  @ManyToOne(() => WeddingEntity, { nullable: false })
  @JoinColumn({ name: 'wedding_id', foreignKeyConstraintName: 'fk_categories_wedding_id' })
  wedding?: WeddingEntity;

  @Column({ type: 'varchar', length: CATEGORY_NAME_MAX_LENGTH })
  name!: string;

  @Column({ type: 'varchar', length: 20 })
  color!: CategoryColor;

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz' })
  updatedAt!: Date;
}
