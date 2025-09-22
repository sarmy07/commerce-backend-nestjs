export function createPaginationMeta(
  itemsPerPage: number,
  currentPage: number,
  totalItems: number,
) {
  return {
    itemsPerPage,
    currentPage,
    totalItems,
    totalPages: Math.ceil(totalItems / itemsPerPage), 
  };
}
