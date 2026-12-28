/**
 * Catches malformed JSON bodies from express.json() and responds with a
 * clean, generic message — never the default Express error page, which by
 * default included the full stack trace and absolute file paths (verified
 * during the Phase 12 security review: a `curl` with a broken JSON body
 * leaked server file paths to anyone, unauthenticated).
 */
export function jsonParseErrorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }
  next(err);
}

/**
 * Last-resort error handler — catches anything no controller's own
 * try/catch handled (a bug, an unexpected driver error, anything). Logs the
 * real error server-side, but the client only ever sees a generic message:
 * never a stack trace, a file path, or a raw database error string.
 */
export function finalErrorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: "Something went wrong. Please try again." });
}
