import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString } from 'class-validator';
import { IsUndefinable } from '@/shared/presentation/decorators/is-undefinable';
import { CATEGORY_NAME_MAX_LENGTH } from '../../domain/constants/category.constants';
import { CategoryColor } from '../../domain/types/category-color';

export class UpdateCategoryRequest {
  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: CATEGORY_NAME_MAX_LENGTH })
  @IsUndefinable()
  @IsString()
  readonly name?: string;

  @ApiPropertyOptional({ enum: CategoryColor, enumName: 'CategoryColor' })
  @IsUndefinable()
  @IsEnum(CategoryColor)
  readonly color?: CategoryColor;
}
