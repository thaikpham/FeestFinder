/**
 * The query keys that keep /?city=<slug> off that city's cached page (next.config.ts): the search,
 * a style or a branch of the EDM tree, and the home list's own filters and paging (its chips and "Xem thêm"), which the home
 * page reads from the address itself.
 */
export const LIST_KEYS = ['q', 'style', 'branch', 'time', 'price', 'cursor'] as const;
