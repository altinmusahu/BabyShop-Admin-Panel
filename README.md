# babyin admin — back office

The back office of shop.babyin.ch: orders, products, customers, for the shop team. A React
single-page app for the .NET API in `../BabyShop-Backend`. Rules for contributors (and for Claude
Code) are in [CLAUDE.md](CLAUDE.md).

## Run it

Requires Node 24 and pnpm (`corepack enable`).

```sh
cp .env.example .env
pnpm install
pnpm dev          # http://localhost:5174 (the storefront uses 5173)
```

The screens call the API; sign in with an admin account (`POST /api/auth/login_admin`, which sets
an HttpOnly cookie). In development the browser calls `/api/…` on `localhost:5174` and Vite forwards it to
`API_URL`. What the screens need from the API is listed in [docs/api-needs.md](docs/api-needs.md).

The interface speaks French, German, English and Italian (the "Langue" picker in the sidebar). All
text is in `src/shared/i18n/messages/*.json`.

## Scripts

| Script           | What it does                                                            |
| ---------------- | ----------------------------------------------------------------------- |
| `pnpm dev`       | Development server with the `/api` proxy                                |
| `pnpm lint`      | ESLint, including the folder boundary rules                             |
| `pnpm typecheck` | TypeScript, no emit                                                     |
| `pnpm build`     | Production build in `dist/` (static files)                              |
| `pnpm start`     | `server.mjs`: serves `dist/` on `$PORT` and forwards `/api` to `API_URL` |
| `pnpm api:gen`   | Regenerates `src/shared/api/schema.d.ts` from the running API's Swagger |
| `pnpm format`    | Prettier                                                                |

## Deploy on Railway

A separate service from the storefront, from this repository. `railway.json` sets
`pnpm build` as the build and `pnpm start` as the start command; Railway's `pnpm install
--frozen-lockfile` works because `package.json` pins `packageManager` and `pnpm-workspace.yaml`
lists the root package.

Service variables:

- `API_URL=https://babyshop-backend-production.up.railway.app`, read by `server.mjs` at **start**
  (it is not in the bundle)
- `VITE_SHOP_URL=https://shop.babyin.ch`, read at **build** time (Vite inlines it)

The browser only talks to the admin's own origin: `server.mjs` forwards `/api/*` to the API, so
the `access_token` cookie is first-party. See the end of [docs/api-needs.md](docs/api-needs.md).
