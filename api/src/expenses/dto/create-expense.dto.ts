
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';

import {
  ApiProperty,
  ApiPropertyOptional,
} from '@nestjs/swagger';

import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
} from '../expense.entity';

import {
  IsIsoDate,
  IsNotInFuture,
} from './validation';

export class CreateExpenseDto {
  @ApiProperty({
    example: 'Lunch',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @Length(2, 100)
  title!: string;

  @ApiProperty({
    example: 150.50,
    minimum: 0.01,
    description: 'Must be positive with maximum 2 decimal places',
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  amount!: number;

  @ApiProperty({
    enum: EXPENSE_CATEGORIES,
    example: 'food',
  })
  @IsEnum(EXPENSE_CATEGORIES)
  category!: ExpenseCategory;

  @ApiProperty({
    example: '2026-12-24',
    format: 'date',
  })
  @IsString()
  @IsIsoDate()
  @IsNotInFuture()
  date!: string;

  @ApiPropertyOptional({
    example: 'Office lunch',
    maxLength: 500,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string | null;
}