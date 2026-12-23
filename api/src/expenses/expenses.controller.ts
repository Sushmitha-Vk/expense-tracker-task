import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ExpensesService } from './expenses.service';

/**
 * TODO (you implement): the REST endpoints from the brief.
 *   POST   /expenses           create (201)
 *   GET    /expenses           list with ?category= ?from= ?to= ?search=
 *   GET    /expenses/summary   aggregated spend  <-- declare BEFORE :id
 *   GET    /expenses/:id       one (404 if missing)
 *   PATCH  /expenses/:id       partial update
 *   DELETE /expenses/:id       delete (404 if missing)
 *
 * Keep logic in the service. Declare fixed paths (summary / low-stock / stats)
 * BEFORE the /:id route so they are not captured by it.
 */
@ApiTags('expenses')
@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  // Sample route so the server boots and Swagger shows something. Replace as you build.
  @Get('ping')
  ping() {
    return this.expensesService.ping();
  }
}
