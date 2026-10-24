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
- `GET /api/orders/get-total-by-day?day=2026-10-24` → total of the paid orders that day, `null` when there are none. Shipped in the backend, waiting for `pnpm api:gen`. Today's sales on the dashboard use it (the day is the shop's date, Europe/Zurich). It has no `Policies.Staff` yet: any signed-in customer can read the shop's daily revenue. It compares `CreatedAt.Date` with the day, so if `CreatedAt` is stored in UTC, orders placed between midnight and 01:00/02:00 Swiss time count for the day before.
- `GET /api/admin/stock/low?language=` → variants at or under their reorder level, with the number of customers waiting for a stock alert.
- `GET /api/admin/search?q=` → orders, customers and products in one search (the dashboard search box only jumps to an order number or searches customers until then).

## Orders

- `GET /api/orders/all_orders?status=&startTime=&endTime=&page=&pageSize=` → every order, newest first (`PagedResponse<OrderListItemResponseDto>`). Shipped in the backend, waiting for `pnpm api:gen`. The orders screen uses it, the current month by default; it never sends `userId`. It has no `Policies.Staff` yet: any signed-in customer can list every order of the shop. The days are compared with `CreatedAt`, so with UTC timestamps an order placed just after midnight Swiss time counts for the day before.

- `GET /api/admin/orders?view=a-preparer|expediees|livrees|retours|toutes&page&pageSize&language` → a page of orders with the customer's first and last name, city, item count, delivery method, payment method, fulfilment and tags (`Gift`, `BirthList`). The existing `GET /api/orders` has none of these fields and no fulfilment filter.
- `GET /api/admin/orders/tabs` → the count of each tab (`null` where none is shown).
- `GET /api/admin/orders/{id}?language=` → the list fields plus e-mail, street, postal code, lines (product, variant label, quantity), coupon code, free shipping, internal notes.
- `POST /api/admin/orders/{id}/shipped` → 204. Creates the shipment and moves the order to "Expédiées".
- `POST /api/admin/orders/{id}/notes` `{ text }` → 204. Internal note, never shown to the customer.
- `POST /api/admin/orders/labels` `{ orderIds }` → one PDF of La Poste labels.
- `POST /api/admin/orders/delivery-notes` `{ orderIds }` → one PDF of delivery notes.

## Products

- `PUT /api/categories/edit-category` `{ categoryTranslationId, name, description, metaTitle, metaDescription }` and `DELETE /api/categories/delete-category?categoryId=` → 204. Shipped in the backend, waiting for `pnpm api:gen`. Edit changes one language; empty texts are sent as `""` because the DTO's strings are not nullable (`string?` would store `null` like creation does). Delete removes the category's translations in every language, but not the `Category` row itself, and does not check whether products still use it.
- `GET /api/admin/products?language&q&page&pageSize` → name in the language, category label, status, starting price, variant count, units available. Drafts included.
- `GET /api/admin/products/{id}` → every translation (`fr`, `de`, `en`, `it`; `null` when missing), price, compare-at price, VAT rate, age ranges, tags, slug, images (with `isPrimary`), variants with SKU, price, available and stock-alert count. Today's `GET /api/products/{id}` returns one language at a time.
- `PUT /api/admin/products/{id}` → 204. Saves the editor (`ProductInput` in `pending.ts`). The API has no product update today.
- `POST /api/admin/products/{id}/variants` `{ size, color, sku, price }`.
- `POST /api/admin/products/{id}/images`: a photo as `multipart/form-data` (`file`). Today the API takes only a URL.
- `GET /api/admin/categories?language=` → `{ id, label, parent }`.
- `GET /api/admin/age-ranges?language=` → `{ id, label }` with translated labels.

## Customers

- `GET /api/admin/customers?segment=tous|attendent|liste|newsletter&q&sort=name|orders|spent-asc|desc&page&pageSize` → name, e-mail, postal code, city, stage (`due` + date, `baby` + months, `gift`), order count, total spent, birth list progress (0–1 or `null`), language. The API has no user list today.

## CORS

In development Vite proxies `/api` to `API_URL`, so the cookie is first-party on `localhost` and no
CORS is involved. Production calls the API from another origin with the cookie, so the backend has
to allow the admin's domain **with credentials**. In
`../BabyShop-Backend/Ordermanagement.Api/Program.cs`:

```csharp
// after builder.Services.AddBabyShopAuthentication(...)
const string AdminCors = "Admin";
builder.Services.AddCors(options => options.AddPolicy(AdminCors, policy => policy
    .WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
    .WithHeaders("Content-Type", "Accept-Language")
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE")
    .AllowCredentials()));

// in the pipeline, after app.UseHttpsRedirection() and before app.UseAuthentication()
app.UseCors(AdminCors);
```

Then on the API's Railway service: `Cors__AllowedOrigins__0=https://<admin>.up.railway.app` and
`Cors__AllowedOrigins__1=https://admin.babyin.ch`.

`SameSite=Lax` cookies are not sent on cross-site `fetch`. `*.up.railway.app` is a public suffix,
so two Railway services are different sites: there the cookie needs `SameSite=None` (it is already
`Secure`). Serving both under `babyin.ch` (`admin.babyin.ch` and `api.babyin.ch`) makes them the
same site, and `Lax` works.
