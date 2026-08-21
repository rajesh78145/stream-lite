import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowLeft, FiShield } from "react-icons/fi";

import { useAuth } from "../context/AuthContext";

const OTP_LENGTH = 6;
const OTP_EXPIRY_SECONDS = 2 * 60;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_RESENDS = 3;

const VerifyRegistration = () => {
  const navigate = useNavigate();

  const { pendingRegistration, verifyRegistrationOtp, resendOtp } = useAuth();

  const registrationEmail = pendingRegistration?.email || "";

  const [verificationCompleted, setVerificationCompleted] = useState(false);
  const inputRefs = useRef([]);

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));

  const [timeLeft, setTimeLeft] = useState(OTP_EXPIRY_SECONDS);

  const [resendCooldown, setResendCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  const [resendCount, setResendCount] = useState(0);

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!pendingRegistration && !verificationCompleted) {
      navigate("/register", { replace: true });
      return;
    }

    if (pendingRegistration) {
      inputRefs.current[0]?.focus();
    }
  }, [pendingRegistration, verificationCompleted, navigate]);

  useEffect(() => {
    if (!pendingRegistration || timeLeft <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [pendingRegistration, timeLeft]);

  useEffect(() => {
    if (!pendingRegistration || resendCooldown <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setResendCooldown((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [pendingRegistration, resendCooldown]);

  if (!pendingRegistration && !verificationCompleted) {
    return null;
  }

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(
      2,
      "0",
    )}:${String(remainingSeconds).padStart(2, "0")}`;
  };

  const currentOtp = otp.join("");

  const handleChange = (index, value) => {
    const numericValue = value.replace(/\D/g, "");

    if (!numericValue) {
      setOtp((current) => {
        const next = [...current];
        next[index] = "";
        return next;
      });

      return;
    }

    if (numericValue.length > 1) {
      const digits = numericValue.slice(0, OTP_LENGTH).split("");

      setOtp((current) => {
        const next = [...current];

        digits.forEach((digit, offset) => {
          const targetIndex = index + offset;

          if (targetIndex < OTP_LENGTH) {
            next[targetIndex] = digit;
          }
        });

        return next;
      });

      const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);

      inputRefs.current[nextIndex]?.focus();

      return;
    }

    setOtp((current) => {
      const next = [...current];
      next[index] = numericValue;
      return next;
    });

    setError("");
    setMessage("");

    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === "Backspace") {
      if (otp[index]) {
        setOtp((current) => {
          const next = [...current];
          next[index] = "";
          return next;
        });

        return;
      }

      if (index > 0) {
        inputRefs.current[index - 1]?.focus();

        setOtp((current) => {
          const next = [...current];
          next[index - 1] = "";
          return next;
        });
      }
    }

    if (event.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();

    const pastedText = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pastedText) {
      return;
    }

    const digits = pastedText.split("");

    setOtp(digits.concat(Array(OTP_LENGTH - digits.length).fill("")));

    const focusIndex = Math.min(digits.length, OTP_LENGTH - 1);

    inputRefs.current[focusIndex]?.focus();
    setError("");
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (timeLeft <= 0) {
      setError("This code has expired. Please request a new one.");
      return;
    }

    if (currentOtp.length !== OTP_LENGTH) {
      setError("Enter the complete 6-digit verification code.");
      return;
    }

    setError("");
    setMessage("");
    setLoading(true);

    try {
      setVerificationCompleted(true);

      await verifyRegistrationOtp(currentOtp);

      navigate("/", {
        replace: true,
      });
    } catch (error) {
      setVerificationCompleted(false);

      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to verify your account.",
      );

      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || resendCount >= MAX_RESENDS || resending) {
      return;
    }

    setError("");
    setMessage("");
    setResending(true);

    try {
      const result = await resendOtp("registration");

      setOtp(Array(OTP_LENGTH).fill(""));

      setTimeLeft(OTP_EXPIRY_SECONDS);

      setResendCooldown(RESEND_COOLDOWN_SECONDS);

      setResendCount(result.resendCount ?? resendCount + 1);

      setMessage("A new verification code has been sent.");

      inputRefs.current[0]?.focus();
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to resend the verification code.",
      );

      if (error?.response?.status === 429) {
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
      }
    } finally {
      setResending(false);
    }
  };

  const resendLimitReached = resendCount >= MAX_RESENDS;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent px-4 py-6 theme-text sm:px-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute -left-32 -top-32 h-72 w-72 rounded-full bg-[#155EE4]/10 blur-3xl"
          animate={{
            x: [0, 25, 0],
            y: [0, 15, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#C50036]/10 blur-3xl"
          animate={{
            x: [0, -20, 0],
            y: [0, -15, 0],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <motion.div
        initial={{
          opacity: 0,
          y: 18,
          scale: 0.985,
        }}
        animate={{
          opacity: 1,
          y: 0,
          scale: 1,
        }}
        transition={{
          duration: 0.35,
          ease: "easeOut",
        }}
        className="relative w-full max-w-md"
      >
        <div className="rounded-3xl border theme-divider theme-surface p-6 shadow-2xl sm:p-9">
          <motion.button
            type="button"
            onClick={() => navigate("/register")}
            initial={{
              opacity: 0,
              x: -8,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 0.3,
              delay: 0.08,
            }}
            className="mb-8 flex items-center gap-2 text-sm theme-text/45 transition theme-link"
          >
            <FiArrowLeft size={17} />
            Back to registration
          </motion.button>

          <motion.div
            initial={{
              opacity: 0,
              scale: 0.8,
            }}
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: 0.35,
              delay: 0.12,
            }}
            className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#155EE4]/10 text-[#6f9ffb]"
          >
            <FiShield size={22} />
          </motion.div>

          <motion.div
            initial={{
              opacity: 0,
              y: 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 0.35,
              delay: 0.16,
            }}
            className="mb-8"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
              STREAM-LITE
            </p>

            <h1 className="text-3xl font-semibold tracking-tight">
              Verify your account
            </h1>

            <p className="mt-3 text-sm leading-6 theme-text/45">
              Enter the 6-digit code we sent to your registered email address.
            </p>

            <p className="mt-2 truncate text-sm font-medium theme-text/75">
              {registrationEmail}
            </p>
          </motion.div>

          {error && (
            <motion.div
              initial={{
                opacity: 0,
                y: -6,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="mb-5 rounded-xl border border-[#C50036]/30 bg-[#C50036]/10 px-4 py-3 text-sm text-[#ff7a9b]"
            >
              {error}
            </motion.div>
          )}

          {message && (
            <motion.div
              initial={{
                opacity: 0,
                y: -6,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              className="mb-5 rounded-xl border border-[#155EE4]/30 bg-[#155EE4]/10 px-4 py-3 text-sm text-[#7daaff]"
            >
              {message}
            </motion.div>
          )}

          <form onSubmit={handleSubmit}>
            <motion.div
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.35,
                delay: 0.2,
              }}
            >
              <label className="mb-3 block text-sm font-medium theme-text-secondary">
                Verification code
              </label>

              <div className="flex justify-between gap-2 sm:gap-3">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={(element) => {
                      inputRefs.current[index] = element;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={1}
                    value={digit}
                    onChange={(event) =>
                      handleChange(index, event.target.value)
                    }
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={handlePaste}
                    className="h-14 w-11 rounded-xl border theme-border theme-input text-center text-xl font-semibold theme-text outline-none transition focus:border-[#155EE4] focus:ring-2 focus:ring-[#155EE4]/10 sm:h-15 sm:w-13"
                    aria-label={`OTP digit ${index + 1}`}
                  />
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                duration: 0.35,
                delay: 0.25,
              }}
              className="mt-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs theme-text/35">Code expires in</p>

                  <p
                    className={
                      timeLeft <= 30
                        ? "mt-1 text-xs font-semibold text-[#C50036]"
                        : "mt-1 text-xs font-semibold theme-text/60"
                    }
                  >
                    {formatTime(timeLeft)}
                  </p>
                </div>

                <div className="text-right">
                  {resendLimitReached ? (
                    <p className="text-xs text-[#C50036]">
                      Resend limit reached
                    </p>
                  ) : resendCooldown > 0 ? (
                    <>
                      <p className="text-xs theme-text/35">
                        Resend available in
                      </p>

                      <p className="mt-1 text-xs font-semibold theme-text/60">
                        {formatTime(resendCooldown)}
                      </p>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={resending}
                      className="text-xs font-semibold text-[#6f9ffb] transition theme-link disabled:opacity-50"
                    >
                      {resending ? "Resending..." : "Resend code"}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>

            <motion.button
              type="submit"
              disabled={
                loading || currentOtp.length !== OTP_LENGTH || timeLeft <= 0
              }
              initial={{
                opacity: 0,
                y: 8,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.35,
                delay: 0.3,
              }}
              className="mt-7 h-13 w-full rounded-xl bg-[#155EE4] text-sm font-semibold theme-text transition hover:bg-[#0f4fc7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Verifying..." : "Verify and continue"}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </main>
  );
};

export default VerifyRegistration;
