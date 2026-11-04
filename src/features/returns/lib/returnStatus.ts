import type { StatusTone } from '@/shared/ui';
import type { ReturnStatus } from '../api/schemas';

/**
 * The steps offered from each status. The API only refuses a change once a return is Completed
 * or Rejected; the screen keeps to the order the shop works in.
 */
export type NextStatus = Exclude<ReturnStatus, 'Requested'>;

export const nextStatuses: Record<ReturnStatus, readonly NextStatus[]> = {
  Requested: ['Approved', 'Rejected'],
  Approved: ['Received', 'Rejected'],
  Received: ['Completed'],
  Completed: [],
  Rejected: [],
};

export const returnStatusTone: Record<ReturnStatus, StatusTone> = {
  Requested: 'soleil',
  Approved: 'ciel',
  Received: 'ciel',
  Completed: 'menthe',
  Rejected: 'neutral',
};

/** Tabs of the returns list (URL slug → API status, `tous` = every return). */
export const returnTabs = {
  'a-traiter': 'Requested',
  approuves: 'Approved',
  recus: 'Received',
  termines: 'Completed',
  refuses: 'Rejected',
  tous: '',
} as const satisfies Record<string, ReturnStatus | ''>;

export type ReturnTab = keyof typeof returnTabs;
export const returnTabSlugs = Object.keys(returnTabs) as [ReturnTab, ...ReturnTab[]];
