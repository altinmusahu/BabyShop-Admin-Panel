import { useTranslations } from 'use-intl';
import { env } from '@/shared/config/env';
import { cn } from '@/shared/lib/cn';

/**
 * "Données d'exemple": tells staff the figures on screen are the built-in sample, not the shop's.
 * Renders nothing once the back office runs on the API (`VITE_SAMPLE_DATA=false`).
 */
export function SampleBadge({ className }: { className?: string }) {
  const t = useTranslations('common');
  if (!env.VITE_SAMPLE_DATA) return null;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-tint-soleil px-3 py-1 text-small font-extrabold whitespace-nowrap text-ambre',
        className,
      )}
    >
      {t('sampleData')}
    </span>
  );
}
