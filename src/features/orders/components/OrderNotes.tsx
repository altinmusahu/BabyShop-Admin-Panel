import { useLocale, useTranslations } from 'use-intl';
import { formatDayMonth, formatTime } from '@/shared/lib/dates';
import type { OrderDetail } from '../api/schemas';

/** Internal notes of the order, newest last. Nothing when there are none. */
export function OrderNotes({ notes }: { notes: OrderDetail['notes'] }) {
  const t = useTranslations('orders.note');
  const locale = useLocale();
  if (notes.length === 0) return null;

  return (
    <section
      aria-labelledby="order-notes"
      className="flex flex-col gap-2 border-t-2 border-dashed border-line pt-4"
    >
      <h3 id="order-notes" className="eyebrow text-encre/70">
        {t('listTitle')}
      </h3>
      <ul className="flex flex-col gap-2">
        {notes.map((note) => (
          <li key={note.id} className="rounded-field bg-tint-soleil px-4 py-3">
            <p className="text-small font-bold text-ambre">
              {formatDayMonth(note.createdAt, locale)} {formatTime(note.createdAt, locale)}
            </p>
            <p className="whitespace-pre-line">{note.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
