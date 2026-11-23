# What the back office needs from the API

The screens call the routes below, typed in `src/shared/api/pending.ts`. Response shapes are the Zod schemas in each
feature's `api/schemas.ts`. All routes are for Staff or Admin (`Policies.Staff`), all amounts are
CHF, VAT included, and computed by the API. Remove a line, and its entry in `pending.ts`, once the
backend ships the route.

## Sign-in (HttpOnly cookie)

The back office signs in with `POST /api/auth/login_admin` `{ email, password }` → `{ userId, role }`
plus the HttpOnly `access_token` cookie. It sends no `Authorization` header: every call relies on
the cookie (`credentials: 'include'`). For that to work the API needs:

- **Read the JWT from the cookie.** `AddJwtBearer` only reads the `Authorization` header today, so
  every call after sign-in answers 401. In `Ordermanagement.CommonApi/Configuration/AuthenticationSetup.cs`:

  ```csharp
  options.Events = new JwtBearerEvents
  {
      // The admin panel sends the token as the HttpOnly cookie set at sign-in.
      OnMessageReceived = context =>
      {
          if (!context.Request.Headers.ContainsKey("Authorization")
              && context.Request.Cookies.TryGetValue("access_token", out var token))
              context.Token = token;
          return Task.CompletedTask;
      }
  };
  ```

- `POST /api/auth/logout` → 204, calling `IAuthTokenService.ClearAccessToken`. Scripts cannot
  delete an HttpOnly cookie, so without it signing out leaves the cookie valid until it expires.
  `Cookies.Delete` has to repeat the `Secure`, `SameSite` and `Path` used in `SetAccessToken`, or
  browsers keep the cookie.
- `LoginByAdminPanel` lets in `UserRole.Admin` only; the back office is for Staff too.
- Optional: drop `Expires` from the admin cookie so it ends with the browser session, like the
  back office's own session (sessionStorage). Today it outlives a closed tab.
- The storefront's `/api/auth/login` sets a cookie with the same name on the same API: signing in
  to the shop as a customer in the same browser replaces the admin's cookie. A separate name
  (`admin_access_token`) avoids it.

## Navigation and dashboard

- `GET /api/admin/counts` → `{ stockAlerts, returnsToHandle }` (the sidebar badges; the orders badge comes from the tab counts).
- `GET /api/admin/dashboard?language=` → today's sales, the trend against the same weekday last week, orders today and to prepare, average basket over N days, active birth lists and new ones this week, sales for the last 7 days (`features/dashboard/api/schemas.ts`).
- `GET /api/orders/get-total-by-day` (shipped, used by today's sales): add `Policies.Staff`, any signed-in customer can read the shop's daily revenue. It compares `CreatedAt.Date` with the day, so with UTC timestamps orders placed between midnight and 01:00/02:00 Swiss time count for the day before.
- `GET /api/admin/stock/low?language=` → variants at or under their reorder level, with the number of customers waiting for a stock alert.

- `GET /api/admin/search?q=` → orders, customers and products in one search (the dashboard search box only jumps to an order number or searches customers until then).

## Supplier administrators

The Supplier screen uses the existing `GET /api/suppliers` and `POST /api/suppliers`. Users lists accounts through `GET /api/users`. "Ajouter un utilisateur" calls `POST /api/users/create-user` (Admin), which creates a Staff account, tied to a supplier when `supplierId` is set. The panel sends the initial password `FirstnameLastname` (spaces removed) and `marketingConsent: false`. The route is shipped in the backend but not yet in `schema.d.ts`, so it is typed in `pending.ts` until the next `pnpm api:gen`.

## Stock

The Stock screen (`/stock`) uses the shipped `GET /api/stock?language&view=tous|bas|epuises&q&sort=product|available|reorder-asc|desc&page&pageSize` for the list, and per variant `/api/variants/{variantId}/stock`, `/stock/adjustments` and `/stock/movements` behind its "Ajuster" button. Nothing missing.

## Orders

- `GET /api/orders/all_orders` (shipped, used by the orders screen): add `Policies.Staff`, any signed-in customer can list every order of the shop, and other customers' orders with `userId`. Same UTC caveat on the period as above.

- `GET /api/admin/orders?view=a-preparer|expediees|livrees|retours|toutes&page&pageSize&language` → a page of orders with the customer's first and last name, city, item count, delivery method, payment method, fulfilment and tags (`Gift`, `BirthList`). The existing `GET /api/orders` has none of these fields and no fulfilment filter.
- `GET /api/admin/orders/tabs` → the count of each tab (`null` where none is shown).
- `GET /api/admin/orders/{id}?language=` → the list fields plus e-mail, street, postal code, lines (product, variant label, quantity), coupon code, free shipping, internal notes.
- `POST /api/admin/orders/{id}/shipped` → 204. Creates the shipment and moves the order to "Expédiées".
- `POST /api/admin/orders/{id}/notes` `{ text }` → 204. Internal note, never shown to the customer.
- `POST /api/admin/orders/labels` `{ orderIds }` → one PDF of La Poste labels.
- `POST /api/admin/orders/delivery-notes` `{ orderIds }` → one PDF of delivery notes.

## Products

The product screens use the shipped `/api/products` routes (list, details, create, settings `PUT /api/products/{id}`, `PUT /api/products/{id}/translations/{language}`, variants, multipart images), `/api/variants/{id}/stock`, `/api/brands`, `/api/categories` and `/api/age-ranges` (list, create, `PUT edit-age-range`, `DELETE delete-age-range?id=`; deleting sets the variants' age to none). Still needed:

- No route deletes a product, a variant or an image, or changes a variant or a variant's reorder level.
- `DELETE /api/categories/delete-category` (shipped): it removes the translations but not the `Category` row, and does not check whether products still use the category.

## Returns

The returns screen (`/retours`) lists with the shipped `GET /api/returns/all_returns?status&q&page&pageSize`, opens a return with `GET /api/returns/{id}` and `GET /api/orders/{id}` (product names, customer), and moves it on with `PUT /api/returns/{id}/status` (Staff).

- `ReturnRequest.UpdateStatus` accepts any status until Completed or Rejected (e.g. Requested → Completed). The screen offers only the next steps (Requested → Approved/Rejected → Received → Completed); the API could enforce the same.

## Promo codes

The promo codes screen (`/codes-promo`) uses the shipped `GET /api/coupons`, `POST /api/coupons`, `PUT /api/coupons/edit-coupon` and `DELETE /api/coupons/delete-coupon?id=` (Staff). `POST /api/coupons/validate` is for the shop's basket and is not used here.

- `EditCoupon` (`CouponRepository`): `MaxRedemptionsPerCustomer` is never written, so a change to it is lost. It also skips what `CreateCoupon` checks (code trimmed and upper-cased, unique, value 0–100 for a percentage, category exists) and answers 204 for an unknown id.
- `DELETE delete-coupon` on a used code: `CouponRedemptions` restricts the delete and `ExecuteDeleteAsync` throws a raw `PostgresException`, so the API answers 500. The screen only offers "Supprimer" on unused codes; the API should answer 400 with a reason.
- No route sets `IsActive`: a code cannot be paused, only edited or deleted.

## Customers

The customers screen (`/clients`) uses the shipped `GET /api/users?role=Customer&status=Active|Suspended&q&sort=name|email|created|lastlogin-asc|desc&page&pageSize`. Missing from it, for later: the family's stage (due date, baby's age), city, total spent and birth list progress, and sorting by order count.

## Settings (Admin only)

The eight "Paramètres" screens (`/parametres/*`) answer from mock data in development
(`src/shared/api/mocks/settings.ts` and `team.ts`) until these exist. Shapes are the Zod schemas in
`features/settings/api/schemas.ts`.

- `GET /api/admin/settings/{section}` and `PUT` (the editable fields only; read-only ones such as the Stripe account, SSL or counters stay as they are). Sections: `shop`, `payments`, `shipping`, `vat`, `birth-lists`, `emails`, `security`, `integrations`. Lists (payment methods, shipping methods, e-mails) are sent whole, in display order; a shipping method with `id: ""` is new.
- `POST /api/admin/settings/shop/{logo|icon}` multipart `file` → 204.
- `POST /api/admin/settings/payments/stripe/disconnect` → 204; `POST /api/admin/settings/shipping/la-poste/connect` → 204 (the real flows are probably OAuth redirects).
- `POST /api/admin/integrations/{key}/connect` → 204.
- `GET /api/admin/team` → members with role (`Owner`, `Admin`, `Preparation`, `Support`, `Accounting`), status (`Active`, `Invited`), 2FA and last sign-in. `POST /api/admin/team/invitations` `{ email, role }` (400 with a `detail` if the address is already a member), `PUT /api/admin/team/{id}` `{ role }`, `DELETE /api/admin/team/{id}`, `POST /api/admin/team/{id}/invitation` (resend).
- `GET /api/admin/activity?limit=` → `{ id, at, text }`, newest first, `text` in the request's language.
- The back office knows only `Staff` and `Admin` today; the five roles above need the backend's role model to change.

## Cookie and CORS

The browser never calls the API's host directly. `/api/*` on the admin's own origin is forwarded to
`API_URL`: by the Vite proxy in development and by `server.mjs` in production. The API's
`SameSite=Lax` `access_token` cookie is therefore first-party, and no CORS is involved.

Why not call the API directly: `*.up.railway.app` is a public suffix, so two Railway services are
two different sites, and a `Lax` cookie is not sent on a cross-site `fetch` (login answers 200, then
every call answers 401). `SameSite=None` would work in Chrome but not where third-party cookies are
blocked (Safari, Firefox strict). Once both run under `babyin.ch` the proxy is still the simplest
setup; nothing in the backend needs to change.
