import type { CustomersQuery } from '@/shared/api/keys';
import type { z } from 'zod';
import type { customerSchema } from './schemas';

type SampleCustomer = z.input<typeof customerSchema>;

/** Who subscribed to the newsletter (not part of the list rows). */
const newsletterIds = new Set(['cus-1', 'cus-2', 'cus-5']);

/** Built-in sample customers (`VITE_SAMPLE_DATA=true`). */
const customers: SampleCustomer[] = [
  {
    id: 'cus-1',
    firstName: 'Sara',
    lastName: 'Meier',
    email: 'sara.meier@exemple.ch',
    postalCode: '1003',
    city: 'Lausanne',
    stage: { kind: 'due', dueDate: '2027-02-14' },
    orderCount: 4,
    totalSpent: 254.68,
    birthListProgress: 0.62,
    language: 'fr',
  },
  {
    id: 'cus-2',
    firstName: 'Lena',
    lastName: 'Müller',
    email: 'lena.mueller@beispiel.ch',
    postalCode: '8001',
    city: 'Zürich',
    stage: { kind: 'baby', months: 3 },
    orderCount: 2,
    totalSpent: 118.3,
    birthListProgress: null,
    language: 'de',
  },
  {
    id: 'cus-3',
    firstName: 'Léa',
    lastName: 'Rochat',
    email: 'lea.rochat@exemple.ch',
    postalCode: '1205',
    city: 'Genève',
    stage: { kind: 'gift' },
    orderCount: 1,
    totalSpent: 89,
    birthListProgress: null,
    language: 'fr',
  },
  {
    id: 'cus-4',
    firstName: 'Mia',
    lastName: 'Huber',
    email: 'mia.huber@beispiel.ch',
    postalCode: '3011',
    city: 'Bern',
    stage: { kind: 'due', dueDate: '2026-12-02' },
    orderCount: 3,
    totalSpent: 171.6,
    birthListProgress: 0.88,
    language: 'de',
  },
  {
    id: 'cus-5',
    firstName: 'Emma',
    lastName: 'Rossi',
    email: 'emma.rossi@example.ch',
    postalCode: '6900',
    city: 'Lugano',
    stage: { kind: 'baby', months: 9 },
    orderCount: 5,
    totalSpent: 302.4,
    birthListProgress: null,
    language: 'en',
  },
];

const inSegment: Record<string, (customer: SampleCustomer) => boolean> = {
  attendent: (customer) => customer.stage.kind === 'due',
  liste: (customer) => customer.birthListProgress !== null,
  newsletter: (customer) => newsletterIds.has(customer.id),
};

const sorters: Record<string, (a: SampleCustomer, b: SampleCustomer) => number> = {
  name: (a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`),
  orders: (a, b) => a.orderCount - b.orderCount,
  spent: (a, b) => a.totalSpent - b.totalSpent,
};

/** What the API does with the query: filter, search, sort and page. */
export function sampleCustomerPage({ segment, q, sort, page }: CustomersQuery, pageSize: number) {
  const needle = q.toLocaleLowerCase();
  const [key = '', direction] = sort.split('-');
  const sorter = sorters[key];

  const matching = customers
    .filter((customer) => inSegment[segment]?.(customer) ?? true)
    .filter((customer) =>
      [customer.firstName, customer.lastName, customer.email, customer.postalCode, customer.city]
        .join(' ')
        .toLocaleLowerCase()
        .includes(needle),
    )
    .sort((a, b) => (sorter ? sorter(a, b) * (direction === 'desc' ? -1 : 1) : 0));

  const start = (page - 1) * pageSize;
  return {
    items: matching.slice(start, start + pageSize),
    page,
    pageSize,
    totalCount: matching.length,
  };
}
