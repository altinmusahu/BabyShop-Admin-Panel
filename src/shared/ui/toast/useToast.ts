import { use } from 'react';
import { ToastContext, type ShowToast } from './context';

/** `const toast = useToast(); toast(t('saved'))` */
export function useToast(): ShowToast {
  const show = use(ToastContext);
  if (!show) throw new Error('useToast must be used inside <ToastProvider>.');
  return show;
}
