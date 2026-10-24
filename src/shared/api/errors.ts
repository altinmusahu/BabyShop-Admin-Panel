/**
 * The .NET API answers errors with RFC 9457 ProblemDetails. For business rules (400) the
 * customer-facing sentence is in `detail`; `title` is a generic label ("Request not allowed").
 */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: string | undefined;

  constructor(status: number, detail: string | undefined) {
    super(detail ?? `API request failed with status ${String(status)}`);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
  }
}

export function toApiError(status: number, body: unknown): ApiError {
  const detail =
    typeof body === 'object' && body !== null && 'detail' in body && typeof body.detail === 'string'
      ? body.detail
      : undefined;
  return new ApiError(status, detail);
}

type ErrorMessageKey =
  | 'generic'
  | 'network'
  | 'unauthorized'
  | 'forbidden'
  | 'notFound'
  | 'invalidCredentials'
  | 'suspended';

/** A sentence for a status where the screen knows better, e.g. a 401 on sign-in. */
type StatusMessages = Partial<Record<number, ErrorMessageKey>>;

/**
 * The one place that turns any failure into a sentence for staff. Never shows a status
 * code. `t` is `useTranslations('errors')`.
 */
export function userMessage(
  error: unknown,
  t: (key: ErrorMessageKey) => string,
  byStatus: StatusMessages = {},
): string {
  if (error instanceof ApiError) {
    const key = byStatus[error.status];
    if (key) return t(key);
    if (error.status === 400 && error.detail) return error.detail;
    if (error.status === 401) return t('unauthorized');
    if (error.status === 403) return t('forbidden');
    if (error.status === 404) return t('notFound');
    return t('generic');
  }
  // fetch() rejects with a TypeError when the network is down.
  if (error instanceof TypeError) return t('network');
  return t('generic');
}
