/**
 * Escapes every regex-special character so a string can be dropped into
 * `new RegExp()` and only ever match itself literally — never interpreted
 * as a pattern. Without this, a caller-supplied string like "(a+)+$" passed
 * straight into `new RegExp()` is a classic ReDoS (catastrophic
 * backtracking): the regex engine can hang for seconds to minutes on a
 * crafted input, and since Node is single-threaded, that hang blocks every
 * other request the server is handling. See productService.listProducts(),
 * whose `brand` filter is public and unauthenticated — exactly the kind of
 * place this needs to be used.
 */
export function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
