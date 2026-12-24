
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

import {
  EXPENSE_CATEGORIES,
  ExpenseCategory,
} from '../expense.entity';

import { IsIsoDate } from './validation';

@ValidatorConstraint({ name: 'fromNotAfterTo', async: false })
class FromNotAfterToConstraint
  implements ValidatorConstraintInterface
{
  validate(_value: unknown, args: ValidationArguments): boolean {
    const { from, to } = args.object as ExpenseFilterDto;

    if (!from || !to) {
      return true;
    }

    return from <= to;
  }

  defaultMessage(): string {
    return 'from must not be after to';
  }
}

/**
 * Shared query contract for GET /expenses and GET /expenses/summary.
 * All fields are optional.
 */
export class ExpenseFilterDto {
  @ApiPropertyOptional({
    enum: EXPENSE_CATEGORIES,
    type: String,
    example: 'food',
  })
  @IsOptional()
  @IsEnum(EXPENSE_CATEGORIES, {
    message: `category must be one of: ${EXPENSE_CATEGORIES.join(', ')}`,
  })
  category?: ExpenseCategory;

  @ApiPropertyOptional({
    format: 'date',
    example: '2026-12-01',
  })
  @IsOptional()
  @IsString()
  @IsIsoDate()
  from?: string;

  @ApiPropertyOptional({
    format: 'date',
    example: '2026-12-24',
  })
  @IsOptional()
  @IsString()
  @IsIsoDate()
  @Validate(FromNotAfterToConstraint)
  to?: string;

  @ApiPropertyOptional({
    example: 'lunch',
    maxLength: 100,
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(100, {
    message: 'search must not exceed 100 characters',
  })
  search?: string;
}