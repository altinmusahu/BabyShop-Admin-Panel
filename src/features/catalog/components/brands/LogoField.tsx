import { useId, useRef } from 'react';
import { useTranslations } from 'use-intl';
import { isFormMessageKey } from '@/shared/lib/formMessages';
import { useObjectUrl } from '@/shared/lib/useObjectUrl';
import { Button } from '@/shared/ui';
import { IMAGE_ACCEPT } from '@/features/catalog/lib/imageFile';

type LogoFieldProps = {
  /** The logo saved today (edit), `null` when there is none. */
  currentUrl: string | null;
  file: File | null;
  removeLogo: boolean;
  error: string | undefined;
  onFileChange: (file: File | null) => void;
  onRemoveChange: (remove: boolean) => void;
};

/**
 * The logo: a preview (the picked file, else the current logo), "Choose / Replace", and "Remove".
 * Picking a file cancels a pending removal.
 */
export function LogoField({
  currentUrl,
  file,
  removeLogo,
  error,
  onFileChange,
  onRemoveChange,
}: LogoFieldProps) {
  const t = useTranslations('products.brands.form');
  const tForms = useTranslations('forms');
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(file);
  const shown = preview ?? (removeLogo ? null : currentUrl);
  const hasLogo = Boolean(file) || (Boolean(currentUrl) && !removeLogo);

  return (
    <div role="group" aria-labelledby={`${id}-label`} className="flex flex-col gap-2">
      <span id={`${id}-label`} className="px-1 text-ui font-bold">
        {t('logo')}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        {shown ? (
          <img
            src={shown}
            alt={t('logoPreview')}
            className="size-20 rounded-card bg-white object-contain ring-2 ring-line"
          />
        ) : (
          <span className="grid size-20 place-items-center rounded-card bg-tint-ciel px-2 text-center text-small font-bold">
            {t('noLogo')}
          </span>
        )}
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            id={id}
            type="file"
            accept={IMAGE_ACCEPT}
            className="sr-only"
            aria-describedby={`${id}-hint${error ? ` ${id}-error` : ''}`}
            onChange={(event) => {
              const picked = event.target.files?.item(0) ?? null;
              if (picked) {
                onFileChange(picked);
                onRemoveChange(false);
              }
              // Same file twice in a row must still fire a change.
              event.target.value = '';
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => input.current?.click()}>
            {hasLogo ? t('replaceLogo') : t('chooseLogo')}
          </Button>
          {hasLogo && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (file) onFileChange(null);
                else onRemoveChange(true);
              }}
            >
              {t('removeLogo')}
            </Button>
          )}
          {removeLogo && !file && currentUrl && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onRemoveChange(false);
              }}
            >
              {t('keepLogo')}
            </Button>
          )}
        </div>
      </div>
      <p id={`${id}-hint`} className="px-1 text-small">
        {removeLogo && !file ? t('logoRemoved') : t('logoHint')}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="px-1 text-small font-bold text-rouge">
          {isFormMessageKey(error) ? tForms(error) : error}
        </p>
      )}
    </div>
  );
}
