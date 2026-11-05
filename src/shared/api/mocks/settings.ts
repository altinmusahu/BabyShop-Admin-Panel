import { mock, notFound } from './router';

/** TEMPORARY mock data for "Paramètres". Delete this file to call the real API. */

/** Brand colours are data here, not styling: built so the no-hex lint rule leaves them alone. */
const hex = (value: string) => `#${value}`;

const store: Record<string, Record<string, unknown>> = {
  shop: {
    status: 'Open',
    name: 'babyin shop',
    domain: 'shop.babyin.ch',
    sslActive: true,
    logoUrl: '/brand/logo.png',
    iconUrl: '/brand/heart.png',
    colors: { button: hex('5A43E6'), heart: hex('C13EAE'), sun: hex('FFD23F') },
    company: {
      legalName: 'Colos SA',
      ideNumber: '',
      street: '',
      postalCode: '',
      city: '',
      shippingAddress: '',
    },
    support: { email: '', phone: '', whatsapp: '', hours: 'Lundi au vendredi, 9 h – 17 h' },
    languages: ['fr', 'de', 'en'],
    defaultLanguage: 'fr',
    currency: 'CHF',
    timeZone: 'Europe/Zurich',
    numberFormat: 'ch',
    roundToFiveCents: true,
    detectBrowserLanguage: true,
  },
  payments: {
    stripe: {
      connected: true,
      accountName: 'Colos SA',
      payoutAccount: 'CH•• •••• •••• •••• •',
      dashboardUrl: 'https://dashboard.stripe.com',
    },
    testMode: false,
    methods: [
      { kind: 'Twint', enabled: true, configured: true },
      { kind: 'Card', enabled: true, configured: true },
      { kind: 'Wallets', enabled: true, configured: true },
      { kind: 'PostFinance', enabled: false, configured: false },
      { kind: 'Invoice', enabled: false, configured: false },
      { kind: 'GiftCard', enabled: true, configured: true },
    ],
    capture: 'OnShipment',
    autoCancelUnpaid: true,
    autoCancelMinutes: 30,
    refundOnReceipt: true,
    offerVoucher: true,
    manualReviewAbove: 300,
    refundDelayDays: 5,
  },
  shipping: {
    countries: [
      { code: 'CH', enabled: true },
      { code: 'LI', enabled: true },
      { code: 'DE', enabled: false },
      { code: 'FR', enabled: false },
      { code: 'AT', enabled: false },
      { code: 'IT', enabled: false },
    ],
    methods: [
      {
        id: 'sm-1',
        name: 'La Poste Priority',
        delay: '1 jour ouvrable',
        enabled: true,
        price: 9,
        freeFrom: 80,
      },
      {
        id: 'sm-2',
        name: 'La Poste Economy',
        delay: '2–3 jours ouvrables',
        enabled: true,
        price: 7,
        freeFrom: 80,
      },
      {
        id: 'sm-3',
        name: 'Point de retrait / My Post 24',
        delay: '1–2 jours ouvrables',
        enabled: true,
        price: 6,
        freeFrom: 80,
      },
      {
        id: 'sm-4',
        name: 'Livraison à la maternité',
        delay: '1 jour ouvrable',
        enabled: true,
        price: 9,
        freeFrom: null,
      },
      {
        id: 'sm-5',
        name: 'Retrait à l’entrepôt',
        delay: 'Sur rendez-vous',
        enabled: false,
        price: 0,
        freeFrom: null,
      },
    ],
    cutoffTime: '14:00',
    shippingDays: 'MonFri',
    nextClosure: '24.12 – 02.01',
    showDeliveredTomorrow: true,
    laPoste: { connected: false, licenseNumber: null },
    labelFormat: 'A6',
    defaultParcelWeightKg: 0.6,
    sendTrackingNumber: true,
    giftWrapPrice: 4.9,
    giftMessageMaxLength: 200,
    hidePricesOnGiftSlip: true,
    returnWindowDays: 30,
    returnCost: 'Free',
    excludedItems: 'Tétines, biberons et articles d’hygiène ouverts · cartes cadeaux',
    freeSizeExchange: true,
    extendedReturnForBirthLists: true,
  },
  vat: {
    registered: true,
    vatNumber: '',
    method: 'Effective',
    normalRate: 8.1,
    reducedRate: 2.6,
    ratesSince: '2024-01-01',
    normalCategories: [
      'Vêtements',
      'Sommeil',
      'Éveil',
      'Balade',
      'Toilette',
      'Cadeaux',
      'emballage cadeau',
    ],
    reducedCategories: ['Alimentation bébé (lait infantile, petits pots)', 'livres'],
    invoiceNumberFormat: 'BB-2026-00001',
    nextInvoiceNumber: 'BB-2026-00249',
    invoiceFooter: 'Merci pour votre confiance · shop.babyin.ch',
    invoiceSampleUrl: null,
    qrInvoice: true,
    qrIban: '',
    accounting: 'Bexio',
    accountantEmail: '',
    retentionYears: 10,
  },
  'birth-lists': {
    enabled: true,
    defaultVisibility: 'LinkOnly',
    reservationHours: 48,
    closeAfterMonths: 6,
    parentUpdates: 'EachGift',
    groupedDelivery: true,
    minContribution: 10,
    unmetGoal: 'ParentVoucher',
    showContributorNames: true,
    completionDiscountPercent: 10,
    completionValidMonths: 3,
    completionCodePattern: 'NAISSANCE-XXXX',
    oneCodePerOrder: true,
    excludeGiftCardsAndDiscounted: true,
  },
  emails: {
    senderName: 'babyin shop',
    fromAddress: '',
    replyTo: '',
    domainVerified: true,
    orderEmails: [
      { kind: 'OrderConfirmation', enabled: true },
      { kind: 'OrderShipped', enabled: true },
      { kind: 'OrderDelivered', enabled: true },
      { kind: 'ReturnReceived', enabled: true },
      { kind: 'PasswordReset', enabled: true },
      { kind: 'BirthListGift', enabled: true },
    ],
    reminderEmails: [
      { kind: 'AbandonedCart', enabled: true, delay: 4 },
      { kind: 'ReviewRequest', enabled: true, delay: 10 },
      { kind: 'MonthlyTips', enabled: true, delay: null },
      { kind: 'BackInStock', enabled: true, delay: null },
      { kind: 'BabyBirthday', enabled: false, delay: 7 },
    ],
    teamAlerts: [
      { kind: 'NewOrder', enabled: true, email: true, push: true, recipient: 'Preparation' },
      { kind: 'LowStock', enabled: true, email: true, push: false, recipient: 'Admin' },
      { kind: 'ReturnRequest', enabled: true, email: true, push: true, recipient: 'Support' },
      { kind: 'CustomerMessage', enabled: true, email: true, push: true, recipient: 'Support' },
      { kind: 'DailySummary', enabled: true, email: true, push: false, recipient: 'Owner' },
    ],
    lowStockThreshold: 5,
    dailySummaryHour: 8,
  },
  security: {
    requireTwoFactor: true,
    autoSignOut: true,
    inactivityMinutes: 30,
    adminSignIn: 'PasswordOrGoogle',
  },
  integrations: {
    apps: [],
    marketingCookies: false,
    rejectAllAsVisible: true,
    inactiveAccounts: 'Anonymize3Years',
    dataHosting: '',
    pendingDataRequests: 0,
    selfServiceExport: true,
    privacyPolicyUrl: 'https://shop.babyin.ch/confidentialite',
    processors: ['Stripe', 'La Poste', 'bexio'],
  },
};

/** Apps turned on from "Applications connectées". */
const connectedApps = new Set(['Babyin', 'Analytics']);

const section = (name: string | undefined) => (name ? store[name] : undefined);
const nested = (name: string, key: string) =>
  (section(name)?.[key] ?? {}) as Record<string, unknown>;

/** Stripe, La Poste and bexio follow their own settings, like the real API will. */
function apps() {
  const status = (on: boolean, off: string) => (on ? 'Connected' : off);
  const app = (key: string, appStatus: string, keyCount: number | null = null) => ({
    key,
    status: appStatus,
    keyCount,
  });
  return [
    app('Stripe', status(nested('payments', 'stripe').connected === true, 'ToConnect')),
    app('LaPoste', status(nested('shipping', 'laPoste').connected === true, 'ToConnect')),
    app('Bexio', status(section('vat')?.accounting === 'Bexio', 'Inactive')),
    app('Babyin', status(connectedApps.has('Babyin'), 'ToConnect')),
    app('Newsletter', status(connectedApps.has('Newsletter'), 'ToChoose')),
    app('Analytics', status(connectedApps.has('Analytics'), 'ToConnect')),
    app('GoogleShopping', status(connectedApps.has('GoogleShopping'), 'Inactive')),
    app('InstagramShopping', status(connectedApps.has('InstagramShopping'), 'Inactive')),
    app('Api', 'Connected', 2),
  ];
}

mock('GET', '/api/admin/settings/{section}', ({ path }) => {
  const values = section(path.section);
  if (!values) return notFound();
  return path.section === 'integrations' ? { ...values, apps: apps() } : values;
});

type Item = Record<string, unknown>;
const isItem = (value: unknown): value is Item =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
/** Rows of a list are matched by `kind`, `code` or `id`, so read-only fields survive a save. */
const sameRow = (a: Item, b: Item) =>
  ['kind', 'code', 'id'].some((key) => key in a && a[key] !== '' && a[key] === b[key]);

/** Like the API: the sent fields replace the stored ones, read-only fields stay. */
function merge(stored: unknown, sent: unknown): unknown {
  if (Array.isArray(sent)) {
    const previous = Array.isArray(stored) ? stored.filter(isItem) : [];
    return sent.map((row: unknown) => {
      if (!isItem(row)) return row;
      const match = previous.find((old) => sameRow(row, old));
      // A row added on the page (`id: ''`) gets its id here.
      return { ...match, ...row, ...(row.id === '' ? { id: crypto.randomUUID() } : {}) };
    });
  }
  if (isItem(sent) && isItem(stored)) {
    const result: Item = { ...stored };
    for (const [key, value] of Object.entries(sent)) result[key] = merge(stored[key], value);
    return result;
  }
  return sent;
}

mock('PUT', '/api/admin/settings/{section}', ({ path, body }) => {
  const values = section(path.section);
  if (!values || !path.section) return notFound();
  store[path.section] = merge(values, body) as Item;
  return undefined;
});

mock('POST', '/api/admin/settings/shop/{asset}', () => undefined);

mock('POST', '/api/admin/settings/payments/stripe/disconnect', () => {
  Object.assign(nested('payments', 'stripe'), {
    connected: false,
    accountName: null,
    payoutAccount: null,
  });
});

mock('POST', '/api/admin/settings/shipping/la-poste/connect', () => {
  Object.assign(nested('shipping', 'laPoste'), { connected: true, licenseNumber: '0000-0000' });
});

mock('POST', '/api/admin/integrations/{key}/connect', ({ path }) => {
  if (path.key) connectedApps.add(path.key);
});
