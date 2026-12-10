import { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Layers } from "lucide-react";
import { api } from "../api/client";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/auth/reset-password", { token, password });
      setSuccess(true);
      setTimeout(() => navigate("/login"), 2000);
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
          {!token ? (
            <p className="text-[13px] text-status-rejected">
              This reset link is missing a token. Please request a new one.
            </p>
          ) : success ? (
            <>
              <h1 className="text-[17px] font-semibold text-ink">Password updated</h1>
              <p className="mt-2 text-[13px] text-muted">
                Redirecting you to login…
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[17px] font-semibold text-ink">Set a new password</h1>

              <form onSubmit={handleSubmit} className="mt-4">
                <label className="block text-[13px] font-medium text-ink">
                  New password
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
                  />
                </label>

                <label className="mt-4 block text-[13px] font-medium text-ink">
                  Confirm new password
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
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
                  {submitting ? "Updating…" : "Update password"}
                </button>
              </form>
            </>
          )}

          <p className="mt-4 text-center text-[13px] text-muted">
            <Link to="/login" className="font-medium text-brand-blue">
              &larr; Back to login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
