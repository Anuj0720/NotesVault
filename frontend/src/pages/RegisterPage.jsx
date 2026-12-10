import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Layers } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { isValidEmail } from "../utils/validation";
import GoogleAuthButton from "../components/shared/GoogleAuthButton";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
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
      await register(name, email, password);
      navigate("/");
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
          <h1 className="text-[17px] font-semibold text-ink">
            Create your account
          </h1>

          <div className="mt-4">
            <GoogleAuthButton
              onSuccess={() => navigate("/")}
              onError={setError}
            />
          </div>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-line" />
            <span className="text-[12px] text-muted">or</span>
            <div className="h-px flex-1 bg-line" />
          </div>

          <form onSubmit={handleSubmit}>
            <label className="block text-[13px] font-medium text-ink">
              Full name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none focus:border-brand-blue/50"
              />
            </label>

            <label className="mt-4 block text-[13px] font-medium text-ink">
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

            <label className="mt-4 block text-[13px] font-medium text-ink">
              Password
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

            {error && (
              <p className="mt-3 text-[13px] text-status-rejected">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 h-10 w-full rounded-lg bg-brand-blue text-[14px] font-medium text-white hover:bg-brand-blue/90 disabled:opacity-60"
            >
              {submitting ? "Creating account…" : "Register"}
            </button>
          </form>

          <p className="mt-4 text-center text-[13px] text-muted">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-brand-blue">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
