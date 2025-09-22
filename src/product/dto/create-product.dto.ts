import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { Category } from '../entities/product.entity';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  name: string;

  @Type(() => Number)
  @IsNumber()
  price: number;

  @IsString()
  description: string;

  @IsEnum(Category)
  category: Category;

  //   @IsString()
  //   imageUrl?: string;

  @IsOptional()
  @IsString({ each: true })
  images?: string[];
}
