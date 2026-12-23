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
