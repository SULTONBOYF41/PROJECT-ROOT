interface PaginationParams {
  page?: string;
  pageSize?: string;
}

export function parsePagination({ page, pageSize }: PaginationParams) {
  const pageNumber = Math.max(1, Number.parseInt(page ?? '1', 10) || 1);
  const sizeNumber = Math.min(100, Math.max(1, Number.parseInt(pageSize ?? '20', 10) || 20));

  return {
    page: pageNumber,
    pageSize: sizeNumber,
    offset: (pageNumber - 1) * sizeNumber,
    limit: sizeNumber
  };
}
