import { useId, useState } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { CloseIcon, Input } from '@/shared/ui';
import type { ProductFormInput } from '@/features/catalog/schemas/productSchema';

/** "Coton bio · GOTS · Idée cadeau": tags shown on the product, each removable; Enter adds one. */
export function TagEditor() {
  const t = useTranslations('products.editor');
  const inputId = useId();
  const { control } = useFormContext<ProductFormInput>();
  const { field } = useController({ control, name: 'tags' });
  const [draft, setDraft] = useState('');

  const add = () => {
    const tag = draft.trim();
    if (tag && !field.value.includes(tag)) field.onChange([...field.value, tag]);
    setDraft('');
  };

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 px-1 text-ui font-bold">{t('tags')}</legend>
      <ul className="flex flex-wrap gap-2">
        {field.value.map((tag) => (
          <li
            key={tag}
            className="inline-flex min-h-11 items-center gap-1 rounded-full bg-tint-ciel pr-1 pl-4 font-display text-ui font-semibold"
          >
            {tag}
            <button
              type="button"
              aria-label={t('removeTag', { tag })}
              onClick={() => {
                field.onChange(field.value.filter((item) => item !== tag));
              }}
              className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-ciel"
            >
              <CloseIcon className="size-4" />
            </button>
          </li>
        ))}
      </ul>
      <label htmlFor={inputId} className="sr-only">
        {t('addTag')}
      </label>
      <Input
        id={inputId}
        value={draft}
        placeholder={t('addTagPlaceholder')}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter') return;
          event.preventDefault();
          add();
        }}
        onBlur={add}
      />
    </fieldset>
  );
}
