import { requestOtp, verifyOtp, OtpError } from "../services/otpService.js";
import { getUserById, markChannelVerified } from "../services/authService.js";

function handleOtpError(res, error) {
  if (error instanceof OtpError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

function channelIdentifierFor(user, channel) {
  if (channel === "email") return user.email;
  if (channel === "mobile") return user.mobile;
  return null;
}

/**
 * Both handlers deliberately ignore any "identifier" the client might send
 * and always use the authenticated user's own stored email/mobile instead.
 * Accepting a client-supplied identifier here would let a logged-in user
 * request OTPs be sent to an arbitrary stranger's email/phone number.
 */
export async function requestOtpHandler(req, res) {
  try {
    const { channel } = req.body || {};
    if (channel !== "email" && channel !== "mobile") {
      return res.status(422).json({ error: 'channel must be "email" or "mobile".' });
    }

    const user = await getUserById(req.user.sub);
    const alreadyVerified = channel === "email" ? user.emailVerified : user.mobileVerified;
    if (alreadyVerified) {
      return res.status(400).json({ error: `Your ${channel} is already verified.` });
    }

    const identifier = channelIdentifierFor(user, channel);
    if (!identifier) {
      return res.status(400).json({
        error: "No mobile number on file yet. Add one first via PATCH /api/auth/profile/mobile.",
      });
    }

    const purpose = channel === "email" ? "verify_email" : "verify_mobile";
    const result = await requestOtp({ identifier, channel, purpose });
    res.status(200).json(result);
  } catch (error) {
    handleOtpError(res, error);
  }
}

export async function verifyOtpHandler(req, res) {
  try {
    const { channel, code } = req.body || {};
    if (channel !== "email" && channel !== "mobile") {
      return res.status(422).json({ error: 'channel must be "email" or "mobile".' });
    }
    if (!code || typeof code !== "string") {
      return res.status(422).json({ error: "code is required." });
    }

    const user = await getUserById(req.user.sub);
    const identifier = channelIdentifierFor(user, channel);
    if (!identifier) {
      return res.status(400).json({ error: "No identifier on file for this channel." });
    }

    const purpose = channel === "email" ? "verify_email" : "verify_mobile";
    await verifyOtp({ identifier, channel, purpose, code });
    const updatedUser = await markChannelVerified(req.user.sub, channel);
    res.status(200).json({ user: updatedUser });
  } catch (error) {
    handleOtpError(res, error);
  }
}
