import { mock, paginate } from './router';

/** TEMPORARY mock data for the customers. Delete this file to call the real API. */

const DAY_MS = 86_400_000;
const PEOPLE = [
  ['Léa', 'Favre', '1003', 'Lausanne', 'fr'],
  ['Noah', 'Müller', '8001', 'Zürich', 'de'],
  ['Chiara', 'Rossi', '6900', 'Lugano', 'it'],
  ['Emma', 'Meier', '3011', 'Bern', 'de'],
  ['Louis', 'Rochat', '1204', 'Genève', 'fr'],
  ['Olivia', 'Smith', '4051', 'Basel', 'en'],
  ['Luca', 'Bianchi', '6500', 'Bellinzona', 'it'],
  ['Zoé', 'Bonvin', '1950', 'Sion', 'fr'],
] as const;

const customers = Array.from({ length: 34 }, (_, index) => {
  const [firstName, lastName, postalCode, city, language] =
    PEOPLE[index % PEOPLE.length] ?? PEOPLE[0];
  const stage =
    index % 3 === 0
      ? {
          kind: 'due',
          dueDate: new Date(Date.now() + (index + 10) * DAY_MS).toISOString().slice(0, 10),
        }
      : index % 3 === 1
        ? { kind: 'baby', months: index % 18 }
        : { kind: 'gift' };
  const orderCount = index % 6;

  return {
    id: `cu-${String(index + 1)}`,
    firstName,
    lastName,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${String(index)}@example.ch`,
    postalCode,
    city,
    stage,
    orderCount,
    totalSpent: Math.round(orderCount * 68.4 * 100) / 100,
    birthListProgress: index % 4 === 0 ? (index % 10) / 10 : null,
    language,
  };
});

mock('GET', '/api/admin/customers', ({ query }) => paginate(customers, query));
