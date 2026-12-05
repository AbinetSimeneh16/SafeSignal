import { useState } from "react";
import { LogIn, LogOut, UserCircle2, UserPlus } from "lucide-react";
import { Alert } from "../../components/ui";
import { useLanguage } from "../../i18n/LanguageContext";
import { signIn, signOut, signUp } from "./authApi";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignInCard({ user, onChanged }) {
  const { t, language } = useLanguage();
  const [mode, setMode] = useState("signin");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    const username = form.username.trim();
    if (!username) return setError(t("account.signin.errorUsername"));
    if (mode === "signup" && form.email && !EMAIL_PATTERN.test(form.email.trim())) return setError(t("account.signin.errorEmail"));
    if (form.password.length < 8) return setError(t("account.signin.errorPassword"));
    setError(null);
    setBusy(true);
    try {
      const result =
        mode === "signin"
          ? await signIn(username, form.password)
          : await signUp({ username, email: form.email.trim(), password: form.password, preferred_language: language });
      setForm({ username: "", email: "", password: "" });
      onChanged(result.user);
    } catch (err) {
      // Show the server's own message for validation errors (e.g. "This password is too common.").
      const serverMessage = err.status === 400 && err.data ? Object.values(err.data).flat().find((item) => typeof item === "string") : null;
      setError(err.status === 401 ? t("account.signin.errorWrong") : serverMessage || t("common.error"));
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div className="card">
        <h2 className="card-title">
          <UserCircle2 size={20} aria-hidden="true" />
          {t("account.signin.signedInTitle")}
        </h2>
        <p>{t("account.signin.signedInAs", { name: user.username })}</p>
        {user.demo && <p className="field-hint">{t("account.signin.demoUser")}</p>}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            signOut();
            onChanged(null);
          }}
        >
          <LogOut size={18} aria-hidden="true" />
          {t("account.signin.signOut")}
        </button>
      </div>
    );
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <h2 className="card-title">
        <UserCircle2 size={20} aria-hidden="true" />
        {mode === "signin" ? t("account.signin.title") : t("account.signin.signupTitle")}
      </h2>
      <p className="muted">{t("account.signin.optional")}</p>

      <div className="field">
        <label className="field-label" htmlFor="auth-username">{t("account.signin.username")}</label>
        <input id="auth-username" className="input" value={form.username} onChange={update("username")} autoComplete="username" />
      </div>
      {mode === "signup" && (
        <div className="field">
          <label className="field-label" htmlFor="auth-email">{t("account.signin.email")}</label>
          <input id="auth-email" type="email" className="input" value={form.email} onChange={update("email")} autoComplete="email" />
          <span className="field-hint">{t("account.signin.emailHint")}</span>
        </div>
      )}
      <div className="field">
        <label className="field-label" htmlFor="auth-password">{t("account.signin.password")}</label>
        <input
          id="auth-password"
          type="password"
          className="input"
          value={form.password}
          onChange={update("password")}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
        />
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className="row">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {mode === "signin" ? <LogIn size={18} aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
          {mode === "signin" ? t("account.signin.submit") : t("account.signin.signupSubmit")}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
          }}
        >
          {mode === "signin" ? t("account.signin.toSignup") : t("account.signin.toSignin")}
        </button>
      </div>
    </form>
  );
}
