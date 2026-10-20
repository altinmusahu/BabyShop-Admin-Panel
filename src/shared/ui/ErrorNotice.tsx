import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { cn } from '@/shared/lib/cn';
import { Button } from './Button';

type ErrorNoticeProps = {
  error: unknown;
  onRetry?: () => void;
  className?: string;
};

/** A failed load, in friendly words, with a way to try again. */
export function ErrorNotice({ error, onRetry, className }: ErrorNoticeProps) {
  const t = useTranslations('errors');

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-4 rounded-card bg-tint-peche px-6 py-10 text-center',
        className,
      )}
    >
      <p className="font-bold">{userMessage(error, t)}</p>
      {onRetry && (
        <Button variant="ghost" onClick={onRetry}>
          {t('retry')}
        </Button>
      )}
    </div>
  );
}
