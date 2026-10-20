import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Field,
  Textarea,
  useToast,
} from '@/shared/ui';
import { useAddInternalNote } from '../api/mutations';
import { noteSchema, type NoteValues } from '../schemas/noteSchema';

/** "Ajouter une note interne": a note only staff see ("client appellera vendredi"). */
export function InternalNoteDialog({
  orderId,
  orderLabel,
}: {
  orderId: string;
  orderLabel: string;
}) {
  const t = useTranslations('orders.note');
  const tCommon = useTranslations('common');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const addNote = useAddInternalNote(orderId);
  const form = useForm<NoteValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: { text: '' },
  });

  const submit = form.handleSubmit(({ text }) => {
    addNote.mutate(text, {
      onSuccess: () => {
        toast(t('saved', { order: orderLabel }));
        form.reset();
        setOpen(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="w-full">
          {t('add')}
        </Button>
      </DialogTrigger>
      <DialogContent title={t('title', { order: orderLabel })} description={t('description')}>
        <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
          <Field label={t('label')} error={form.formState.errors.text?.message}>
            {(control) => <Textarea {...control} {...form.register('text')} rows={4} />}
          </Field>
          {addNote.isError && (
            <p role="alert" className="rounded-field bg-tint-rouge px-4 py-3 font-bold text-rouge">
              {userMessage(addNote.error, tErrors)}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <DialogClose asChild>
              <Button variant="ghost">{tCommon('cancel')}</Button>
            </DialogClose>
            <Button type="submit" loading={addNote.isPending}>
              {t('submit')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
