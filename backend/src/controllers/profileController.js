import { setPendingMobile, AuthError } from "../services/authService.js";

export async function updateMobile(req, res) {
  try {
    const { mobile } = req.body || {};
    if (!mobile || typeof mobile !== "string") {
      return res.status(422).json({ error: "mobile is required." });
    }
    const user = await setPendingMobile(req.user.sub, mobile);
    res.status(200).json({ user });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
