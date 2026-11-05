import { useTranslations } from 'use-intl';
import { Field, Input } from '@/shared/ui';
import { unmetGoalRules } from '@/features/settings/api/schemas';
import type { BirthListFormInput } from '@/features/settings/schemas/birthListForm';
import { SelectField, SwitchField, TextField } from '../common/fields';
import { FieldGrid, SettingsCard } from '../common/SettingsCard';

const Text = TextField<BirthListFormInput>;
const Select = SelectField<BirthListFormInput>;
const Toggle = SwitchField<BirthListFormInput>;

/** Several guests share a big gift, like a pram. */
export function ContributionsCard() {
  const t = useTranslations('settings.birthLists.contributions');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <FieldGrid>
        <Text
          name="minContribution"
          label={t('minimum')}
          inputMode="decimal"
          unit={{ text: 'CHF', position: 'start' }}
        />
        <Select
          name="unmetGoal"
          label={t('unmetGoal')}
          options={unmetGoalRules.map((value) => ({ value, label: t(`unmetGoalOption.${value}`) }))}
        />
      </FieldGrid>
      <Toggle name="showContributorNames" label={t('showNames')} description={t('showNamesHint')} />
    </SettingsCard>
  );
}

/** A thank-you for the parents on what is left of the list. */
export function CompletionCard({ codePattern }: { codePattern: string }) {
  const t = useTranslations('settings.birthLists.completion');

  return (
    <SettingsCard title={t('title')} description={t('description')}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Text
          name="completionDiscountPercent"
          label={t('discount')}
          inputMode="decimal"
          unit={{ text: '%', position: 'end' }}
        />
        <Text
          name="completionValidMonths"
          label={t('validity')}
          inputMode="numeric"
          unit={{ text: t('monthsAfterDue'), position: 'end' }}
        />
        <Field label={t('code')} hint={t('codeHint')}>
          {(control) => <Input {...control} value={codePattern} readOnly />}
        </Field>
      </div>
    </SettingsCard>
  );
}
