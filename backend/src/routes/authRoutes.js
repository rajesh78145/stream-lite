import express from "express";
import {
  register,
  login,
  verifyLoginOtp,
  verifyRegistrationOtp,
  resendAuthOtp,
  forgotPassword,
  verifyPasswordResetOtp,
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/verify-otp", verifyLoginOtp);
router.post("/verify-registration-otp", verifyRegistrationOtp);
router.post("/resend-otp", resendAuthOtp);
router.post("/forgot-password", forgotPassword);

router.post("/verify-password-reset-otp", verifyPasswordResetOtp);

export default router;
