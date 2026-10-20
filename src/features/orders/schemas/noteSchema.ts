import { z } from 'zod';
import { requiredText } from '@/shared/lib/validation';

export const noteSchema = z.object({ text: requiredText().max(1000, { error: 'tooLong' }) });

export type NoteValues = z.output<typeof noteSchema>;
