import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loginAdmin, getMe } from "../api/auth";
import { TOKEN_KEY } from "../api/axios";

const AuthContext = createContext(null);

const readToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (e) {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(() => !!readToken());
  const [loginOpen, setLoginOpen] = useState(false);

  // On first load: if a token is saved, confirm with the server it is still valid
  useEffect(() => {
    if (!readToken()) return;
    getMe()
      .then(() => setIsAdmin(true))
      .catch(() => {
        try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
        setIsAdmin(false);
      })
      .finally(() => setChecking(false));
  }, []);

  // axios interceptor fires this when the token expires
  useEffect(() => {
    const onLogout = () => setIsAdmin(false);
    window.addEventListener("mps:logout", onLogout);
    return () => window.removeEventListener("mps:logout", onLogout);
  }, []);

  const login = useCallback(async (username, password) => {
    const res = await loginAdmin(username, password);
    localStorage.setItem(TOKEN_KEY, res.data.token);
    setIsAdmin(true);
  }, []);

  const logout = useCallback(() => {
    try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
    setIsAdmin(false);
  }, []);

  const openLogin = useCallback(() => setLoginOpen(true), []);
  const closeLogin = useCallback(() => setLoginOpen(false), []);

  return (
    <AuthContext.Provider
      value={{ isAdmin, checking, login, logout, loginOpen, openLogin, closeLogin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
