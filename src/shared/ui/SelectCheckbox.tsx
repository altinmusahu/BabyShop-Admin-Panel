import { useEffect, useRef, type ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

type SelectCheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  /** "Sélectionner BB-10248": the row has no visible label of its own. */
  'aria-label': string;
  indeterminate?: boolean;
};

/** A bare checkbox for table rows and "select all"; the hit area is padded to 44px. */
export function SelectCheckbox({
  indeterminate = false,
  className,
  ...props
}: SelectCheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <span className={cn('-m-3 inline-grid size-11 place-items-center', className)}>
      <input ref={ref} type="checkbox" className="size-5 cursor-pointer accent-deep" {...props} />
    </span>
  );
}
