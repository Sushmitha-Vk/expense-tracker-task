# Personal Expense Tracker — Full-Stack Build Task (Starter)

This repo is pre-wired so you can start building the **feature**, not the setup.
Read your task brief for the full requirements and marking scheme.

## What's already done for you

**API (`/api`, NestJS + TypeORM + SQLite)**
- SQLite database wired via TypeORM (file `data.sqlite`, auto-created — no DB to install)
- Global `ValidationPipe` (whitelist + transform) so your DTOs are validated automatically
- CORS enabled for `http://localhost:4200`
- Swagger docs at `http://localhost:3000/api`
- A `expenses` feature module with **entity / DTO / service / controller stubs** and `TODO`s
- A sample `GET /expenses/ping` endpoint to confirm it runs

**Web (`/web`, Angular v20 standalone)**
- `HttpClient` and the Router are configured
- A typed `ApiService` (`web/src/app/core/api.service.ts`) pointing at the API base URL
- A Home page that calls the API to prove the connection works (the pattern you'll reuse)
- API base URL lives in `web/src/environments/environment.ts`

## What you implement
Everything marked `TODO`: the entity columns, the validated DTOs, the service logic
(including the business-logic endpoint from your brief), the controller routes, and the
Angular feature (list, filters, form, detail route, states). Remove the `ping`/Home
samples once your real feature works.

## Run it

**1. API** (terminal 1)
```bash
cd api
npm install
npm run start:dev      # http://localhost:3000  (Swagger at /api)
```

**2. Web** (terminal 2)
```bash
cd web
npm install
npm start              # http://localhost:4200
```

Open http://localhost:4200 and click **Check connection** — if it reports a count,
the full stack is talking. You're ready to build.

> Requires Node.js LTS (20 or 22).

## Where to start coding
- API: `api/src/expenses/` (entity → dto → service → controller)
- Web: add a feature folder under `web/src/app/features/` and routes in `web/src/app/app.routes.ts`

## Before you submit
- Commit as you go (not one big commit at the end).
- Fill in the AI-usage note in this README: where AI helped, and where it was wrong.




# Personal Expense Tracker

A full-stack Personal Expense Tracker built using **Angular 20**, **NestJS**, **TypeORM**, and **SQLite**.

The application allows users to record, view, update, delete, search, and filter expenses. It also provides a dashboard with spending summaries by category and month.

## 1. Technologies Used

### Frontend
- Angular 20
- TypeScript
- Angular Signals
- Reactive Forms
- RxJS
- HTML and CSS
- Angular Router
- HttpClient

### Backend
- NestJS
- TypeScript
- TypeORM
- SQLite
- class-validator
- class-transformer
- Swagger

## 2. Project Structure

```text
expense-tracker-task/
├── api/
│   └── src/
│       ├── expenses/
│       │   ├── dto/
│       │   ├── expense.entity.ts
│       │   ├── expenses.controller.ts
│       │   ├── expenses.service.ts
│       │   └── expenses.module.ts
│       ├── app.module.ts
│       └── main.ts
│
├── web/
│   └── src/
│       ├── app/
│       │   ├── core/
│       │   ├── features/
│       │   │   └── expenses/
│       │   │       ├── models/
│       │   │       ├── services/
│       │   │       ├── expense.form.ts
│       │   │       ├── expense-list.ts
│       │   │       └── expense-details.ts
│       │   ├── app.routes.ts
│       │   ├── app.config.ts
│       │   └── app.ts
│       └── environments/
│
└── README.md
```

## 3. Features

### Expense Management
- Add a new expense.
- View expense details.
- Edit existing expenses.
- Delete expenses with confirmation.

### Search and Filtering
- Search expenses by title or note.
- Filter by category.
- Filter by date range.
- Clear applied filters.

### Dashboard
- Display total expenses.
- Display current month's spending.
- Show category-wise spending and percentages.
- Display monthly spending summaries.

### Validation and Error Handling
- Required title with minimum and maximum length.
- Amount must be greater than zero.
- Maximum two decimal places.
- Category must be valid.
- Expense date must be a valid date and cannot be in the future.
- Optional note limited to 500 characters.
- Loading, error, empty and retry states.

## 4. Expense Categories

- Food
- Transport
- Bills
- Shopping
- Other

## 5. Backend API Endpoints

Base URL: `http://localhost:3000`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/expenses` | Create expense |
| GET | `/expenses` | Get all expenses |
| GET | `/expenses/:id` | Get expense by ID |
| PATCH | `/expenses/:id` | Update expense |
| DELETE | `/expenses/:id` | Delete expense |
| GET | `/expenses/summary` | Get spending summary |

### Supported filters

The GET expenses and summary endpoints support:

- `category`
- `from`
- `to`
- `search`

Example:

```http
GET /expenses?category=food&from=2026-12-01&to=2026-12-31
```

## 6. Running the Application

### Prerequisites
- Node.js 20 or 22 LTS
- npm

### Start the Backend

```bash
cd api
npm install
npm run start:dev
```

Backend runs at:

`http://localhost:3000`

Swagger documentation:

`http://localhost:3000/api`

### Start the Frontend

Open another terminal:

```bash
cd web
npm install
npm start
```

Frontend runs at:

`http://localhost:4200`

## 7. Database

- SQLite is used as the database.
- TypeORM manages database operations.
- The database file is `api/data.sqlite`.
- Expense IDs are generated as UUIDs.
- Amounts are stored as integer paise to avoid floating-point money aggregation errors.

## 8. Testing

The following checks were performed:

- Backend TypeScript compilation.
- Angular compilation with strict template checking.
- API CRUD operations.
- Expense creation and retrieval.
- Search and category/date filtering.
- Dashboard summary calculations.
- Expense editing and deletion.
- Invalid expense ID handling.
- Manual end-to-end testing through the Angular application.

## 9. AI Usage Note

AI tools were used as development assistance during this project.

### Where AI helped
- Planning the application structure and implementation steps.
- Understanding NestJS modules, controllers, services and DTO validation.
- Implementing Angular components and Reactive Forms.
- Understanding Angular Signals, computed values and effects.
- Developing expense filtering and summary calculations.
- Debugging TypeScript and Angular template compilation errors.
- Preparing documentation and testing scenarios.

### Where AI suggestions needed correction
- Some class-validator cross-field validation approaches needed adjustment.
- Swagger decorators initially caused duplicate parameter documentation.
- Angular template expressions did not support arrow functions in event bindings.
- Initial starter Home page and health endpoint references needed removal after implementing the real expense feature.
- File naming and import paths needed correction during integration.

All generated suggestions were reviewed, tested and corrected where necessary. Backend and frontend functionality was verified through compilation and manual end-to-end testing.

## 10. Conclusion

The Personal Expense Tracker provides a complete full-stack application for managing personal expenses, with validated REST APIs, a responsive Angular interface, database persistence, and spending summaries.