import { registerUser, loginUser, getUserById, AuthError } from "../services/authService.js";

function handleAuthError(res, error) {
  if (error instanceof AuthError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  // Mongoose duplicate-key race (two requests registering the same email at once)
  if (error.code === 11000) {
    return res.status(409).json({ error: "An account with this email or mobile already exists." });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

export async function register(req, res) {
  try {
    const result = await registerUser(req.body || {});
    res.status(201).json(result);
  } catch (error) {
    handleAuthError(res, error);
  }
}

export async function login(req, res) {
  try {
    const result = await loginUser(req.body || {});
    res.status(200).json(result);
  } catch (error) {
    handleAuthError(res, error);
  }
}

export async function me(req, res) {
  try {
    const user = await getUserById(req.user.sub);
    res.status(200).json({ user });
  } catch (error) {
    handleAuthError(res, error);
  }
}
