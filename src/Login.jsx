
import { useState } from "react";
import API_URL from "../src/config/api";
function Login({ onLoginSuccess, onBack }) {
  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanEmail = email.trim();

    if (isRegister) {
      if (password.length < 6) {
        setError("Password must contain at least 6 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      if (isRegister) {
        const response = await fetch(
          `${API_URL}/api/users/register`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: name.trim(),
              email: cleanEmail,
              phone: phone.trim(),
              password,
            }),
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 409
              ? "An account with this email may already exist."
              : `Registration failed (${response.status}).`
          );
        }

        setIsRegister(false);
        setPassword("");
        setConfirmPassword("");
        setShowPassword(false);
        setShowConfirmPassword(false);
        setSuccess("Account created successfully! Please sign in.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/users/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: cleanEmail,
            password,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Email or password is incorrect.");
      }

      const token = await response.text();

      if (!token.trim()) {
        throw new Error("The server returned an empty login token.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("accountEmail", cleanEmail);
      onLoginSuccess();

    } catch (err) {
      console.error(err);

      setError(
        err.message ||
        "Could not connect to the server. Make sure Spring Boot is running."
      );
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsRegister((current) => !current);
    setError("");
    setSuccess("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  return (
    <main className="login-page">
      <section className="login-card">

        <div className="login-brand">
          <span className="brand-mark">M</span>
          <strong>Marketly</strong>
        </div>

        <div className="login-heading">
          <p className="eyebrow">
            {isRegister ? "JOIN MARKETLY" : "WELCOME BACK"}
          </p>

          <h1>
            {isRegister
              ? "Create your account."
              : "Sign in to continue."}
          </h1>

          <p className="login-copy">
            {isRegister
              ? "Create an account and make your shopping experience simpler."
              : "Sign in when you're ready to checkout. Your cart will stay saved."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">

          {isRegister && (
            <>
              <div className="auth-field">
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="phone">Phone number</label>
                <input
                  id="phone"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  required
                />
              </div>
            </>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="confirmPassword">Confirm password</label>

              <div className="password-wrapper">
                <input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword((current) => !current)
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="login-success" role="status">
              {success}
            </div>
          )}

          <button
            className="login-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Sign in"}
          </button>

        </form>

        <div className="auth-switch">
          <span>
            {isRegister
              ? "Already have an account?"
              : "New to Marketly?"}
          </span>

          <button
            type="button"
            className="auth-link"
            onClick={switchMode}
            disabled={loading}
          >
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </div>

        <div className="auth-divider">
          <span>OR</span>
        </div>

        <button
          type="button"
          className="clear-button guest-button"
          onClick={onBack}
          disabled={loading}
        >
          ← Continue shopping as guest
        </button>

        <p className="auth-footer">
          A simpler way to shop.
        </p>

      </section>
    </main>
  );
}

export default Login;
