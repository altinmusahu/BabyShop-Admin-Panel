# What the back office needs from the API

The screens call the routes below, typed in `src/shared/api/pending.ts`. Response shapes are the Zod schemas in each
feature's `api/schemas.ts`. All routes are for Staff or Admin (`Policies.Staff`; a supplier's account only for its own data, see "Supplier accounts"), all amounts are
CHF, VAT included, and computed by the API. Remove a line, and its entry in `pending.ts`, once the
backend ships the route.

## Sign-in (HttpOnly cookie)

The back office signs in with `POST /api/auth/login_admin` `{ email, password }`, which sets the
HttpOnly `access_token` cookie. It sends no `Authorization` header: every call relies on the cookie
(`credentials: 'include'`), which the API reads in `AuthenticationSetup.cs`.

Nothing about the session is kept in the browser. The route guards ask `GET /api/users/me` who the
cookie belongs to (role, and `supplierId` for a supplier's account); a 401 from any call sends open
pages back to sign-in. `POST /api/auth/logout` (shipped, typed in `pending.ts` until the next
`pnpm api:gen`) clears the cookie; if it fails the person stays signed in, since the cookie is
still valid.

### First sign-in (account created without a password)

`LoginByAdminPanel` answers `"no-token"` for an active Admin/Staff account with no password that
never signed in; the panel opens the "Choisissez votre mot de passe" window and calls
`POST /api/auth/signup_and_login` `{ userId, password }` (shipped, typed in `pending.ts`).
`SignupAsStaff` only works for such an account (400 otherwise), and an unknown e-mail or id is a
401, not a 500 (backend changes not committed yet). Still needed:

- **Keep the JWT out of the body.** `login_admin` and `signup_and_login` return the real token in
  `accessToken`, so any script on the page can read what the HttpOnly cookie hides. The panel drops
  it, but the API should only say whether a password is missing, and not set the `"no-token"` cookie:

  ```csharp
  if (result.AccessToken != "no-token")
      authTokenService.SetAccessToken(response, result);

  return Results.Ok(new { result.UserId, result.Role, MustSetPassword = result.AccessToken == "no-token" });
  ```

  The panel reads `accessToken === "no-token"` today; switch it to `mustSetPassword` with that
  change (`features/auth/api/schemas.ts`).
- Whoever knows the e-mail of a new account can choose its password before its owner does. An
  invitation e-mail with a single-use link closes that.
- `LoginByAdminPanel` compares `Email` as typed (case-sensitive); `NormalizedEmail` with
  `ToUpperInvariant()` accepts `Anna@…` for `anna@…`.
- `ClearAccessToken` calls `Cookies.Delete` without the `Secure`, `SameSite` and `Path` used in
  `SetAccessToken`; some browsers then keep the cookie.
- The storefront's `/api/auth/login` sets a cookie with the same name on the same API: signing in
  to the shop as a customer in the same browser replaces the admin's cookie. A separate name
  (`admin_access_token`) avoids it.

## Supplier accounts

A Staff account with a `SupplierId` works for that supplier only. Its JWT carries a `supplier_id`
claim and `/api/users/me` answers `supplierId`. The panel shows it the dashboard, orders, products,
stock, returns and its supplier's users, refuses the other screens, and adds `?supplierId=` to
these lists (`SUPPLIER_SCOPED` in `shared/api/client.ts`):

`/api/admin/dashboard`, `/api/admin/counts`, `/api/admin/stock/low`, `/api/orders/get-total-by-day`,
`/api/orders/get-number-order`, `/api/admin/orders`, `/api/admin/orders/tabs`,
`/api/orders/all_orders`, `/api/products`, `/api/stock`, `/api/returns/all_returns`, `/api/users`.

The parameter alone keeps nothing private: the API checks it against the token
(`ResolveSupplierScope`: a supplier's account gets 403 for no or another `supplierId`; the shop team
may pass any). Backend changes, not committed yet:

- The seven shipped lists above filter by supplier: products by `Product.SupplierId`; orders,
  sales of the day (its own lines only) and returns through the order lines' products; stock by the
  variant's product; users by `User.SupplierId`. `all_orders`, `get-total-by-day` and
  `get-number-order` now need `Policies.Staff` (they were open to any signed-in customer, or anyone).
- `Policies.ShopTeam` (Staff or Admin without `supplier_id`) on suppliers, coupons, categories,
  brands and age ranges changes, purchase orders, vouchers, shipping methods, payments, review
  moderation, shipments and file deletion.
- Customers' records (addresses, children, wishlists, gift lists, vouchers, users by id): the
  owner-or-staff check lets in the shop team only.
- Orders (`/{id}`, history, status) and returns (`/{id}`, by order, status): a supplier's account
  only for orders holding at least one of its products. Product changes (settings, translations,
  variants, images) and a variant's stock: its own products only.
- Creating a product records its supplier: always the account's own for a supplier, the optional
  `supplierId` of `CreateProductRequestDto` for the shop team. Until then no product had one, so a
  supplier's lists stay empty for products created earlier.

Still needed:

- The pending `/api/admin/*` routes listed above must apply `ResolveSupplierScope` too when they
  are built.
- A token issued before this change has no `supplier_id`: a supplier signed in then keeps the shop
  team's access until it signs in again (or the token expires).
- Order details show the whole order (other suppliers' lines, the customer's address); decide
  whether a supplier should only see its own lines.

## Navigation and dashboard

- `GET /api/admin/counts` → `{ stockAlerts, returnsToHandle }` (the sidebar badges besides orders).
- `GET /api/orders/get-number-order` (shipped, used by the orders badge of the sidebar): the number of `Placed` orders (`Policies.Staff` now, scoped for suppliers). Shipped in the backend but not yet in `schema.d.ts`, so it is typed in `pending.ts` until the next `pnpm api:gen`.
- `GET /api/admin/dashboard?language=` → today's sales, the trend against the same weekday last week, orders today and to prepare, average basket over N days, active birth lists and new ones this week, sales for the last 7 days (`features/dashboard/api/schemas.ts`).
- `GET /api/orders/get-total-by-day` (shipped, used by today's sales; `Policies.Staff` now). It compares `CreatedAt.Date` with the day, so with UTC timestamps orders placed between midnight and 01:00/02:00 Swiss time count for the day before.
- `GET /api/admin/stock/low?language=` → variants at or under their reorder level, with the number of customers waiting for a stock alert.

- `GET /api/admin/search?q=` → orders, customers and products in one search (the dashboard search box only jumps to an order number or searches customers until then).

## Supplier administrators

The Supplier screen uses the existing `GET /api/suppliers` and `POST /api/suppliers`. Users lists accounts through `GET /api/users`. "Ajouter un utilisateur" calls `POST /api/users/create-user` (Admin), which creates a Staff account without a password (tied to a supplier when `supplierId` is set): the person chooses it at their first sign-in (see "First sign-in"). `CreateUser` ignores `password`, but `RegisterUserRequestDto` still requires it, so the panel sends `""`, with `marketingConsent: false`. The route is shipped in the backend but not yet in `schema.d.ts`, so it is typed in `pending.ts` until the next `pnpm api:gen`.

## Stock

The Stock screen (`/stock`) uses the shipped `GET /api/stock?language&view=tous|bas|epuises&q&sort=product|available|reorder-asc|desc&page&pageSize` for the list, and per variant `/api/variants/{variantId}/stock`, `/stock/adjustments` and `/stock/movements` behind its "Ajuster" button. Nothing missing.

## Orders

- `GET /api/orders/all_orders` (shipped, used by the orders screen; `Policies.Staff` now). Same UTC caveat on the period as above.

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
