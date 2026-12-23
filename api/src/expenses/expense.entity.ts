import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

/**
 * TODO (you implement): model the Expense.
 * Required fields from the brief:
 *   title     string   required, 2..100 chars
 *   amount    number   required, > 0 (store carefully to avoid float drift)
 *   category  'food' | 'transport' | 'bills' | 'shopping' | 'other'
 *   date      string   ISO date (YYYY-MM-DD), required, not in the future
 *   note      string   optional, max 500 chars
 *
 * The id + timestamps below are done for you. Add the columns above.
 */
@Entity('expenses')
export class Expense {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // TODO: add your columns here, e.g.
  // @Column()
  // name: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
