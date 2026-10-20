import { createQueryClient } from '@/shared/api/queryClient';

/** One cache for the app, shared by route loaders (prefetch) and components (useQuery). */
export const queryClient = createQueryClient();
