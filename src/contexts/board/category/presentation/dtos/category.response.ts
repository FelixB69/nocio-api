import { ApiProperty } from '@nestjs/swagger';
import type { CategoryReadModel } from '../../domain/repositories/categories-read.repository';
import { CategoryColor } from '../../domain/types/category-color';

export class CategoryResponse implements CategoryReadModel {
  @ApiProperty({ type: String, format: 'uuid' })
  readonly id!: string;

  @ApiProperty({ type: String, example: 'Traiteur' })
  readonly name!: string;

  @ApiProperty({ enum: CategoryColor, enumName: 'CategoryColor' })
  readonly color!: CategoryColor;
}
