import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { Button, Field, Input } from '@/shared/ui';
import { useSetFirstPassword } from '../api/mutations';
import { setPasswordSchema, type SetPasswordValues } from '../schemas/setPasswordSchema';

/** A suspended account cannot choose its password either. */
const SET_PASSWORD_ERRORS = { 403: 'suspended' } as const;

type SetPasswordFormProps = {
  userId: string;
  /** The e-mail typed on sign-in, for password managers to save with the new password. */
  email: string;
  onSignedIn: () => void;
  /** Closes the window, back to the sign-in form. */
  onCancel: () => void;
};

/** First sign-in: the new password twice, then straight into the back office. */
export function SetPasswordForm({ userId, email, onSignedIn, onCancel }: SetPasswordFormProps) {
  const t = useTranslations('auth');
  const tErrors = useTranslations('errors');
  const common = useTranslations('common');
  const setPassword = useSetFirstPassword();
  const form = useForm<SetPasswordValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: { password: '', confirmation: '' },
  });
  const { errors } = form.formState;

  const submit = form.handleSubmit(({ password }) => {
    setPassword.mutate({ userId, password }, { onSuccess: onSignedIn });
  });

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-5">
      {/* Lets password managers file the new password under the right account. */}
      <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
      <Field label={t('newPassword')} hint={t('newPasswordHint')} error={errors.password?.message}>
        {(control) => (
          <Input
            {...control}
            {...form.register('password')}
            type="password"
            autoComplete="new-password"
          />
        )}
      </Field>
      <Field label={t('confirmPassword')} error={errors.confirmation?.message}>
        {(control) => (
          <Input
            {...control}
            {...form.register('confirmation')}
            type="password"
            autoComplete="new-password"
          />
        )}
      </Field>

      <div aria-live="polite">
        {setPassword.isError && (
          <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
            {userMessage(setPassword.error, tErrors, SET_PASSWORD_ERRORS)}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Button type="submit" loading={setPassword.isPending}>
          {t('setPasswordSubmit')}
        </Button>
        <Button type="button" variant="ghost" disabled={setPassword.isPending} onClick={onCancel}>
          {common('cancel')}
        </Button>
      </div>
    </form>
  );
}
