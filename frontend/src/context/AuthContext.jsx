import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCurrentUser() {
      if (!api.getToken()) {
        setLoading(false);
        return;
      }
      try {
        const { user } = await api.get("/auth/me");
        setUser(user);
      } catch {
        api.clearToken();
      } finally {
        setLoading(false);
      }
    }
    loadCurrentUser();
  }, []);

  async function login(email, password) {
    const { token, user } = await api.post("/auth/login", { email, password });
    api.setToken(token);
    setUser(user);
    return user;
  }

  async function register(name, email, password) {
    const { token, user } = await api.post("/auth/register", { name, email, password });
    api.setToken(token);
    setUser(user);
    return user;
  }

  async function loginWithGoogle(idToken) {
    const { token, user } = await api.post("/auth/google", { idToken });
    api.setToken(token);
    setUser(user);
    return user;
  }

  async function updateProfile(fields) {
    const { user } = await api.put("/auth/me", fields);
    setUser(user);
    return user;
  }

  async function changePassword(currentPassword, newPassword) {
    const { user } = await api.put("/auth/me/password", { currentPassword, newPassword });
    setUser(user);
    return user;
  }

  async function uploadAvatar(file) {
    const formData = new FormData();
    formData.append("avatar", file);
    const { user } = await api.post("/auth/me/avatar", formData, { isFormData: true });
    setUser(user);
    return user;
  }

  function logout() {
    api.clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        loginWithGoogle,
        updateProfile,
        changePassword,
        uploadAvatar,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
