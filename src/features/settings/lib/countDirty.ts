/**
 * How many fields differ from what was loaded, from React Hook Form's `dirtyFields` (nested
 * objects and arrays of `true`): "2 modifications non enregistrées".
 */
export function countDirty(dirty: unknown): number {
  if (dirty === true) return 1;
  if (Array.isArray(dirty)) return dirty.reduce<number>((sum, item) => sum + countDirty(item), 0);
  if (typeof dirty === 'object' && dirty !== null) {
    return Object.values(dirty).reduce<number>((sum, item) => sum + countDirty(item), 0);
  }
  return 0;
}
