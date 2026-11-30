/** Event the header search listens for, so any feature can open it with a query. */
export const OPEN_SEARCH_EVENT = 'blueprint:open-search';

/** Opens the lesson search, optionally pre-filled (e.g. with selected text). */
export function openSearch(query = ''): void {
  window.dispatchEvent(new CustomEvent<string>(OPEN_SEARCH_EVENT, { detail: query }));
}
