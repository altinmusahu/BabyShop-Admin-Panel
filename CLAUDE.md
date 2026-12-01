# babyin admin — rules for this repository

Back office of shop.babyin.ch. Backend: `../BabyShop-Backend` (.NET, Swagger at
`/swagger/v1/swagger.json`). Storefront: `../BabyShop-Frontend` — copy from it, never import across
repositories.

## Stack

Vite, React 19, TypeScript strict (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), React
Router (data mode, lazy route modules), TanStack Query 5 (`queryOptions` factories per feature),
TanStack Table 9 (wrapped in `shared/ui/table`), React Hook Form + Zod 4 (one schema per form),
Tailwind 4 with the brand tokens in `src/styles/globals.css`, Radix UI wrapped in `shared/ui` only,
openapi-fetch, use-intl. pnpm. No test setup yet.

## Architecture

```
src/
  main.tsx
  app/        router, layouts, guards, route pages (thin: compose features)
  features/x/ api/ (queries, mutations, schemas.ts) components/ hooks/ schemas/ lib/ index.ts
  shared/     ui/ api/ lib/ i18n/ config/env.ts (Zod-parsed env)
  styles/globals.css
```

- app → features (through `index.ts`) and shared. Features → shared, and other features only
  through their `index.ts`. shared never imports features. ESLint enforces it.
- Named exports only, `@/` alias (no `../../`), at most 150 lines per `.tsx`, no hex colours in code
  (tokens only; add a token to `globals.css` if one is missing).

## Data

- Every request goes through `read()` / `write()` in `shared/api/source.ts`; `read()` passes the
  Zod schema. No mock or sample data: screens always call the API.
- Swagger has no response schemas: validate every response with Zod.
- Routes the API lacks are typed in `shared/api/pending.ts`, called through `pendingApi`, and listed
  in `docs/api-needs.md`. Move them to `api` when `pnpm api:gen` picks them up.
- Query keys live in `shared/api/keys.ts`. Mutations invalidate exactly the keys they change.
  Optimistic updates only where rollback is simple.
- Money comes from the API: format with `formatChf` / `formatChfAmount`, never compute totals, VAT or
  discounts in the browser.
- Errors become text only through `userMessage()`; a 400 shows the ProblemDetails `detail`; never
  show status codes.

## Behaviour

- Staff and Admin only. A customer token is refused. The JWT is the API's HttpOnly `access_token`
  cookie (`credentials: 'include'`) and the only session: nothing is stored in the browser, the
  guards ask `/api/users/me` who it belongs to. 401 → signed out. `requireStaff` on the layout
  (`/connexion?retour=`), `requireAudience('admin' | 'staff' | 'supplier')` on restricted screens;
  hide navigation the audience cannot use.
- A supplier's account (Staff with `supplierId`) sees its own data only: the API client adds
  `?supplierId=` to the lists in `SUPPLIER_SCOPED`, and the API checks it against the token.
- Lists keep tab, search, sort and page in the URL (`useSearchState`); the data source sorts
  (`manualSorting`), never a single page in the browser.
- Forms: inline errors, focus the first invalid field, confirm destructive actions, toast on success.
- All text in `src/shared/i18n/messages/{fr,de,en,it}.json` (French is the reference; keep the four
  in step).
- WCAG 2.2 AA: keyboard reachable, visible focus, tables with captions, sortable headers with
  `aria-sort`, small text on tints in the `*-ink` / `ambre` / `rouge` tokens.

## Working rules

- Before building a screen, say which backend endpoint it uses; a missing one goes to `pending.ts`
  and `docs/api-needs.md`.
- Run `pnpm lint && pnpm typecheck && pnpm build` after each screen and keep them clean.
- Never edit `../BabyShop-Backend` without asking. Don't commit or push unless asked.
