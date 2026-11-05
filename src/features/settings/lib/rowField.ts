/** `methods.2.enabled`: one row's field in a list of the form, typed for React Hook Form. */
export function rowField<L extends string, F extends string>(list: L, index: number, field: F) {
  return `${list}.${String(index)}.${field}` as `${L}.${number}.${F}`;
}
