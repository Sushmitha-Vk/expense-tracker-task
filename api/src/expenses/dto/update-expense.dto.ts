import { PartialType } from '@nestjs/swagger';
import { CreateExpenseDto } from './create-expense.dto';

// PartialType makes every field optional for PATCH updates.
export class UpdateExpenseDto extends PartialType(CreateExpenseDto) {}
