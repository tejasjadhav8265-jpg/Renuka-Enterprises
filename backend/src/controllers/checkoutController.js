import { requestOtp, OtpError } from "../services/otpService.js";
import { getUserById } from "../services/authService.js";

/**
 * Sends the fresh, payment-time OTP always to the account's own verified
 * mobile — never a client-supplied identifier, for the same reason
 * otpController's handlers don't take one either.
 */
export async function requestCheckoutOtpHandler(req, res) {
  try {
    const user = await getUserById(req.user.sub);
    if (!user?.mobile || !user.mobileVerified) {
      return res.status(403).json({
        error: "A verified mobile number is required before checkout. Verify it from your account first.",
      });
    }

    const result = await requestOtp({
      identifier: user.mobile,
      channel: "mobile",
      purpose: "checkout_payment",
    });
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof OtpError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
