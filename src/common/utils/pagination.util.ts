import { PaginatedResponse } from '../dto/pagination.dto';

export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  page: number = 1,
  size: number = 10,
): PaginatedResponse<T> {
  const totalPages = Math.ceil(total / size);
  const currentPage = Math.max(1, Math.min(page, totalPages || 1));

  return {
    data,
    currentPage,
    totalPages,
    totalElements: total,
    size,
    hasNext: currentPage < totalPages,
    hasPrevious: currentPage > 1,
  };
}

export function getPaginationParams(page: number = 1, size: number = 10) {
  const normalizedPage = Math.max(1, page);
  const normalizedSize = Math.min(Math.max(1, size), 100); // Max 100 éléments par page
  const skip = (normalizedPage - 1) * normalizedSize;

  return {
    skip,
    take: normalizedSize,
    page: normalizedPage,
    size: normalizedSize,
  };
}