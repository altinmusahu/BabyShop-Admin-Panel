import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useTranslations } from 'use-intl';
import { supplierList } from '@/features/suppliers';
import { ErrorNotice, Field, Select, Skeleton } from '@/shared/ui';
import { noSupplier } from '../schemas/userForm';

type SupplierSelectProps = { value: string; onChange: (value: string) => void };

/** Optional: ties the new account to one of the active suppliers. */
export function SupplierSelect({ value, onChange }: SupplierSelectProps) {
  const t = useTranslations('users');
  const suppliers = useQuery(supplierList());

  if (suppliers.isPending) return <Skeleton className="h-12" />;
  if (suppliers.isError) {
    return <ErrorNotice error={suppliers.error} onRetry={() => void suppliers.refetch()} />;
  }
  const options = [
    { value: noSupplier, label: t('noSupplier') },
    ...suppliers.data
      .filter((supplier) => supplier.isActive)
      .map(({ id, name }) => ({ value: id, label: name })),
  ];
  return (
    <Field
      label={t('supplier')}
      hint={options.length === 1 ? undefined : t('supplierHint')}
      labelAside={
        <Link className="font-bold underline" to="/fournisseurs">
          {t('createSupplier')}
        </Link>
      }
    >
      {(control) => (
        <Select triggerProps={control} options={options} value={value} onValueChange={onChange} />
      )}
    </Field>
  );
}
