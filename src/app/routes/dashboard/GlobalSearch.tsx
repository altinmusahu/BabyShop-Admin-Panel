import { useId, useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslations } from 'use-intl';
import { Input } from '@/shared/ui';

const ORDER_NUMBER = /^(?:bb-?)?(\d{4,})$/i;

/**
 * "Commande, client, produit…": an order number opens that order, anything else searches the
 * customers. (A search across everything waits for `/api/admin/search`, see docs/api-needs.md.)
 */
export function GlobalSearch() {
  const t = useTranslations('dashboard.search');
  const id = useId();
  const navigate = useNavigate();
  const [term, setTerm] = useState('');

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const value = term.trim();
        if (!value) return;
        const orderNumber = ORDER_NUMBER.exec(value)?.[1];
        void navigate(
          orderNumber
            ? `/commandes?vue=toutes&commande=ord-${orderNumber}`
            : `/clients?q=${encodeURIComponent(value)}`,
        );
      }}
      className="w-full sm:w-96"
    >
      <label htmlFor={id} className="sr-only">
        {t('label')}
      </label>
      <Input
        id={id}
        type="search"
        value={term}
        placeholder={t('placeholder')}
        onChange={(event) => {
          setTerm(event.target.value);
        }}
        className="rounded-full px-5"
      />
    </form>
  );
}
