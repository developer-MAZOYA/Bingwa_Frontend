import { Injectable } from '@angular/core';

export class ApiFailure extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

@Injectable({ providedIn: 'root' })
export class DealerApi {
  private token = '';

  setSession(token: string): void {
    this.token = token;
  }

  clearSession(): void {
    this.token = '';
  }

  async request<T>(path: string, method = 'GET', body?: unknown, timeoutMs = 12000): Promise<T> {
    const headers = new Headers({ Accept: 'application/json' });
    const form = body instanceof FormData;
    if (body !== undefined && !form) headers.set('Content-Type', 'application/json');
    if (this.token) headers.set('Authorization', 'Bearer ' + this.token);
    let response: Response;
    try {
      response = await fetch('/api/v1' + path, {
        method,
        headers,
        body: form ? body : body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch {
      throw new ApiFailure(0, 'Could not reach the dealership service. Try again shortly.');
    }

    if (!response.ok) {
      const failure = await response.json().catch(() => null);
      throw new ApiFailure(
        response.status,
        failure?.detail ?? failure?.message ?? 'The dealership service is unavailable. Try again.',
      );
    }
    if (response.status === 204) return undefined as T;
    return response.json().catch(() => {
      throw new ApiFailure(502, 'The dealership service returned an unexpected response. Try again shortly.');
    });
  }
}
