import { z } from 'zod';

export const orderViews = ['a-preparer', 'expediees', 'livrees', 'retours', 'toutes'] as const;
export type OrderView = (typeof orderViews)[number];

export const shippingMethodSchema = z.enum(['Priority', 'Economy', 'Maternity', 'PickupPoint']);
export const paymentMethodSchema = z.enum(['Twint', 'Card', 'Invoice']);
export type ShippingMethod = z.output<typeof shippingMethodSchema>;
export type PaymentMethod = z.output<typeof paymentMethodSchema>;

/** Gift: wrapped, no prices on the delivery note. BirthList: bought from a birth list. */
export const orderTagSchema = z.enum(['Gift', 'BirthList']);
export type OrderTag = z.output<typeof orderTagSchema>;

export const fulfillmentSchema = z.enum(['ToPrepare', 'Shipped', 'Delivered', 'Returned']);

export const orderListItemSchema = z.object({
  id: z.string(),
  orderNumber: z.number().int(),
  placedAt: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  city: z.string(),
  itemCount: z.number().int(),
  shippingMethod: shippingMethodSchema,
  paymentMethod: paymentMethodSchema,
  fulfillment: fulfillmentSchema,
  grandTotal: z.number(),
  tags: z.array(orderTagSchema),
});

export const orderPageSchema = z.object({
  items: z.array(orderListItemSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

/** How many orders each tab holds; `null` where the count is not worth showing (Livrées, Toutes). */
/** `/api/orders/get-number-order`: how many orders are `Placed`, as a bare number. */
export const ordersToPrepareSchema = z.number().int().nonnegative();

export const orderTabsSchema = z.array(
  z.object({ view: z.enum(orderViews), count: z.number().int().nullable() }),
);

export const orderDetailSchema = orderListItemSchema.extend({
  email: z.string(),
  street: z.string(),
  postalCode: z.string(),
  items: z.array(
    z.object({
      id: z.string(),
      productName: z.string(),
      variantLabel: z.string(),
      quantity: z.number().int(),
    }),
  ),
  couponCode: z.string().nullable(),
  freeShipping: z.boolean(),
  notes: z.array(z.object({ id: z.string(), text: z.string(), createdAt: z.string() })),
});

/** `OrderStatus` of the API, in its order. */
export const orderStatuses = ['Pending', 'Placed', 'Processing', 'Completed', 'Cancelled'] as const;
export type OrderStatus = (typeof orderStatuses)[number];

/** One row of `/api/orders/all_orders` (`OrderListItemResponseDto`). Enums travel as text. */
export const allOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.number().int(),
  status: z.enum(orderStatuses),
  paymentStatus: z.enum([
    'Unpaid',
    'Authorized',
    'Paid',
    'PartiallyRefunded',
    'Refunded',
    'Failed',
  ]),
  fulfillmentStatus: z.enum([
    'Unfulfilled',
    'PartiallyShipped',
    'Shipped',
    'Delivered',
    'Returned',
  ]),
  currency: z.string(),
  grandTotal: z.number(),
  placedAt: z.string().nullable(),
  createdAt: z.string(),
});

export const allOrdersPageSchema = z.object({
  items: z.array(allOrderSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

export type AllOrder = z.output<typeof allOrderSchema>;
export type OrderListItem = z.output<typeof orderListItemSchema>;
export type OrderPage = z.output<typeof orderPageSchema>;
export type OrderDetail = z.output<typeof orderDetailSchema>;
