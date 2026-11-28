import { HttpErrorResponse } from '@angular/common/http';

export function getApiError(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'object' && body !== null && 'message' in body) {
      const message = body.message;
      if (typeof message === 'string') {
        return message;
      }
    }
    if (error.status === 0) {
      return 'Cannot reach the server. Check your connection and try again.';
    }
  }
  return fallback;
}
