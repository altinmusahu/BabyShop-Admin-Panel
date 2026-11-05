import { mock, notFound, numberParam } from './router';

/** TEMPORARY mock data for "Équipe & sécurité". Delete this file to call the real API. */

const HOUR_MS = 3_600_000;
const ago = (hours: number) => new Date(Date.now() - hours * HOUR_MS).toISOString();

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'Active' | 'Invited';
  twoFactorEnabled: boolean;
  lastSignInAt: string | null;
};

const members: Member[] = [
  {
    id: 'u-1',
    name: 'Altin',
    email: 'altin@babyin.ch',
    role: 'Owner',
    status: 'Active',
    twoFactorEnabled: true,
    lastSignInAt: ago(1),
  },
  {
    id: 'u-2',
    name: '[Préparation]',
    email: 'preparation@babyin.ch',
    role: 'Preparation',
    status: 'Active',
    twoFactorEnabled: true,
    lastSignInAt: ago(24),
  },
  {
    id: 'u-3',
    name: '[Service client]',
    email: 'service@babyin.ch',
    role: 'Support',
    status: 'Active',
    twoFactorEnabled: false,
    lastSignInAt: ago(72),
  },
  {
    id: 'u-4',
    name: '[Fiduciaire]',
    email: 'fiduciaire@exemple.ch',
    role: 'Accounting',
    status: 'Invited',
    twoFactorEnabled: false,
    lastSignInAt: null,
  },
];

const activity = [
  { id: 'a-4', at: ago(2), text: 'Altin a modifié le prix de « Gigoteuse Lune 2.5 TOG »' },
  { id: 'a-3', at: ago(3), text: '[Préparation] a imprimé 5 étiquettes La Poste' },
  { id: 'a-2', at: ago(20), text: '[Service client] a remboursé BB-10103 · CHF 34.90' },
  { id: 'a-1', at: ago(26), text: 'Altin a invité [Fiduciaire] avec le rôle Comptabilité' },
];

const log = (text: string) => {
  activity.unshift({ id: crypto.randomUUID(), at: new Date().toISOString(), text });
};
const find = (id: string | undefined) => members.find((member) => member.id === id);

mock('GET', '/api/admin/team', () => members);

mock('GET', '/api/admin/activity', ({ query }) =>
  activity.slice(0, numberParam(query, 'limit', 20)),
);

mock('POST', '/api/admin/team/invitations', ({ body }) => {
  const { email = '', role = 'Admin' } = (body ?? {}) as { email?: string; role?: string };
  if (members.some((member) => member.email === email)) {
    return new Response(JSON.stringify({ detail: 'Cette adresse fait déjà partie de l’équipe.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/problem+json' },
    });
  }
  members.push({
    id: crypto.randomUUID(),
    name: email,
    email,
    role,
    status: 'Invited',
    twoFactorEnabled: false,
    lastSignInAt: null,
  });
  log(`Altin a invité ${email}`);
  return undefined;
});

mock('PUT', '/api/admin/team/{id}', ({ path, body }) => {
  const member = find(path.id);
  if (!member) return notFound();
  member.role = (body as { role?: string } | undefined)?.role ?? member.role;
  log(`Altin a changé le rôle de ${member.name}`);
  return undefined;
});

mock('DELETE', '/api/admin/team/{id}', ({ path }) => {
  const index = members.findIndex((member) => member.id === path.id);
  if (index < 0) return notFound();
  const [removed] = members.splice(index, 1);
  log(`Altin a retiré l’accès de ${removed?.name ?? ''}`);
  return undefined;
});

mock('POST', '/api/admin/team/{id}/invitation', ({ path }) =>
  find(path.id) ? undefined : notFound(),
);
