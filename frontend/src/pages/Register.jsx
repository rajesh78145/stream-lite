import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiArrowRight } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF } from "react-icons/fa6";

import { useAuth } from "../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();

  const { startRegistration, loginWithGoogle, loginWithFacebook } = useAuth();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.username.trim().length < 2) {
      setError("Username must contain at least 2 characters.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await startRegistration({
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });

      if (result.requiresOtp && result.purpose === "registration") {
        navigate("/verify-registration");
        return;
      }

      setSuccess("Account created successfully.");
    } catch (error) {
      setError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to create account",
      );
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const resetSocialLoading = () => {
      setSocialLoading("");
    };

    window.addEventListener("pageshow", resetSocialLoading);

    return () => {
      window.removeEventListener("pageshow", resetSocialLoading);
    };
  }, []);
  const handleGoogle = async () => {
    try {
      setError("");
      setSocialLoading("google");

      await loginWithGoogle();
    } catch (error) {
      setSocialLoading("");
      setError(error.message || "Google login failed");
    }
  };

  const handleFacebook = async () => {
    try {
      setError("");
      setSocialLoading("facebook");

      await loginWithFacebook();
    } catch (error) {
      setSocialLoading("");
      setError(error.message || "Facebook login failed");
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-transparent px-4 py-6 theme-text sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-72 w-72 rounded-full bg-[#155EE4]/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#C50036]/10 blur-3xl" />
        <div className="absolute right-1/3 top-1/3 h-44 w-44 rounded-full bg-[#155EE4]/5 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl border theme-divider theme-secondary shadow-2xl lg:grid-cols-[1.05fr_0.95fr]">
          {/* Intro */}
          <section className="hidden flex-col justify-between border-r theme-divider theme-secondary p-10 lg:flex xl:p-14">
            <div>
              <div className="mb-8 inline-flex rounded-full border border-[#155EE4]/30 bg-[#155EE4]/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#7daaff]">
                Stream-Lite
              </div>

              <h1 className="max-w-lg text-5xl font-semibold leading-[1.02] tracking-tight xl:text-6xl">
                Your videos.
                <br />
                Your plans.
                <br />
                Your way.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 theme-text-secondary">
                Create your account and start watching, downloading, and
                exploring everything Stream-Lite offers.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border theme-divider theme-input p-5">
                <strong className="block text-xl">Free</strong>

                <span className="mt-1 block text-sm theme-text-muted">
                  Start without payment
                </span>
              </div>

              <div className="rounded-2xl border theme-divider theme-input p-5">
                <strong className="block text-xl">OTP</strong>

                <span className="mt-1 block text-sm theme-text-muted">
                  Extra login protection
                </span>
              </div>
            </div>
          </section>

          {/* Register form */}
          <section className="flex min-h-180 items-center theme-surface p-6 sm:p-10 lg:p-12">
            <div className="mx-auto w-full max-w-md">
              <div className="mb-8">
                <div className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#155EE4]">
                  STREAM-LITE
                </div>

                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  Create account
                </h2>

                <p className="mt-2 text-sm theme-text/45 sm:text-base">
                  Join Stream-Lite and start watching.
                </p>
              </div>

              {error && (
                <div className="mb-4 rounded-xl border border-[#C50036]/30 bg-[#C50036]/10 px-4 py-3 text-sm text-[#ff7a9b]">
                  {error}
                </div>
              )}

              {success && (
                <div className="mb-4 rounded-xl border border-[#155EE4]/30 bg-[#155EE4]/10 px-4 py-3 text-sm text-[#7daaff]">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-medium theme-text-secondary"
                  >
                    Username
                  </label>

                  <input
                    id="username"
                    name="username"
                    type="text"
                    required
                    autoComplete="name"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Enter your username"
                    className="h-13 w-full rounded-xl border theme-border theme-input px-4 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
                  />
                </div>

                <div>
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
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium theme-text-secondary"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="new-password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="At least 8 characters"
                      className="h-13 w-full rounded-xl border theme-border theme-input px-4 pr-12 text-sm theme-text outline-none transition theme-placeholder focus:border-[#155EE4]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 theme-text-muted transition theme-hover-bg theme-link"
                    >
                      {showPassword ? (
                        <FiEyeOff size={18} />
                      ) : (
                        <FiEye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium theme-text-secondary"
                  >
                    Confirm password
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
                      onClick={() =>
                        setShowConfirmPassword((current) => !current)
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
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-2 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#155EE4] px-5 text-sm font-semibold theme-text transition hover:bg-[#0f4fc7] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Create account"}

                  {!loading && <FiArrowRight size={18} />}
                </button>
              </form>

              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 theme-divider" />

                <span className="text-xs theme-text/35">Or continue with</span>

                <div className="h-px flex-1 theme-divider" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleGoogle}
                  disabled={!!socialLoading}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border theme-border theme-bg text-sm font-medium theme-text transition theme-hover-bg hover:theme-input disabled:opacity-50"
                >
                  <FcGoogle size={19} />
                  {socialLoading === "google" ? "Connecting..." : "Google"}
                </button>

                <button
                  type="button"
                  onClick={handleFacebook}
                  disabled={!!socialLoading}
                  className="flex h-12 items-center justify-center gap-2 rounded-xl border theme-border theme-bg text-sm font-medium theme-text transition theme-hover-bg hover:theme-input disabled:opacity-50"
                >
                  <FaFacebookF size={16} className="text-[#1877F2]" />

                  {socialLoading === "facebook" ? "Connecting..." : "Facebook"}
                </button>
              </div>

              <p className="mt-7 text-center text-sm theme-text/45">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-medium text-[#6f9ffb] theme-link"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Register;
