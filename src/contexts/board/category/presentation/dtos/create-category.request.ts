import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { CATEGORY_NAME_MAX_LENGTH } from '../../domain/constants/category.constants';
import { CategoryColor } from '../../domain/types/category-color';

export class CreateCategoryRequest {
  @ApiProperty({ type: String, minLength: 1, maxLength: CATEGORY_NAME_MAX_LENGTH })
  @IsString()
  readonly name!: string;

  @ApiProperty({ enum: CategoryColor, enumName: 'CategoryColor' })
  @IsEnum(CategoryColor)
  readonly color!: CategoryColor;
}
