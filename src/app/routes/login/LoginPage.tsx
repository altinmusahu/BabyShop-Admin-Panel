import { useNavigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';
import { SignIn } from '@/features/auth';
import { Card, Logo } from '@/shared/ui';
import { safeReturnPath } from '@/app/layouts/guards';

/**
 * `/connexion`: staff sign in (choosing their password the first time), then go back to the page
 * that sent them here.
 */
export function LoginPage() {
  const t = useTranslations('auth');
  const navigate = useNavigate();
  const [params] = useSearchParams();

  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <Card className="flex w-full max-w-md flex-col gap-6 sm:p-10">
        <div className="flex items-center gap-2">
          <Logo width={140} className="-m-[0.6em]" />
          <span aria-hidden="true" className="pt-1 eyebrow text-encre/70">
            {t('admin')}
          </span>
        </div>
        <SignIn
          onSignedIn={() => {
            void navigate(safeReturnPath(params.get('retour')), { replace: true });
          }}
        />
      </Card>
    </main>
  );
}
