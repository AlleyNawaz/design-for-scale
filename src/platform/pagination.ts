import { ApiError } from './errors';

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 50;

export interface PageQuery {
  page: number;
  pageSize: number;
  sort: string;
  order: 'asc' | 'desc';
  q: string;
}

export function parsePageQuery(
  query: URLSearchParams,
  allowedSort: readonly string[],
  defaultSort: string,
): PageQuery {
  const pageRaw = query.get('page');
  const sizeRaw = query.get('pageSize');
  const sortRaw = query.get('sort') ?? defaultSort;
  const orderRaw = query.get('order') ?? 'asc';
  const q = (query.get('q') ?? '').trim();

  const page = pageRaw === null ? 1 : Number(pageRaw);
  const pageSize = sizeRaw === null ? DEFAULT_PAGE_SIZE : Number(sizeRaw);

  if (!Number.isInteger(page) || page < 1) {
    throw new ApiError(400, 'invalid_pagination', 'page must be an integer greater than or equal to 1.');
  }
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    throw new ApiError(
      400,
      'invalid_pagination',
      `pageSize must be an integer between 1 and ${MAX_PAGE_SIZE}.`,
    );
  }
  if (!allowedSort.includes(sortRaw)) {
    throw new ApiError(400, 'invalid_sort', `sort must be one of: ${allowedSort.join(', ')}.`);
  }
  if (orderRaw !== 'asc' && orderRaw !== 'desc') {
    throw new ApiError(400, 'invalid_sort', 'order must be asc or desc.');
  }
  if (q.length > 80) {
    throw new ApiError(400, 'invalid_filter', 'q must be 80 characters or fewer.');
  }

  return { page, pageSize, sort: sortRaw, order: orderRaw, q };
}

export function paginate<T>(items: T[], page: number, pageSize: number) {
  const total = items.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize;
  return {
    data: items.slice(start, start + pageSize),
    pagination: { page, pageSize, total, totalPages },
  };
}

export function compareText(left: string, right: string, order: 'asc' | 'desc'): number {
  const result = left.localeCompare(right);
  return order === 'asc' ? result : -result;
}
