import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn, Unique } from 'typeorm';
import { WeddingEntity } from '@/contexts/wedding/infrastructure/entities/wedding.entity';

@Entity('users')
@Unique('uq_users_email', ['email'])
export class UserEntity {
  @PrimaryColumn({ type: 'uuid', primaryKeyConstraintName: 'pk_users' })
  id!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ type: 'text' })
  email!: string;

  @Column({ type: 'boolean', default: false })
  emailVerified!: boolean;

  @Column({ type: 'text', nullable: true })
  image!: string | null;

  @Index('ix_users_wedding_id')
  @Column({ type: 'uuid', nullable: true })
  weddingId!: string | null;

  @ManyToOne(() => WeddingEntity, { nullable: true })
  @JoinColumn({ name: 'wedding_id', foreignKeyConstraintName: 'fk_users_wedding_id' })
  wedding?: WeddingEntity | null;

  @Column({ type: 'timestamptz' })
  createdAt!: Date;

  @Column({ type: 'timestamptz' })
  updatedAt!: Date;
}
