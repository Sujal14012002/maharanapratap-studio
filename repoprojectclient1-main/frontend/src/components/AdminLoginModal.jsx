import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLoginModal() {
  const { loginOpen, closeLogin, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const userRef = useRef(null);

  useEffect(() => {
    if (!loginOpen) return;
    setUsername("");
    setPassword("");
    setError("");
    setTimeout(() => userRef.current?.focus(), 50);
    const onKey = (e) => e.key === "Escape" && closeLogin();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [loginOpen, closeLogin]);

  if (!loginOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError("Enter username and password.");
      return;
    }
    try {
      setBusy(true);
      setError("");
      await login(username.trim(), password);
      closeLogin();
      navigate("/admin");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request ? "Cannot reach the server." : "Login failed.")
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 px-4"
      onClick={closeLogin}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-sm p-7 flex flex-col gap-4"
      >
        <div>
          <h2 className="font-display text-2xl text-ivory">Admin Login</h2>
          <p className="text-xs text-ivory/40 mt-1">Authorised access only</p>
        </div>

        <input
          ref={userRef}
          className="input-field"
          placeholder="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          type="password"
          className="input-field"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-maroon-light text-sm">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="btn-primary disabled:opacity-60">
            {busy ? "Signing in..." : "Login"}
          </button>
          <button type="button" onClick={closeLogin} className="btn-outline">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
