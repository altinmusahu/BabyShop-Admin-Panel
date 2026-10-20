import { useTranslations } from 'use-intl';
import { cn } from '@/shared/lib/cn';

const RATIO = 640 / 143;

type LogoProps = {
  /** Rendered width in px. The brand minimum is 110. */
  width?: number;
  className?: string;
};

/**
 * The babyin logo. Clear space of half the heart on every side is built in as padding.
 * Never stretch it, outline it, or place it on a photo without a white panel.
 */
export function Logo({ width = 160, className }: LogoProps) {
  const t = useTranslations('common');
  const safeWidth = Math.max(width, 110);

  return (
    <span className={cn('inline-block p-[0.6em]', className)} style={{ fontSize: safeWidth / 16 }}>
      <img
        src="/brand/logo.png"
        alt={t('logoAlt')}
        width={safeWidth}
        height={Math.round(safeWidth / RATIO)}
        className="block h-auto max-w-none"
      />
    </span>
  );
}
