export type UserRole =
  | 'DEMANDEUR'
  | 'SUPERIEUR'
  | 'ACHAT'
  | 'FINANCE'
  | 'DG'
  | 'RECEPTIONNAIRE';

export interface UserContext {
  userId: number;
  role: UserRole;
  accessToken?: string;
}

export interface ApiFieldError {
  champ: string;
  message: string;
}

export interface ApiError {
  title: string;
  status: number;
  code?: string;
  detail?: string;
  erreurs?: ApiFieldError[];
}

export interface PaginatedResponse<T> {
  contenu: T[];
  page: number;
  taille: number;
  totalElements: number;
  totalPages: number;
}

export type ISODateString = string;
export type ISODateTimeString = string;
