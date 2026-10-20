import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import { inputClassName } from './inputClassName';

export function Textarea({ className, rows = 4, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      rows={rows}
      className={cn(inputClassName, 'min-h-28 resize-y py-3', className)}
      {...props}
    />
  );
}
