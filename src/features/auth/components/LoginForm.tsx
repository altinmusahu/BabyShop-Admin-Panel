import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Field, Input } from '@/shared/ui';
import { useLogin } from '../api/mutations';
import { loginSchema, type LoginValues } from '../schemas/loginSchema';

/** On sign-in a 401 is a wrong e-mail or password, not an expired session. */
const LOGIN_ERRORS = { 401: 'invalidCredentials', 403: 'suspended' } as const;

type LoginFormProps = {
  /** Where to go once signed in (the page that sent the person here). */
  onSignedIn: () => void;
  /** The account has no password yet: the person chooses one first. */
  onMustSetPassword: (userId: string, email: string) => void;
};

/** E-mail and password. Errors show under each field; the first invalid one gets focus. */
export function LoginForm({ onSignedIn, onMustSetPassword }: LoginFormProps) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const login = useLogin();
  const [noAccess, setNoAccess] = useState(false);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit((values) => {
    setNoAccess(false);
    login.mutate(values, {
      onSuccess: (outcome) => {
        if (outcome.status === 'signedIn') onSignedIn();
        else if (outcome.status === 'mustSetPassword')
          onMustSetPassword(outcome.userId, values.email);
        else setNoAccess(true);
      },
    });
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      <Field label={t('email')} error={errors.email?.message}>
        {(control) => (
          <Input
            {...control}
            {...form.register('email')}
            type="email"
            autoComplete="username"
            inputMode="email"
          />
        )}
      </Field>
      <Field label={t('password')} error={errors.password?.message}>
        {(control) => (
          <Input
            {...control}
            {...form.register('password')}
            type="password"
            autoComplete="current-password"
          />
        )}
      </Field>

      <div aria-live="polite">
        {noAccess && (
          <p className="rounded-field bg-tint-ciel px-4 py-3 font-bold text-encre">
            {t('noAccess')}
          </p>
        )}
        {login.isError && (
          <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
            {userMessage(login.error, tErrors, LOGIN_ERRORS)}
          </p>
        )}
      </div>

      <Button type="submit" loading={login.isPending}>
        {t('submit')}
      </Button>
    </form>
  );
}
