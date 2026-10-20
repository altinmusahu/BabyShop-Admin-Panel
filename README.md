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

With `VITE_SAMPLE_DATA=true` (the default) every screen shows built-in sample data, marked
"Données d'exemple", and any e-mail and password sign you in as an admin. With `false` the screens
call the API. In development the browser calls `/api/…` on `localhost:5174` and Vite forwards it to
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
| `pnpm start`     | Serves `dist/` on `$PORT` with SPA fallback (`serve -s`)                |
| `pnpm api:gen`   | Regenerates `src/shared/api/schema.d.ts` from the running API's Swagger |
| `pnpm format`    | Prettier                                                                |

## Deploy on Railway

A separate service from the storefront, from this repository. `railway.json` sets
`pnpm build` as the build and `pnpm start` as the start command; Railway's `pnpm install
--frozen-lockfile` works because `package.json` pins `packageManager` and `pnpm-workspace.yaml`
lists the root package.

Service variables (read at **build** time, Vite inlines them):

- `VITE_API_BASE_URL=https://babyshop-backend-production.up.railway.app`
- `VITE_SAMPLE_DATA=false` once the admin routes exist (`true` for a demo)
- `VITE_SHOP_URL=https://shop.babyin.ch`

Calling the API from the admin's domain needs CORS on the backend: the exact change is at the end
of [docs/api-needs.md](docs/api-needs.md).
