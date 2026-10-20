import { useEffect, useState, type ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';
import { inputClassName } from './inputClassName';

const DEBOUNCE_MS = 300;

type SearchFieldProps = Omit<ComponentProps<'input'>, 'value' | 'onChange' | 'type'> & {
  /** Accessible name; the placeholder only gives examples. */
  label: string;
  value: string;
  /** Called once typing pauses, so each keystroke does not reload the list. */
  onSearch: (value: string) => void;
};

/** Search box of a list, as a pill. */
export function SearchField({ label, value, onSearch, className, ...props }: SearchFieldProps) {
  const [draft, setDraft] = useState(value);
  const [searched, setSearched] = useState(value);

  // The URL changed from elsewhere (Back, a filter link): show what is actually searched.
  if (value !== searched) {
    setSearched(value);
    setDraft(value);
  }

  useEffect(() => {
    if (draft.trim() === value) return;
    const timer = setTimeout(() => {
      onSearch(draft.trim());
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [draft, value, onSearch]);

  return (
    <input
      type="search"
      aria-label={label}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
      }}
      className={cn(inputClassName, 'rounded-full px-5', className)}
      {...props}
    />
  );
}
