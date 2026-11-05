import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'use-intl';
import { CouponsOverview } from '@/features/promotions';
import type { BirthListSettings as Settings } from '@/features/settings/api/schemas';
import {
  birthListFormSchema,
  toBirthListForm,
  type BirthListFormInput,
  type BirthListFormValues,
} from '@/features/settings/schemas/birthListForm';
import { SwitchField } from '../common/fields';
import { Rows, SettingsCard } from '../common/SettingsCard';
import { SettingsForm } from '../common/SettingsForm';
import { SettingsLoader } from '../common/SettingsLoader';
import { BirthListCard } from './BirthListCard';
import { CompletionCard, ContributionsCard } from './ContributionCards';

const Toggle = SwitchField<BirthListFormInput>;

/** Paramètres › Liste & promotions (GET/PUT /api/admin/settings/birth-lists, GET /api/coupons). */
export function BirthListSettings() {
  return (
    <SettingsLoader section="birth-lists">
      {(settings) => <BirthListForm settings={settings} />}
    </SettingsLoader>
  );
}

function BirthListForm({ settings }: { settings: Settings }) {
  const t = useTranslations('settings.birthLists.codes');
  const form = useForm<BirthListFormInput, unknown, BirthListFormValues>({
    resolver: zodResolver(birthListFormSchema),
    defaultValues: toBirthListForm(settings),
  });

  return (
    <SettingsForm section="birth-lists" form={form}>
      <BirthListCard />
      <ContributionsCard />
      <CompletionCard codePattern={settings.completionCodePattern} />
      <SettingsCard title={t('title')} description={t('description')}>
        <CouponsOverview />
        <Rows>
          <Toggle
            name="oneCodePerOrder"
            label={t('onePerOrder')}
            description={t('onePerOrderHint')}
          />
          <Toggle name="excludeGiftCardsAndDiscounted" label={t('exclude')} />
        </Rows>
      </SettingsCard>
    </SettingsForm>
  );
}
