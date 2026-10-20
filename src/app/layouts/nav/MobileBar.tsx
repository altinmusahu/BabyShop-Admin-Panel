import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { MenuIcon, Sheet, SheetContent, SheetTrigger } from '@/shared/ui';
import { BrandMark } from './BrandMark';
import { SidebarNav } from './SidebarNav';
import { UserMenu } from './UserMenu';

/** Tablets and phones: the logo and a button that opens the navigation from the left. */
export function MobileBar() {
  const t = useTranslations('nav');
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b-2 border-line bg-white px-4 py-2 lg:hidden">
      <BrandMark />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label={t('openMenu')}
          className="grid size-12 cursor-pointer place-items-center rounded-full hover:bg-lilas"
        >
          <MenuIcon />
        </SheetTrigger>
        <SheetContent side="left" title={t('menuTitle')}>
          <div className="flex flex-col gap-8 pb-4">
            <SidebarNav
              onNavigate={() => {
                setOpen(false);
              }}
            />
            <UserMenu />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
