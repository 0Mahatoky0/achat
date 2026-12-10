import type { ApiError, ApiFieldError, UserContext } from '../types/common.types';

export interface HttpRequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown;
  headers?: HeadersInit;
  userContext?: UserContext;
}

export class ApiClientError extends Error {
  readonly apiError: ApiError;

  constructor(apiError: ApiError) {
    super(apiError.detail ?? apiError.title);
    this.name = 'ApiClientError';
    this.apiError = apiError;
  }
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/+$/, '');

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function parseFieldErrors(value: unknown): ApiFieldError[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const errors = value.filter(
    (item): item is ApiFieldError =>
      isRecord(item) && typeof item.champ === 'string' && typeof item.message === 'string'
  );

  return errors;
}

function createApiError(response: Response, responseText: string): ApiError {
  let payload: unknown;

  try {
    payload = JSON.parse(responseText);
  } catch {
    return {
      title: response.statusText || 'Erreur de requête',
      status: response.status,
      detail: responseText || `La requête a échoué avec le statut ${response.status}.`
    };
  }

  if (!isRecord(payload)) {
    return {
      title: response.statusText || 'Erreur de requête',
      status: response.status,
      detail: `La requête a échoué avec le statut ${response.status}.`
    };
  }

  const apiError: ApiError = {
    title: typeof payload.title === 'string' ? payload.title : response.statusText || 'Erreur de requête',
    status: typeof payload.status === 'number' ? payload.status : response.status
  };

  if (typeof payload.code === 'string') {
    apiError.code = payload.code;
  }
  if (typeof payload.detail === 'string') {
    apiError.detail = payload.detail;
  }

  const fieldErrors = parseFieldErrors(payload.erreurs);
  if (fieldErrors) {
    apiError.erreurs = fieldErrors;
  }

  return apiError;
}

function buildUrl(path: string): string {
  return `${baseUrl}/${path.replace(/^\/+/, '')}`;
}

async function request<T>(path: string, options: HttpRequestOptions = {}): Promise<T | undefined> {
  const { body, headers, userContext, ...requestOptions } = options;
  const requestHeaders = new Headers(headers);

  if (!requestHeaders.has('Accept')) {
    requestHeaders.set('Accept', 'application/json');
  }

  if (body !== undefined && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (userContext) {
    requestHeaders.set('X-User-Id', String(userContext.userId));
    requestHeaders.set('X-User-Role', userContext.role);
    if (userContext.accessToken) {
      requestHeaders.set('Authorization', `Bearer ${userContext.accessToken}`);
    }
  }

  const response = await fetch(buildUrl(path), {
    ...requestOptions,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const responseText = response.status === 204 ? '' : await response.text();

  if (!response.ok) {
    throw new ApiClientError(createApiError(response, responseText));
  }

  if (responseText.length === 0) {
    return undefined;
  }

  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new ApiClientError({
      title: 'Réponse API invalide',
      status: response.status,
      code: 'INVALID_JSON_RESPONSE',
      detail: 'Le serveur a renvoyé un contenu qui ne peut pas être lu comme JSON.'
    });
  }
}

export const httpClient = {
  request
};
