export function buildPaginationMeta(page, limit, total) {
  const parsedPage = Math.max(1, Number(page) || 1);
  const parsedLimit = Math.max(1, Number(limit) || 12);
  const totalCount = Math.max(0, Number(total) || 0);

  return {
    page: parsedPage,
    limit: parsedLimit,
    total: totalCount,
    pages: Math.ceil(totalCount / parsedLimit) || 1
  };
}
