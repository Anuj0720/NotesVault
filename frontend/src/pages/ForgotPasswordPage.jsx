import { useState } from "react";
import { Link } from "react-router-dom";
import { Layers } from "lucide-react";
import { api } from "../api/client";
import { isValidEmail } from "../utils/validation";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Layers size={22} className="text-brand-blue" />
          <span className="text-lg font-semibold text-ink">NoteVault</span>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6 shadow-card">
          {sent ? (
            <>
              <h1 className="text-[17px] font-semibold text-ink">Check your email</h1>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                If an account exists for <strong>{email}</strong>, we've sent
                a link to reset your password. It expires in 1 hour.
              </p>
              <Link
                to="/login"
                className="mt-5 inline-block text-[13px] font-medium text-brand-blue"
              >
                &larr; Back to login
              </Link>
            </>
          ) : (
            <>
              <h1 className="text-[17px] font-semibold text-ink">Reset your password</h1>
              <p className="mt-1 text-[13px] text-muted">
                Enter your email and we'll send you a reset link.
              </p>

              <form onSubmit={handleSubmit} className="mt-4">
                <label className="block text-[13px] font-medium text-ink">
                  Email address
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
                  />
                </label>

                {error && (
                  <p className="mt-3 text-[13px] text-status-rejected">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-5 h-10 w-full rounded-lg bg-brand-blue text-[14px] font-medium text-white hover:bg-brand-blue/90 disabled:opacity-60"
                >
                  {submitting ? "Sending…" : "Send reset link"}
                </button>
              </form>

              <p className="mt-4 text-center text-[13px] text-muted">
                <Link to="/login" className="font-medium text-brand-blue">
                  &larr; Back to login
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
