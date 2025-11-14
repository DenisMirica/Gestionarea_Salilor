import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();


export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/Auth/user/me`, {
        credentials: "include", // trimite cookie‑ul JWT
      });
      if (!res.ok) throw new Error();

      const data = await res.json();
      setUser(data);
    } catch (_) {
      console.warn("[Auth] failed:", e);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
    // eslint‑disable‑next‑line react-hooks/exhaustive-deps
  }, []);

  const login = async (email, parola) => {
    // Backend aşteaptă câmpurile PascalCase: Email & Parola
    const res = await fetch(`${import.meta.env.VITE_API_URL}/Auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        Email:  email.trim(),
        Parola: parola,
      }),
    });

    if (!res.ok) throw new Error("Login failed");

    await fetchMe();
  };

  const logout = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_URL}/Auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (_) {
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
