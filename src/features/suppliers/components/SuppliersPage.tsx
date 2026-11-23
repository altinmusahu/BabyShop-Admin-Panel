import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button, Card, ErrorNotice, PageHeader, PlusIcon, Skeleton } from '@/shared/ui';
import { supplierList } from '../api/suppliers';
import { NewSupplierDialog } from './NewSupplierDialog';

export function SuppliersPage() {
  const t = useTranslations('suppliers');
  const suppliers = useQuery(supplierList());
  const [adding, setAdding] = useState(false);
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('title')}
        actions={
          <Button
            onClick={() => {
              setAdding(true);
            }}
          >
            <PlusIcon />
            {t('add')}
          </Button>
        }
      />
      <Card>
        {suppliers.isPending ? (
          <Skeleton className="h-40" />
        ) : suppliers.isError ? (
          <ErrorNotice error={suppliers.error} onRetry={() => void suppliers.refetch()} />
        ) : suppliers.data.length === 0 ? (
          <p>{t('empty')}</p>
        ) : (
          <ul className="divide-y divide-line">
            {suppliers.data.map((supplier) => (
              <li
                key={supplier.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-bold">{supplier.name}</p>
                  {supplier.email && <p>{supplier.email}</p>}
                </div>
                <span>
                  {supplier.countryCode} · {supplier.currency}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {adding && (
        <NewSupplierDialog
          onClose={() => {
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}
