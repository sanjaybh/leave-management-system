import { PAGINATION_DEFAULTS } from '@lms/config';
import type { PaginationQuery } from '@lms/types';

export interface NormalizedPagination {
  page: number;
  limit: number;
  skip: number;
  sortBy: string;
  sortOrder: 1 | -1;
  search?: string;
}

export function normalizePagination(
  query: PaginationQuery,
  defaultSortBy = 'createdAt',
): NormalizedPagination {
  const page = Math.max(1, Number(query.page) || PAGINATION_DEFAULTS.PAGE);
  const limit = Math.min(
    PAGINATION_DEFAULTS.MAX_LIMIT,
    Math.max(1, Number(query.limit) || PAGINATION_DEFAULTS.LIMIT),
  );
  return {
    page,
    limit,
    skip: (page - 1) * limit,
    sortBy: query.sortBy || defaultSortBy,
    sortOrder: query.sortOrder === 'asc' ? 1 : -1,
    search: query.search?.trim() || undefined,
  };
}

export function buildPaginationMeta(
  page: number,
  limit: number,
  totalItems: number,
): { page: number; limit: number; totalItems: number; totalPages: number; hasNextPage: boolean; hasPrevPage: boolean } {
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
