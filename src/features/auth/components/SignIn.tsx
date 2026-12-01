import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Dialog, DialogContent } from '@/shared/ui';
import { LoginForm } from './LoginForm';
import { SetPasswordForm } from './SetPasswordForm';

type FirstSignIn = { userId: string; email: string };

type SignInProps = {
  /** Where to go once signed in (the page that sent the person here). */
  onSignedIn: () => void;
};

/**
 * Sign-in. On the first sign-in of an account created without a password (`login_admin` answers
 * `accessToken: "no-token"`), a window opens where the person chooses one.
 */
export function SignIn({ onSignedIn }: SignInProps) {
  const t = useTranslations('auth');
  const [firstSignIn, setFirstSignIn] = useState<FirstSignIn | null>(null);

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="text-title font-semibold">{t('title')}</h1>
        <p className="text-body text-encre/80">{t('intro')}</p>
      </div>
      <LoginForm
        onSignedIn={onSignedIn}
        onMustSetPassword={(userId, email) => {
          setFirstSignIn({ userId, email });
        }}
      />
      {firstSignIn && (
        <Dialog
          open
          onOpenChange={(open) => {
            if (!open) setFirstSignIn(null);
          }}
        >
          <DialogContent
            title={t('setPasswordTitle')}
            description={t('setPasswordIntro', { email: firstSignIn.email })}
            className="max-w-md"
          >
            <SetPasswordForm
              userId={firstSignIn.userId}
              email={firstSignIn.email}
              onSignedIn={onSignedIn}
              onCancel={() => {
                setFirstSignIn(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
