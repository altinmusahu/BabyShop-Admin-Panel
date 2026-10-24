import { useId, useRef } from 'react';
import { useTranslations } from 'use-intl';
import { isFormMessageKey } from '@/shared/lib/formMessages';
import { useObjectUrl } from '@/shared/lib/useObjectUrl';
import { Button } from '@/shared/ui';
import { IMAGE_ACCEPT } from '@/features/catalog/lib/imageFile';

type ImageFileFieldProps = {
  file: File | null;
  error: string | undefined;
  onFileChange: (file: File | null) => void;
};

/** The image to upload: a preview of the picked file, "Choose / Replace" and "Remove". */
export function ImageFileField({ file, error, onFileChange }: ImageFileFieldProps) {
  const t = useTranslations('products.images');
  const tForms = useTranslations('forms');
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const preview = useObjectUrl(file);

  return (
    <div role="group" aria-labelledby={`${id}-label`} className="flex flex-col gap-2">
      <span id={`${id}-label`} className="px-1 text-ui font-bold">
        {t('file')}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        {preview ? (
          <img
            src={preview}
            alt={t('preview')}
            className="size-28 rounded-card bg-white object-cover ring-2 ring-line"
          />
        ) : (
          <span className="grid size-28 place-items-center rounded-card bg-tint-peche px-2 text-center text-small font-bold">
            {t('noFile')}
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
              if (picked) onFileChange(picked);
              // Same file twice in a row must still fire a change.
              event.target.value = '';
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => input.current?.click()}>
            {file ? t('replace') : t('choose')}
          </Button>
          {file && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onFileChange(null);
              }}
            >
              {t('remove')}
            </Button>
          )}
        </div>
      </div>
      <p id={`${id}-hint`} className="px-1 text-small">
        {file ? file.name : t('fileHint')}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="px-1 text-small font-bold text-rouge">
          {isFormMessageKey(error) ? tForms(error) : error}
        </p>
      )}
    </div>
  );
}
