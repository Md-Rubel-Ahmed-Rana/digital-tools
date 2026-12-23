export interface ApiErrorPayload {
  statusCode?: number;
  success?: boolean;
  message?: string;
  errorMessages?: Array<{ path?: string | number; message?: string }>;
  error?: {
    code?: string;
    details?: Record<string, unknown>;
  };
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (!err || typeof err !== "object") return fallback;

  const rtkError = err as {
    status?: number | string;
    data?: ApiErrorPayload | string;
    error?: string;
    message?: string;
  };

  if (typeof rtkError.data === "string" && rtkError.data.trim()) {
    return rtkError.data;
  }

  if (rtkError.data && typeof rtkError.data === "object") {
    if (rtkError.data.message) {
      return rtkError.data.message;
    }
    if (
      Array.isArray(rtkError.data.errorMessages) &&
      rtkError.data.errorMessages[0]?.message
    ) {
      return rtkError.data.errorMessages[0].message;
    }
  }

  if (rtkError.status === "FETCH_ERROR") {
    return "Unable to reach the server. Please check your connection and try again.";
  }

  if (rtkError.message) return rtkError.message;
  if (rtkError.error) return rtkError.error;

  return fallback;
}
