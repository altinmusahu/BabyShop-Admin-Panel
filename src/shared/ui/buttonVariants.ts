import { cva } from 'class-variance-authority';

/**
 * Back office buttons: flat pills (the storefront's chunky edge would be noise in dense screens).
 * Primary in Deep, ghost outlined in Encre. Use `buttonVariants` to style a link as a button.
 */
export const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-display font-semibold whitespace-nowrap',
    'transition-colors duration-150 ease-out',
    'disabled:pointer-events-none disabled:opacity-50 aria-busy:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-deep text-white hover:bg-deep-edge',
        ghost: 'bg-white text-encre ring-2 ring-encre ring-inset hover:bg-lilas',
        quiet: 'bg-transparent text-encre hover:bg-tint-ciel',
      },
      size: {
        sm: 'min-h-10 px-4 text-ui',
        md: 'min-h-12 px-6 text-body',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
