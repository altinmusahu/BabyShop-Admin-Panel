import { useRef } from 'react';
import { useTranslations } from 'use-intl';
import { userMessage } from '@/shared/api/errors';
import { useToast } from '@/shared/ui';
import { useUploadShopAsset } from '@/features/settings/api/mutations';

type AssetUploadProps = { asset: 'logo' | 'icon'; label: string; accept: string };

/** "Changer le logo": picks a file and uploads it at once (not part of "Enregistrer"). */
export function AssetUpload({ asset, label, accept }: AssetUploadProps) {
  const t = useTranslations('settings.shop.identity');
  const tErrors = useTranslations('errors');
  const toast = useToast();
  const upload = useUploadShopAsset(asset);
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        className="link self-start text-ui"
        aria-busy={upload.isPending || undefined}
        onClick={() => input.current?.click()}
      >
        {upload.isPending ? t('uploading') : label}
      </button>
      <input
        ref={input}
        type="file"
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = '';
          if (!file) return;
          upload.mutate(file, {
            onSuccess: () => {
              toast(t(asset === 'logo' ? 'logoUpdated' : 'iconUpdated'));
            },
            onError: (error) => {
              toast(userMessage(error, tErrors));
            },
          });
        }}
      />
    </>
  );
}
