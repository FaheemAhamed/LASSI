import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { fetchApi } from "./api";

export type User = {
  _id: string;
  email: string;
  role: string;
  full_name: string;
};

type AuthContextType = {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  login: (token: string, user: User) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchApi("/auth/me")
        .then(({ data }) => {
          if (data && !data.error) {
            setUser(data);
            setIsAdmin(data.role === "admin");
          } else {
            localStorage.removeItem("token");
          }
        })
        .catch(() => {
          localStorage.removeItem("token");
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token: string, u: User) => {
    localStorage.setItem("token", token);
    setUser(u);
    setIsAdmin(u.role === "admin");
  };

  const signOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("lassi_cart");
    setUser(null);
    setIsAdmin(false);
    window.location.href = "/";
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, loading, login, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be within AuthProvider");
  return ctx;
}
