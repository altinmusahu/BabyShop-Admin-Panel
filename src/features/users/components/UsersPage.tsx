import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useSession } from '@/features/auth';
import { z } from 'zod';
import { useSearchState } from '@/shared/lib/useSearchState';
import { Button, Card, ErrorNotice, PageHeader, Pagination, PlusIcon, Skeleton } from '@/shared/ui';
import { userList } from '../api/queries';
import { NewUserDialog } from './NewUserDialog';

const pageParams = z.object({ page: z.coerce.number().int().positive().catch(1) });

export function UsersPage() {
  const t = useTranslations('users');
  const [{ page }, , hrefFor] = useSearchState(pageParams);
  const users = useQuery(userList(page));
  const filteredUsers =
    users.data?.items.filter((v) => v.role === 'Admin' || v.role === 'Staff') ?? [];
  const [adding, setAdding] = useState(false);
  // Creating accounts is for admins (`/api/users/create-user`); a supplier only sees its own.
  const canAdd = useSession()?.role === 'Admin';
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('title')}
        actions={
          canAdd && (
            <Button
              onClick={() => {
                setAdding(true);
              }}
            >
              <PlusIcon />
              {t('add')}
            </Button>
          )
        }
      />
      <Card>
        {users.isPending ? (
          <Skeleton className="h-40" />
        ) : users.isError ? (
          <ErrorNotice error={users.error} onRetry={() => void users.refetch()} />
        ) : users.data.items.length === 0 ? (
          <p>{t('empty')}</p>
        ) : (
          <ul className="divide-y divide-line">
            {filteredUsers.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-bold">
                    {user.firstName} {user.lastName}
                  </p>
                  <p>{user.email}</p>
                </div>
                <span>{t(`roles.${user.role}`)} {user.supplierName}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {users.data && (
        <Pagination
          page={page}
          totalPages={Math.ceil(users.data.totalCount / users.data.pageSize)}
          hrefFor={(next) => hrefFor({ page: next })}
        />
      )}
      {adding && (
        <NewUserDialog
          onClose={() => {
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}
