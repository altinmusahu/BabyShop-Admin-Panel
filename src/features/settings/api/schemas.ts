import { z } from 'zod';

/**
 * Settings of shop.babyin.ch, one section per screen of "Paramètres". Every amount is CHF, VAT
 * included. Fields marked read-only come from the API (connections, counters) and are never sent.
 */

export const shopStatuses = ['Open', 'ComingSoon', 'Maintenance'] as const;
export const shopLanguages = ['fr', 'de', 'en', 'it'] as const;

export const shopSettingsSchema = z.object({
  status: z.enum(shopStatuses),
  name: z.string(),
  domain: z.string(),
  /** Read-only. */
  sslActive: z.boolean(),
  /** Read-only: changed through the upload routes. */
  logoUrl: z.string().nullable(),
  iconUrl: z.string().nullable(),
  /** Read-only: the brand colours, as `#5A43E6`. */
  colors: z.object({ button: z.string(), heart: z.string(), sun: z.string() }),
  company: z.object({
    legalName: z.string(),
    ideNumber: z.string(),
    street: z.string(),
    postalCode: z.string(),
    city: z.string(),
    shippingAddress: z.string(),
  }),
  support: z.object({
    email: z.string(),
    phone: z.string(),
    whatsapp: z.string(),
    hours: z.string(),
  }),
  languages: z.array(z.enum(shopLanguages)),
  defaultLanguage: z.enum(shopLanguages),
  currency: z.string(),
  timeZone: z.string(),
  numberFormat: z.string(),
  roundToFiveCents: z.boolean(),
  detectBrowserLanguage: z.boolean(),
});

export const paymentMethodKinds = [
  'Twint',
  'Card',
  'Wallets',
  'PostFinance',
  'Invoice',
  'GiftCard',
] as const;
export const captureModes = ['OnShipment', 'OnOrder'] as const;

export const paymentsSettingsSchema = z.object({
  /** Read-only: the Stripe connection. */
  stripe: z.object({
    connected: z.boolean(),
    accountName: z.string().nullable(),
    /** Masked: `CH•• •••• •••• •••• 1234`. */
    payoutAccount: z.string().nullable(),
    dashboardUrl: z.string().nullable(),
  }),
  testMode: z.boolean(),
  /** In the order shown at checkout. */
  methods: z.array(
    z.object({
      kind: z.enum(paymentMethodKinds),
      enabled: z.boolean(),
      /** Read-only: a contract or a provider is still missing. */
      configured: z.boolean(),
    }),
  ),
  capture: z.enum(captureModes),
  autoCancelUnpaid: z.boolean(),
  /** Read-only. */
  autoCancelMinutes: z.number().int(),
  refundOnReceipt: z.boolean(),
  offerVoucher: z.boolean(),
  manualReviewAbove: z.number().nullable(),
  refundDelayDays: z.number().int(),
});

export const shippingDays = ['MonFri', 'MonSat'] as const;
export const labelFormats = ['A6', 'A5', 'A4'] as const;
export const returnCosts = ['Free', 'Paid'] as const;

export const shippingSettingsSchema = z.object({
  /** ISO codes (`CH`, `LI`, `DE`…), in the order shown. */
  countries: z.array(z.object({ code: z.string(), enabled: z.boolean() })),
  methods: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      delay: z.string(),
      enabled: z.boolean(),
      price: z.number(),
      freeFrom: z.number().nullable(),
    }),
  ),
  /** `14:00`, shop time. */
  cutoffTime: z.string(),
  shippingDays: z.enum(shippingDays),
  /** Free text shown in a banner: `24.12 – 02.01`. */
  nextClosure: z.string(),
  showDeliveredTomorrow: z.boolean(),
  /** Read-only: the La Poste business account. */
  laPoste: z.object({ connected: z.boolean(), licenseNumber: z.string().nullable() }),
  labelFormat: z.enum(labelFormats),
  defaultParcelWeightKg: z.number(),
  sendTrackingNumber: z.boolean(),
  giftWrapPrice: z.number(),
  giftMessageMaxLength: z.number().int(),
  hidePricesOnGiftSlip: z.boolean(),
  returnWindowDays: z.number().int(),
  returnCost: z.enum(returnCosts),
  excludedItems: z.string(),
  freeSizeExchange: z.boolean(),
  /** 60 days instead of 30 for orders from a birth list. */
  extendedReturnForBirthLists: z.boolean(),
});

export const vatMethods = ['Effective', 'NetTaxRate'] as const;
export const accountingProviders = ['Bexio', 'Abacus', 'Csv'] as const;

export const vatSettingsSchema = z.object({
  registered: z.boolean(),
  vatNumber: z.string(),
  method: z.enum(vatMethods),
  /** Percentages: `8.1`. */
  normalRate: z.number(),
  reducedRate: z.number(),
  /** Read-only: `2024-01-01`. */
  ratesSince: z.string(),
  normalCategories: z.array(z.string()),
  reducedCategories: z.array(z.string()),
  invoiceNumberFormat: z.string(),
  /** Read-only. */
  nextInvoiceNumber: z.string(),
  invoiceFooter: z.string(),
  /** Read-only: a sample PDF with the current settings. */
  invoiceSampleUrl: z.string().nullable(),
  qrInvoice: z.boolean(),
  qrIban: z.string(),
  accounting: z.enum(accountingProviders),
  accountantEmail: z.string(),
  retentionYears: z.number().int(),
});

export const listVisibilities = ['LinkOnly', 'Public', 'Private'] as const;
export const parentUpdates = ['EachGift', 'Daily', 'Weekly', 'Never'] as const;
export const unmetGoalRules = ['ParentVoucher', 'RefundGuests'] as const;

export const birthListSettingsSchema = z.object({
  enabled: z.boolean(),
  defaultVisibility: z.enum(listVisibilities),
  reservationHours: z.number().int(),
  closeAfterMonths: z.number().int(),
  parentUpdates: z.enum(parentUpdates),
  groupedDelivery: z.boolean(),
  minContribution: z.number(),
  unmetGoal: z.enum(unmetGoalRules),
  showContributorNames: z.boolean(),
  completionDiscountPercent: z.number(),
  completionValidMonths: z.number().int(),
  /** Read-only: `NAISSANCE-XXXX`. */
  completionCodePattern: z.string(),
  oneCodePerOrder: z.boolean(),
  excludeGiftCardsAndDiscounted: z.boolean(),
});

export const orderEmailKinds = [
  'OrderConfirmation',
  'OrderShipped',
  'OrderDelivered',
  'ReturnReceived',
  'PasswordReset',
  'BirthListGift',
] as const;
export const reminderEmailKinds = [
  'AbandonedCart',
  'ReviewRequest',
  'MonthlyTips',
  'BackInStock',
  'BabyBirthday',
] as const;
export const teamAlertKinds = [
  'NewOrder',
  'LowStock',
  'ReturnRequest',
  'CustomerMessage',
  'DailySummary',
] as const;
export const teamRoles = ['Owner', 'Admin', 'Preparation', 'Support', 'Accounting'] as const;

export const emailSettingsSchema = z.object({
  senderName: z.string(),
  fromAddress: z.string(),
  replyTo: z.string(),
  /** Read-only: SPF and DKIM found for the sending domain. */
  domainVerified: z.boolean(),
  orderEmails: z.array(z.object({ kind: z.enum(orderEmailKinds), enabled: z.boolean() })),
  /** `delay`: hours for a forgotten basket, days for the others, `null` when it has none. */
  reminderEmails: z.array(
    z.object({
      kind: z.enum(reminderEmailKinds),
      enabled: z.boolean(),
      delay: z.number().int().nullable(),
    }),
  ),
  teamAlerts: z.array(
    z.object({
      kind: z.enum(teamAlertKinds),
      enabled: z.boolean(),
      email: z.boolean(),
      push: z.boolean(),
      recipient: z.enum(teamRoles),
    }),
  ),
  /** Read-only. */
  lowStockThreshold: z.number().int(),
  dailySummaryHour: z.number().int(),
});

export const adminSignInMethods = ['PasswordOrGoogle', 'Password'] as const;

export const securitySettingsSchema = z.object({
  requireTwoFactor: z.boolean(),
  autoSignOut: z.boolean(),
  inactivityMinutes: z.number().int(),
  adminSignIn: z.enum(adminSignInMethods),
});

export const integrationKeys = [
  'Stripe',
  'LaPoste',
  'Bexio',
  'Babyin',
  'Newsletter',
  'Analytics',
  'GoogleShopping',
  'InstagramShopping',
  'Api',
] as const;
export const integrationStatuses = ['Connected', 'ToConnect', 'ToChoose', 'Inactive'] as const;
export const inactiveAccountRules = [
  'Anonymize2Years',
  'Anonymize3Years',
  'Anonymize5Years',
] as const;

export const integrationsSettingsSchema = z.object({
  /** Read-only. */
  apps: z.array(
    z.object({
      key: z.enum(integrationKeys),
      status: z.enum(integrationStatuses),
      /** API & webhooks only. */
      keyCount: z.number().int().nullable(),
    }),
  ),
  marketingCookies: z.boolean(),
  rejectAllAsVisible: z.boolean(),
  inactiveAccounts: z.enum(inactiveAccountRules),
  dataHosting: z.string(),
  /** Read-only: export or deletion requests waiting. */
  pendingDataRequests: z.number().int(),
  selfServiceExport: z.boolean(),
  /** Read-only. */
  privacyPolicyUrl: z.string(),
  processors: z.array(z.string()),
});

/** Each section's schema, by the `{section}` of `/api/admin/settings/{section}`. */
export const sectionSchemas = {
  // shop: shopSettingsSchema,
  payments: paymentsSettingsSchema,
  shipping: shippingSettingsSchema,
  vat: vatSettingsSchema,
  'birth-lists': birthListSettingsSchema,
  emails: emailSettingsSchema,
  security: securitySettingsSchema,
  integrations: integrationsSettingsSchema,
};

export type SettingsSection = keyof typeof sectionSchemas;
export type SectionSettings<S extends SettingsSection> = z.output<(typeof sectionSchemas)[S]>;

// export type ShopSettings = SectionSettings<'shop'>;
export type PaymentsSettings = SectionSettings<'payments'>;
export type ShippingSettings = SectionSettings<'shipping'>;
export type VatSettings = SectionSettings<'vat'>;
export type BirthListSettings = SectionSettings<'birth-lists'>;
export type EmailSettings = SectionSettings<'emails'>;
export type IntegrationsSettings = SectionSettings<'integrations'>;
export type TeamRole = (typeof teamRoles)[number];
export type IntegrationKey = (typeof integrationKeys)[number];

export const teamMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(teamRoles),
  status: z.enum(['Active', 'Invited']),
  twoFactorEnabled: z.boolean(),
  lastSignInAt: z.string().nullable(),
});
export const teamSchema = z.array(teamMemberSchema);
export type TeamMember = z.output<typeof teamMemberSchema>;

export const activitySchema = z.array(
  z.object({ id: z.string(), at: z.string(), text: z.string() }),
);
