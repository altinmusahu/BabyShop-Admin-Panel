import { useQuery } from '@tanstack/react-query';
import { useNavigate, useRevalidator } from 'react-router';
import { useLocale, useTranslations } from 'use-intl';
import { authQueries, useLogout, useSession } from '@/features/auth';
import { locales, isLocale } from '@/shared/i18n/config';
import { localeStore } from '@/shared/i18n/locale';
import { Button, Field, Select } from '@/shared/ui';

/** Who is signed in, the interface language, and signing out. */
export function UserMenu() {
  const t = useTranslations('user');
  const tLanguages = useTranslations('languages');
  const locale = useLocale();
  const session = useSession();
  const me = useQuery(authQueries.me());
  const logout = useLogout();
  const navigate = useNavigate();
  const revalidator = useRevalidator();

  return (
    <section aria-label={t('label')} className="flex flex-col gap-4 rounded-card bg-lilas p-4">
      {me.data && (
        <p className="flex flex-col">
          <span className="font-bold">
            {me.data.firstName} {me.data.lastName}
          </span>
          {session && <span className="text-small text-encre/75">{t(`role.${session.role}`)}</span>}
        </p>
      )}
      <Field label={t('language')}>
        {(control) => (
          <Select
            value={locale}
            onValueChange={(value) => {
              if (!isLocale(value)) return;
              localeStore.set(value);
              void revalidator.revalidate();
            }}
            options={locales.map((code) => ({ value: code, label: tLanguages(code) }))}
            triggerProps={{ ...control, className: 'min-h-11 text-ui' }}
          />
        )}
      </Field>
      <Button
        variant="ghost"
        size="sm"
        loading={logout.isPending}
        onClick={() => {
          void logout.mutateAsync().then(() => navigate('/connexion', { replace: true }));
        }}
      >
        {t('logout')}
      </Button>
    </section>
  );
}
