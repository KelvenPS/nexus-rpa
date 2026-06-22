import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import { authApi } from "../api/auth.api";

interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "OPERATOR" | "VIEWER";
}

interface AuthContextType {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("nexus_token"));
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const savedToken = localStorage.getItem("nexus_token");
      const savedUser = localStorage.getItem("nexus_user");

      if (savedToken) {
        try {
          if (savedUser) {
            setUser(JSON.parse(savedUser));
          } else {
            // Se tiver token mas não user, buscar no backend
            const fetchedUser = await authApi.getMe();
            setUser(fetchedUser);
            localStorage.setItem("nexus_user", JSON.stringify(fetchedUser));
          }
        } catch (e) {
          console.error("Falha ao recuperar sessão", e);
          // Token inválido ou expirado
          localStorage.removeItem("nexus_token");
          localStorage.removeItem("nexus_user");
          setToken(null);
          setUser(null);
        }
      }
      setIsLoading(false);
    }

    loadUser();
  }, [token]);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await authApi.login({ email, password });
      localStorage.setItem("nexus_token", response.token);
      localStorage.setItem("nexus_user", JSON.stringify(response.user));
      setToken(response.token);
      setUser(response.user);
    } catch (e) {
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    authApi.logout().catch(console.error); // Silencioso
    localStorage.removeItem("nexus_token");
    localStorage.removeItem("nexus_user");
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de um AuthProvider");
  }
  return context;
}
