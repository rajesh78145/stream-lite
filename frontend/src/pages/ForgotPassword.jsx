import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiEye, FiEyeOff, FiLock } from "react-icons/fi";

import { useAuth } from "../context/AuthContext";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const { startPasswordReset } = useAuth();

  const [form, setForm] = useState({
    email: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (form.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.newPassword !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await startPasswordReset({
        email: form.email.trim(),
        newPassword: form.newPassword,
        confirmPassword: form.confirmPassword,
      });

      if (result.requiresOtp && result.purpose === "password_reset") {
        navigate("/verify-password-reset");
        return;
      }

      setError(result.message || "Unable to start password reset.");
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to start password reset.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-transparent px-4 py-6 theme-text sm:px-6 lg:px-8">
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
          <Link
            to="/login"
            className="mb-8 flex items-center text-sm theme-text/45 transition theme-link"
          >
            ← Back to login
          </Link>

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
              delay: 0.1,
            }}
            className="mb-7 flex h-12 w-12 items-center justify-center rounded-xl bg-[#155EE4]/10 text-[#6f9ffb]"
          >
            <FiLock size={22} />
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
              delay: 0.14,
            }}
            className="mb-8"
          >
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
              STREAM-LITE
            </p>

            <h1 className="text-3xl font-semibold tracking-tight">
              Reset your password
            </h1>

            <p className="mt-3 text-sm leading-6 theme-text/45">
              Enter your email and choose a new password. We will send a
              verification code before changing your password.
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

          <form onSubmit={handleSubmit} className="space-y-5">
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
                delay: 0.18,
              }}
            >
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium theme-text-secondary"
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="h-13 w-full rounded-xl border theme-border theme-input px-4 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
              />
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
                delay: 0.22,
              }}
            >
              <label
                htmlFor="newPassword"
                className="mb-2 block text-sm font-medium theme-text-secondary"
              >
                New password
              </label>

              <div className="relative">
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={form.newPassword}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  className="h-13 w-full rounded-xl border theme-border theme-input px-4 pr-12 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 theme-text-muted transition theme-hover-bg theme-link"
                >
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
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
                delay: 0.26,
              }}
            >
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium theme-text-secondary"
              >
                Confirm new password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter password again"
                  className="h-13 w-full rounded-xl border theme-border theme-input px-4 pr-12 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((current) => !current)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 theme-text-muted transition theme-hover-bg theme-link"
                >
                  {showConfirmPassword ? (
                    <FiEyeOff size={18} />
                  ) : (
                    <FiEye size={18} />
                  )}
                </button>
              </div>
            </motion.div>

            <motion.button
              type="submit"
              disabled={loading}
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
              className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#155EE4] px-5 text-sm font-semibold theme-text transition hover:bg-[#0f4fc7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Sending verification code..." : "Continue"}

              {!loading && <FiArrowRight size={18} />}
            </motion.button>
          </form>

          <p className="mt-7 text-center text-sm theme-text/40">
            Remember your password?{" "}
            <Link to="/login" className="font-medium text-[#6f9ffb] theme-link">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </main>
  );
};

export default ForgotPassword;
