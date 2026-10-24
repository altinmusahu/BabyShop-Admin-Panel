import { useTranslations } from 'use-intl';
import { ChevronIcon } from '@/shared/ui';

type SidebarToggleProps = { collapsed: boolean; onToggle: () => void; controls: string };

/** Folds the desktop sidebar into a thin rail, or opens it again. */
export function SidebarToggle({ collapsed, onToggle, controls }: SidebarToggleProps) {
  const t = useTranslations('nav');

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      // Folded, the content is not rendered: nothing to point at.
      aria-controls={collapsed ? undefined : controls}
      aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
      title={collapsed ? t('expandSidebar') : t('collapseSidebar')}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full ring-2 ring-line ring-inset hover:bg-lilas hover:ring-pervenche"
    >
      <ChevronIcon direction={collapsed ? 'right' : 'left'} className="size-5" />
    </button>
  );
}
