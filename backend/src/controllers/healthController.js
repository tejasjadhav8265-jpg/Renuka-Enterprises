/**
 * Responds to GET /api/health. Used to confirm the API is running and reachable —
 * no database or business logic involved yet.
 */
export function getHealth(req, res) {
  res.json({ status: "ok", service: "renuka-enterprises-backend" });
}
