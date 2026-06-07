import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";

const STORAGE_KEY = "upm-auth";
const QUICK_ACCESS_USERS = {
  student: {
    token: "dev-student",
    user: {
      id: "dev-student",
      username: "dev.student",
      email: "dev.student@upm.local",
      firstName: "Dev",
      lastName: "Etudiant",
      role: "student",
      roleLabel: "Etudiant",
      isFirstLogin: false,
    },
  },
  student_alt: {
    token: "dev-student-2",
    user: {
      id: "dev-student-2",
      username: "sara.test",
      email: "sara.test@upm.local",
      firstName: "Sara",
      lastName: "Test",
      role: "student",
      roleLabel: "Etudiant",
      isFirstLogin: false,
    },
  },
  teacher: {
    token: "dev-teacher",
    user: {
      id: "dev-teacher",
      username: "dev.teacher",
      email: "dev.teacher@upm.local",
      firstName: "Dev",
      lastName: "Enseignant",
      role: "teacher",
      roleLabel: "Enseignant",
      isFirstLogin: false,
    },
  },
  admin_scolarite: {
    token: "dev-admin",
    user: {
      id: "dev-admin",
      username: "dev.admin",
      email: "dev.admin@upm.local",
      firstName: "Dev",
      lastName: "Laureat",
      role: "admin_scolarite",
      roleLabel: "Laureat",
      isFirstLogin: false,
    },
  },
  super_admin: {
    token: "dev-superadmin",
    user: {
      id: "dev-superadmin",
      username: "dev.superadmin",
      email: "dev.superadmin@upm.local",
      firstName: "Dev",
      lastName: "Staff Administratif",
      role: "super_admin",
      roleLabel: "Staff administratif",
      isFirstLogin: false,
    },
  },
};

const AuthContext = createContext(null);

function readStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function shouldHydrateDevAuth(auth) {
  const token = String(auth?.token || "");
  const userId = String(auth?.user?.id || "");
  return token.startsWith("dev-") && userId.startsWith("dev-");
}

async function hydrateAuthUser(token, fallbackUser = {}) {
  const response = await api.get("/auth/me", token);
  const remoteUser = response?.data || {};

  return {
    ...fallbackUser,
    ...remoteUser,
    id: remoteUser.id || fallbackUser.id,
    objectId: remoteUser.id || fallbackUser.objectId || fallbackUser.id,
    username: fallbackUser.username || remoteUser.username,
    email: remoteUser.email || fallbackUser.email,
    firstName: remoteUser.firstName || fallbackUser.firstName,
    lastName: remoteUser.lastName || fallbackUser.lastName,
    role: remoteUser.role || fallbackUser.role,
    roleCode: remoteUser.roleCode || fallbackUser.roleCode || fallbackUser.role,
    roleLabel: remoteUser.roleLabel || fallbackUser.roleLabel,
  };
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => readStoredAuth());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [auth]);

  useEffect(() => {
    let cancelled = false;

    async function syncDevAuthIdentity() {
      if (!shouldHydrateDevAuth(auth)) return;
      try {
        const hydratedUser = await hydrateAuthUser(auth.token, auth.user);
        if (cancelled) return;
        setAuth((current) => {
          if (!current || current.token !== auth.token) return current;
          return {
            ...current,
            user: hydratedUser,
          };
        });
      } catch {
        // Keep the local quick-access session if backend hydration fails.
      }
    }

    syncDevAuthIdentity();

    return () => {
      cancelled = true;
    };
  }, [auth]);

  async function login(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/login", payload);
      if (response.data?.token) {
        setAuth(response.data);
      }
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function requestPasswordReset(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/forgot-password", payload);
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/reset-password", payload);
      if (response.data?.token) {
        setAuth(response.data);
      }
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function verifyEmailOtp(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/verify-email-otp", payload);
      if (response.data?.token) {
        setAuth(response.data);
      }
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function resendEmailOtp(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/resend-email-otp", payload);
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function quickAccess(role) {
    setLoading(true);
    try {
      const nextAuth = QUICK_ACCESS_USERS[role];
      if (!nextAuth) {
        throw new Error("Role de connexion rapide invalide.");
      }
      const hydratedUser = await hydrateAuthUser(nextAuth.token, nextAuth.user);
      const hydratedAuth = {
        ...nextAuth,
        user: hydratedUser,
      };
      setAuth(hydratedAuth);
      return hydratedAuth;
    } finally {
      setLoading(false);
    }
  }

  async function register(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/register", payload);
      setAuth(response.data);
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function changePassword(password) {
    setLoading(true);
    try {
      const response = await api.post("/auth/change-password", { password }, auth?.token);
      setAuth((current) =>
        current
          ? {
              ...current,
              user: {
                ...current.user,
                ...(response.data || {}),
                isFirstLogin: false,
              },
            }
          : current
      );
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  async function activateAccount(payload) {
    setLoading(true);
    try {
      const response = await api.post("/auth/activate-account", payload);
      setAuth(response.data);
      return response.data;
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    const confirmed = window.confirm("Confirmer la deconnexion ?");
    if (!confirmed) {
      return false;
    }
    try {
      sessionStorage.clear();
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setAuth(null);
    return true;
  }

  const value = useMemo(
    () => ({
      auth,
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      loading,
      login,
      requestPasswordReset,
      resetPassword,
      verifyEmailOtp,
      resendEmailOtp,
      quickAccess,
      register,
      changePassword,
      activateAccount,
      logout,
      isAuthenticated: Boolean(auth?.token),
    }),
    [auth, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
