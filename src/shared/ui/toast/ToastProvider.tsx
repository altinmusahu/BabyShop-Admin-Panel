import { Toast } from 'radix-ui';
import { useCallback, useState, type ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { CheckIcon } from '../icons';
import { ToastContext } from './context';

type QueuedToast = { id: number; message: string };

let nextId = 0;

/** Short confirmations at the bottom of the screen ("Commande marquée comme expédiée"). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations('common');
  const [toasts, setToasts] = useState<QueuedToast[]>([]);

  const show = useCallback((message: string) => {
    nextId += 1;
    setToasts((current) => [...current, { id: nextId, message }]);
  }, []);

  const dismiss = (id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext value={show}>
      <Toast.Provider duration={3000} swipeDirection="down" label={t('notifications')}>
        {children}
        {toasts.map((toast) => (
          <Toast.Root
            key={toast.id}
            onOpenChange={(open) => {
              if (!open) dismiss(toast.id);
            }}
            className="flex animate-toast-in items-center gap-3 rounded-full border-2 border-line bg-white px-5 py-3 text-ui font-bold"
          >
            <span className="grid size-7 place-items-center rounded-full bg-tint-menthe text-sapin">
              <CheckIcon className="size-4" />
            </span>
            <Toast.Description>{toast.message}</Toast.Description>
          </Toast.Root>
        ))}
        <Toast.Viewport className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex w-max max-w-[calc(100vw-32px)] -translate-x-1/2 flex-col gap-2 outline-none" />
      </Toast.Provider>
    </ToastContext>
  );
}
