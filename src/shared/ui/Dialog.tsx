import { Dialog as RadixDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

type DialogContentProps = {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
};

export function DialogContent({ title, description, children, className }: DialogContentProps) {
  return (
    <RadixDialog.Portal>
      <Overlay />
      <RadixDialog.Content
        className={cn(
          'fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100vw-32px)] max-w-lg -translate-1/2 animate-pop-in flex-col gap-4 overflow-y-auto rounded-card bg-white p-6 sm:p-8',
          className,
        )}
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        <PanelHeader title={title} description={description} />
        {children}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}

/** Scrim behind dialogs and sheets. */
export function Overlay() {
  return <RadixDialog.Overlay className="fixed inset-0 z-50 animate-fade-in bg-encre/35" />;
}

export function PanelHeader({
  title,
  description,
}: {
  title: string;
  description?: string | undefined;
}) {
  const t = useTranslations('common');

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="flex flex-col gap-1">
        <RadixDialog.Title className="text-heading font-semibold">{title}</RadixDialog.Title>
        {description && (
          <RadixDialog.Description className="text-body">{description}</RadixDialog.Description>
        )}
      </div>
      <RadixDialog.Close
        aria-label={t('close')}
        className="-m-1 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-tint-ciel"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          aria-hidden="true"
        >
          <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
        </svg>
      </RadixDialog.Close>
    </div>
  );
}
