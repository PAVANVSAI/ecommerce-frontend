import { useState } from "react";
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const API_URL = `${BASE_URL}/api`;
function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        setError("Email or password is incorrect.");
        return;
      }

      const token = await response.text();
      localStorage.setItem("token", token);
      onLoginSuccess();
    } catch (loginError) {
      console.error(loginError);
      setError("Could not connect to the server. Make sure Spring Boot is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <div className="login-brand"><span className="brand-mark">M</span><strong>Marketly</strong></div>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Sign in to continue.</h1>
        <p className="login-copy">Your products and cart are just one login away.</p>

        <form onSubmit={handleLogin}>
          <label>Email</label>
          <input type="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />

          <label>Password</label>
          <input type="password" placeholder="Your password" value={password} onChange={(event) => setPassword(event.target.value)} required />

          {error && <div className="login-error">{error}</div>}
          <button className="login-button" type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in"}</button>
        </form>
      </div>
    </main>
  );
}

export default Login;
