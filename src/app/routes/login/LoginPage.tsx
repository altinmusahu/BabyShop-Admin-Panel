import { useNavigate, useSearchParams } from 'react-router';
import { useTranslations } from 'use-intl';
import { LoginForm } from '@/features/auth';
import { env } from '@/shared/config/env';
import { Card, Logo } from '@/shared/ui';
import { safeReturnPath } from '@/app/layouts/guards';

/** `/connexion`: staff sign in, then go back to the page that sent them here. */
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
        <div className="flex flex-col gap-2">
          <h1 className="text-title font-semibold">{t('title')}</h1>
          <p className="text-body text-encre/80">{t('intro')}</p>
        </div>
        {env.VITE_SAMPLE_DATA && (
          <p className="rounded-field bg-tint-soleil px-4 py-3 font-bold text-ambre">
            {t('sampleMode')}
          </p>
        )}
        <LoginForm
          onSignedIn={() => {
            void navigate(safeReturnPath(params.get('retour')), { replace: true });
          }}
        />
      </Card>
    </main>
  );
}
