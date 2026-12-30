import { toast } from 'sonner';

const IS_DEV = import.meta.env.DEV;

/**
 * Normalizes any Axios or unexpected error into a consistent structure.
 */
export const normalizeApiError = (error) => {
  if (error?.isNormalized) return error;

  const response = error?.response;
  const data = response?.data;
  const requestId =
    data?.requestId ||
    response?.headers?.['x-request-id'] ||
    null;

  if (!response) {
    return {
      isNormalized: true,
      message: 'Unable to reach HostelBazaar server. Check your connection and try again.',
      code: 'NETWORK_ERROR',
      status: 0,
      requestId: null,
      errors: [],
      endpoint: error?.config?.url || '',
    };
  }

  return {
    isNormalized: true,
    message:
      data?.message ||
      (response.status >= 500
        ? 'Something went wrong on our end. Please try again.'
        : 'The request could not be completed.'),
    code: data?.code || 'REQUEST_FAILED',
    status: response.status,
    requestId,
    errors: Array.isArray(data?.errors) ? data.errors : [],
    endpoint: error?.config?.url || '',
  };
};

/**
 * Displays a toast notification for an error while logging diagnostics in dev mode.
 */
export const showErrorToast = (error, fallbackMessage) => {
  const normalized = normalizeApiError(error);
  const descriptionParts = [];

  if (normalized.requestId && (normalized.status >= 500 || IS_DEV)) {
    descriptionParts.push(`Ref: ${normalized.requestId.slice(0, 8)}`);
  }

  if (IS_DEV && normalized.endpoint) {
    descriptionParts.push(`${normalized.status || 'NET'} ${normalized.endpoint}`);
    // eslint-disable-next-line no-console
    console.error('[HostelBazaar API Error]', normalized);
  }

  toast.error(normalized.message || fallbackMessage || 'Something went wrong.', {
    description: descriptionParts.length > 0 ? descriptionParts.join(' • ') : undefined,
    duration: normalized.status >= 500 ? 6000 : 4000,
  });

  return normalized;
};

/**
 * Applies backend field-level errors onto a React Hook Form setError callback.
 */
export const applyServerFieldErrors = (normalizedError, setError) => {
  if (!setError || !Array.isArray(normalizedError?.errors)) return false;
  let applied = false;
  for (const item of normalizedError.errors) {
    if (item?.field && item?.message) {
      setError(item.field, { type: 'server', message: item.message });
      applied = true;
    }
  }
  return applied;
};
