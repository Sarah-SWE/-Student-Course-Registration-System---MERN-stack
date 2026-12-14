import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../AuthContext.jsx";
import { Notice } from "../components/ui.jsx";

const EyeIcon = ({ off }) => (
  <svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

const highlights = [
  ["Live", "seat counts"],
  ["One click", "to register"],
  ["Always", "up to date"],
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.username, form.password);
      navigate(u.role === "admin" ? "/admin/students" : "/student/courses");
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-white md:grid-cols-[1fr_1fr]">
      {/* Left: photo with a translucent card */}
      <section
        className="relative flex min-h-[420px] items-center justify-center overflow-hidden bg-cover bg-center p-6 md:min-h-screen"
        style={{ backgroundImage: "url('../images.jfif')" }}
      >
        <div className="absolute inset-0 bg-ink/25" />
        <div className="relative w-full max-w-md rounded-xl bg-pine/50 p-8 text-center text-white shadow-xl backdrop-blur-sm">
          <h1 className="font-display text-3xl font-bold md:text-4xl">
            Your semester starts here
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-100">
            Browse open courses, claim a seat before it is gone, and keep your
            whole schedule in one place.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-2 border-t border-white/20 pt-6">
            {highlights.map(([big, small]) => (
              <div key={big}>
                <p className="font-display text-xl font-bold">{big}</p>
                <p className="text-sm text-slate-200">{small}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Right: sign-in form */}
      <section className="relative flex flex-col justify-center px-6 py-12 md:px-16">
        <form onSubmit={submit} noValidate className="mx-auto w-full max-w-lg">
          <h2 className="font-display text-4xl font-bold">Hello again</h2>
          <p className="mb-8 mt-2 text-lg text-slate-600">
            Sign in to the Student Course Registration System
          </p>

          <Notice notice={notice} />

          <label htmlFor="username" className="mb-1.5 block text-lg">
            Email
          </label>
          <input
            id="username"
            className="input !rounded-lg !px-4 !py-3 !text-base"
            placeholder="User email"
            autoComplete="username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
          />

          <label htmlFor="password" className="mb-1.5 mt-6 block text-lg">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className="input !rounded-lg !px-4 !py-3 !pr-12 !text-base"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-600 hover:text-ink"
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>

          <div className="mt-3 text-right">
            <button
              type="button"
              className="text-base text-pine hover:underline"
              onClick={() =>
                setNotice({
                  type: "info",
                  text: "Passwords are reset by the registrar. Ask the registrar’s office for a new one.",
                })
              }
            >
              Forgot your password?
            </button>
          </div>

          <button
            className="btn mt-6 w-full !rounded-lg !py-3 !text-lg"
            disabled={busy}
          >
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <p className="mt-6 text-center text-sm text-slate-500">
            Need an account? The registrar’s office creates student accounts.
          </p>
        </form>
      </section>
    </div>
  );
}
