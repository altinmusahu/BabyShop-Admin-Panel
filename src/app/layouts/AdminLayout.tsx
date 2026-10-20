import { Navigate, Outlet, useLocation } from 'react-router';
import { useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { loginPath } from './guards';
import { BrandMark } from './nav/BrandMark';
import { MobileBar } from './nav/MobileBar';
import { SidebarNav } from './nav/SidebarNav';
import { UserMenu } from './nav/UserMenu';

/**
 * Every signed-in page: the sidebar on desktops, a menu button on tablets and phones. If the
 * session ends while a page is open (a 401, sign-out in another tab), back to sign-in.
 */
export function AdminLayout() {
  const t = useTranslations('nav');
  const session = useSession();
  const { pathname, search } = useLocation();

  if (!session) return <Navigate to={loginPath(`${pathname}${search}`)} replace />;

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="fixed top-3 left-3 z-[70] -translate-y-24 rounded-full bg-encre px-5 py-3 font-bold text-white focus-visible:translate-y-0"
      >
        {t('skipToContent')}
      </a>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[16.5rem] flex-col gap-8 overflow-y-auto border-r-2 border-line bg-white px-4 py-6 lg:flex">
        <BrandMark />
        <SidebarNav />
        <div className="mt-auto">
          <UserMenu />
        </div>
      </aside>
      <MobileBar />
      <main
        id="main"
        tabIndex={-1}
        className="px-4 py-6 outline-none sm:px-8 lg:ml-[16.5rem] lg:px-9 lg:py-9"
      >
        <div className="mx-auto max-w-[96rem]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
