import { FormEvent, useState } from "react";
import { Lock, LogIn, Mail } from "lucide-react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setMessage("Supabase is not configured.");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      setMessage(error.message);
    }

    setIsSubmitting(false);
  }

  return (
    <main className="login-shell">
      <section className="login-brand" aria-labelledby="login-title">
        <p className="eyebrow">Order Sync</p>
        <h1 id="login-title">Salesforce order operations</h1>
        <div className="login-status">
          <span>Supabase</span>
          <strong>{isSupabaseConfigured ? "Ready" : "Missing env values"}</strong>
        </div>
      </section>

      <section className="login-panel" aria-label="Sign in">
        <div>
          <p className="eyebrow">Secure access</p>
          <h2>Sign in</h2>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <label>
            <span>Email</span>
            <span className="input-shell">
              <Mail size={18} />
              <input
                autoComplete="email"
                disabled={!isSupabaseConfigured || isSubmitting}
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </span>
          </label>

          <label>
            <span>Password</span>
            <span className="input-shell">
              <Lock size={18} />
              <input
                autoComplete="current-password"
                disabled={!isSupabaseConfigured || isSubmitting}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </span>
          </label>

          {message ? <p className="form-message">{message}</p> : null}

          <button disabled={!isSupabaseConfigured || isSubmitting} type="submit">
            <LogIn size={18} />
            {isSubmitting ? "Signing in" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
