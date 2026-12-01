# Notes API: Setup Log

Running log of setup steps for `apis/notes` (`@nest-repo/notes`). Append a new section each time a setup step is done. Newest at the bottom.

## Done

> Commands below are reconstructed from `package.json` and the git history, not from recorded shell history. Package-install commands match the installed deps. The scaffold command is a best guess, so correct it if you ran something different.

### 1. Project scaffold (2026-11-12)

```bash
# from repo root (scaffold command is a guess)
pnpm dlx @nestjs/cli new notes   # created in apis/notes
pnpm install                     # workspace install from root
```

- NestJS 12 app in `apis/notes`, ESM (`"type": "module"`), inside a pnpm workspace (`pnpm-workspace.yaml` covers `apps/*`, `apis/*`, `packages/*`).
- Tooling: oxlint (`pnpm lint`), prettier (`pnpm format`), vitest for unit (`pnpm test`) and e2e (`pnpm test:e2e`).
- `tsconfig.build.tsbuildinfo` is git-ignored.
- Run: `pnpm start:dev` (watch), `pnpm build`, `pnpm start:prod`.

### 2. Config and env validation (2026-11-17)

```bash
pnpm --filter @nest-repo/notes add @nestjs/config zod
cp .env.example .env             # then fill in values (run in apis/notes)
```

- Packages: `@nestjs/config`, `zod`.
- `src/config/env.validation.ts` holds a zod `envSchema` and `validate()`. App fails at startup if env is invalid.
- `ConfigModule.forRoot({ isGlobal: true, validate })` in `app.module.ts`, so `ConfigService` is injectable anywhere.
- Typed access: `ConfigService<Env, true>` and `config.get('KEY', { infer: true })`.
- Local values live in `.env` (not committed). `.env.example` is the committed template.

### 3. TypeORM + Postgres (2026-11-23)

```bash
pnpm --filter @nest-repo/notes add @nestjs/typeorm typeorm pg
```

- Packages: `@nestjs/typeorm`, `typeorm`, `pg`.
- New env vars: `DB_HOST` (default `localhost`), `DB_PORT` (default `5432`), `DB_USER`, `DB_PASSWORD`, `DB_NAME` (last three required).
- `TypeOrmModule.forRootAsync` in `app.module.ts`, reads connection from `ConfigService`.
  - `autoLoadEntities: true`: entities registered via `TypeOrmModule.forFeature()` load automatically.
  - `synchronize` is on when `NODE_ENV !== 'production'`. Dev convenience only. Use migrations for production.
- `main.ts` reads `PORT` from `ConfigService` (default `5000`).

## Known gaps

- `.env.example` only lists `PORT` and `NODE_ENV`. Add `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
- No entities, notes module, or migrations yet. DB is wired but unused.

## Planned

Add items here as they are decided, move to **Done** with a date once finished.

- [ ] Local Postgres (install or Docker) and first connection check
- [ ] Notes entity, DTO and module (steps below)
- [ ] Migrations (replace `synchronize` for production)

### Notes entity, DTO and module

Prerequisite: Postgres running, `.env` has `DB_USER`, `DB_PASSWORD`, `DB_NAME`.

- [ ] 1. Generate skeleton (run in `apis/notes`): `pnpm nest g module notes`, `pnpm nest g controller notes --no-spec`, `pnpm nest g service notes --no-spec`
- [ ] 2. Entity `src/notes/note.entity.ts`: `id` (decide uuid vs increment), `title`, `content`, `createdAt`, `updatedAt`. Relative imports need `.js` suffix.
- [ ] 3. Register entity: `TypeOrmModule.forFeature([Note])` in `NotesModule`. Restart dev server, `synchronize` creates the `note` table.
- [ ] 4. DTOs in `src/notes/dto/`: zod schemas `createNoteSchema` and `updateNoteSchema` (`.partial()`), types via `z.infer` (use `import type` if tsconfig requires it). Register Nest's built-in `StandardSchemaValidationPipe` once with `app.useGlobalPipes(new StandardSchemaValidationPipe())` in `main.ts`, then pass the schema per route: `@Body({ schema: createNoteSchema })`. No custom pipe needed. Check: `POST /notes` with `{"title":"  "}` returns 400.
- [ ] 5. Service: inject `Repository<Note>`, methods `create`, `findAll`, `findOne` (`NotFoundException`), `update`, `remove`.
- [ ] 6. Controller `@Controller('notes')`: `POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`. Use `ParseUUIDPipe` on `:id`.
- [ ] 7. Verify: `pnpm start:dev`, curl each route, add one e2e test (create then fetch), run `pnpm test:e2e`.
- [ ] 8. Document: move this section to **Done** with date and decisions (id type, zod DTOs).
