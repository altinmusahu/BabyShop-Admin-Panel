import { cn } from '@/shared/lib/cn';
import type { ProductImage } from '../api/schemas';

const toneClass = {
  peche: 'bg-tint-peche text-coeur',
  soleil: 'bg-tint-soleil text-soleil',
  menthe: 'bg-tint-menthe text-sapin',
  ciel: 'bg-tint-ciel text-deep',
} as const;

type ProductPhotoProps = { image: ProductImage; alt: string; className?: string };

/** A product photo on its tint; the sample images (no URL) are a drawn bodysuit. */
export function ProductPhoto({ image, alt, className }: ProductPhotoProps) {
  return (
    <span
      className={cn(
        'grid size-full place-items-center overflow-hidden rounded-[18px]',
        toneClass[image.tone],
        className,
      )}
    >
      {image.url ? (
        <img src={image.url} alt={alt} className="size-full object-cover" />
      ) : (
        <BodysuitDrawing label={alt} />
      )}
    </span>
  );
}

function BodysuitDrawing({ label }: { label: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="size-3/5"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <path
        d="M30 18c6 4 12 6 20 6s14-2 20-6l18 12-8 14-8-4v38c0 4-3 6-6 6H58l-8 6-8-6H34c-3 0-6-2-6-6V40l-8 4-8-14z"
        className="fill-white"
      />
      <path
        d="M38 19c4 5 8 7 12 7s8-2 12-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="50" cy="40" r="2.5" fill="currentColor" />
      <circle cx="50" cy="49" r="2.5" fill="currentColor" />
      <path
        d="M50 70c-6-4-9-7-9-10a4.5 4.5 0 0 1 9-2 4.5 4.5 0 0 1 9 2c0 3-3 6-9 10z"
        fill="currentColor"
      />
    </svg>
  );
}
