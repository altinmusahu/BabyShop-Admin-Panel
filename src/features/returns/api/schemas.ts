import { z } from 'zod';

export const returnStatuses = [
  'Requested',
  'Approved',
  'Rejected',
  'Received',
  'Completed',
] as const;
export type ReturnStatus = (typeof returnStatuses)[number];

export const returnResolutions = ['Refund', 'StoreCredit', 'Exchange'] as const;

export const returnReasons = [
  'TooSmall',
  'TooLarge',
  'Damaged',
  'WrongItem',
  'NotAsDescribed',
  'ChangedMind',
  'Other',
] as const;

/** `ReturnListItemResponseDto`, one row of `GET /api/returns/all_returns`. */
export const returnListItemSchema = z.object({
  id: z.string(),
  number: z.number().int(),
  orderId: z.string(),
  orderNumber: z.number().int(),
  customerName: z.string().nullable(),
  email: z.string(),
  status: z.enum(returnStatuses),
  resolution: z.enum(returnResolutions),
  itemCount: z.number().int(),
  approvedAmount: z.number().nullable(),
  createdAt: z.string(),
});

export const returnPageSchema = z.object({
  items: z.array(returnListItemSchema),
  page: z.number().int(),
  pageSize: z.number().int(),
  totalCount: z.number().int(),
});

/** `ReturnRequestResponseDto` (`GET /api/returns/{id}`). */
export const returnDetailSchema = z.object({
  id: z.string(),
  number: z.number().int(),
  orderId: z.string(),
  status: z.enum(returnStatuses),
  resolution: z.enum(returnResolutions),
  customerComment: z.string().nullable(),
  staffNote: z.string().nullable(),
  approvedAmount: z.number().nullable(),
  storeCreditVoucherId: z.string().nullable(),
  receivedAt: z.string().nullable(),
  createdAt: z.string(),
  items: z.array(
    z.object({
      id: z.string(),
      orderItemId: z.string(),
      quantity: z.number().int(),
      reason: z.enum(returnReasons),
      restock: z.boolean(),
    }),
  ),
});

/** What the return dialog needs of `OrderResponseDto` (`GET /api/orders/{id}`). */
export const returnOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.number().int(),
  email: z.string(),
  shippingAddress: z.object({ firstName: z.string(), lastName: z.string() }),
  items: z.array(
    z.object({
      id: z.string(),
      productName: z.string(),
      variantName: z.string().nullable(),
      sku: z.string(),
      quantity: z.number().int(),
      lineTotal: z.number(),
    }),
  ),
});

export type ReturnListItem = z.output<typeof returnListItemSchema>;
export type ReturnDetail = z.output<typeof returnDetailSchema>;
export type ReturnOrder = z.output<typeof returnOrderSchema>;
