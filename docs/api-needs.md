# What the back office needs from the API

The screens run on built-in sample data while `VITE_SAMPLE_DATA=true`. With `false` they call the
routes below, typed in `src/shared/api/pending.ts`. Response shapes are the Zod schemas in each
feature's `api/schemas.ts`. All routes are for Staff or Admin (`Policies.Staff`), all amounts are
CHF, VAT included, and computed by the API. Remove a line, and its entry in `pending.ts`, once the
backend ships the route.

## Navigation and dashboard

- `GET /api/admin/counts` → `{ stockAlerts, returnsToHandle }` (the sidebar badges; the orders badge comes from the tab counts).
- `GET /api/admin/dashboard?language=` → today's sales, the trend against the same weekday last week, orders today and to prepare, average basket over N days, active birth lists and new ones this week, sales for the last 7 days (`features/dashboard/api/schemas.ts`).
- `GET /api/admin/stock/low?language=` → variants at or under their reorder level, with the number of customers waiting for a stock alert.
- `GET /api/admin/search?q=` → orders, customers and products in one search (the dashboard search box only jumps to an order number or searches customers until then).

## Orders

- `GET /api/admin/orders?view=a-preparer|expediees|livrees|retours|toutes&page&pageSize&language` → a page of orders with the customer's first and last name, city, item count, delivery method, payment method, fulfilment and tags (`Gift`, `BirthList`). The existing `GET /api/orders` has none of these fields and no fulfilment filter.
- `GET /api/admin/orders/tabs` → the count of each tab (`null` where none is shown).
- `GET /api/admin/orders/{id}?language=` → the list fields plus e-mail, street, postal code, lines (product, variant label, quantity), coupon code, free shipping, internal notes.
- `POST /api/admin/orders/{id}/shipped` → 204. Creates the shipment and moves the order to "Expédiées".
- `POST /api/admin/orders/{id}/notes` `{ text }` → 204. Internal note, never shown to the customer.
- `POST /api/admin/orders/labels` `{ orderIds }` → one PDF of La Poste labels.
- `POST /api/admin/orders/delivery-notes` `{ orderIds }` → one PDF of delivery notes.

## Products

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

Production calls the API from another origin, so the backend has to allow the admin's domain. In
`../BabyShop-Backend/Ordermanagement.Api/Program.cs`:

```csharp
// after builder.Services.AddBabyShopAuthentication(...)
const string AdminCors = "Admin";
builder.Services.AddCors(options => options.AddPolicy(AdminCors, policy => policy
    .WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
    .WithHeaders("Authorization", "Content-Type", "Accept-Language")
    .WithMethods("GET", "POST", "PUT", "PATCH", "DELETE")));

// in the pipeline, after app.UseHttpsRedirection() and before app.UseAuthentication()
app.UseCors(AdminCors);
```

Then on the API's Railway service: `Cors__AllowedOrigins__0=https://<admin>.up.railway.app` and
`Cors__AllowedOrigins__1=https://admin.babyin.ch`.
