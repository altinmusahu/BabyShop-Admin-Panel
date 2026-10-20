import { Dialog as RadixDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';
import { Overlay, PanelHeader } from './Dialog';

export const Sheet = RadixDialog.Root;
export const SheetTrigger = RadixDialog.Trigger;
export const SheetClose = RadixDialog.Close;

type SheetContentProps = {
  title: string;
  description?: string;
  children: ReactNode;
  /** Sticky area at the bottom, e.g. the main action. */
  footer?: ReactNode;
  /** From the right (details), the left (navigation on tablets) or the bottom. */
  side?: 'right' | 'left' | 'bottom';
  className?: string;
};

const sideClass = {
  right:
    'inset-y-0 right-0 w-full max-w-[430px] animate-sheet-in rounded-l-card pt-[max(1.25rem,env(safe-area-inset-top))]',
  left: 'inset-y-0 left-0 w-full max-w-[320px] animate-sheet-in-left rounded-r-card pt-5',
  bottom: 'inset-x-0 bottom-0 max-h-[88dvh] animate-sheet-in rounded-t-card pt-3',
};

/** Side or bottom panel over the page. */
export function SheetContent({
  title,
  description,
  children,
  footer,
  side = 'right',
  className,
}: SheetContentProps) {
  return (
    <RadixDialog.Portal>
      <Overlay />
      <RadixDialog.Content
        className={cn(
          'fixed z-50 flex flex-col gap-4 bg-white p-5 sm:p-6',
          'pb-[max(1.25rem,env(safe-area-inset-bottom))]',
          sideClass[side],
          className,
        )}
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        {side === 'bottom' && (
          <span aria-hidden="true" className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-line" />
        )}
        <PanelHeader title={title} description={description} />
        <div className="-mx-1 flex-1 overflow-y-auto px-1">{children}</div>
        {footer && <div className="border-t-2 border-dashed border-line pt-4">{footer}</div>}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
