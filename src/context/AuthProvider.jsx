import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";

import { AuthContext } from "@/context/AuthContext";
import { tokenStorage } from "@/helpers/tokenStorage";
import { fetchCurrentUser, loginStaff } from "@/services/auth";
import { setUnauthorizedHandler } from "@/services/client";

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(() =>
    Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken())
  );

  const logout = useCallback(() => {
    tokenStorage.clearTokens();
    setUser(null);
    queryClient.removeQueries({ queryKey: ["staff"] });
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    const hasTokens = Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
    if (!hasTokens) {
      return undefined;
    }

    let isActive = true;

    fetchCurrentUser()
      .then((profile) => {
        if (isActive) {
          setUser(profile);
        }
      })
      .catch(() => {
        if (isActive) {
          tokenStorage.clearTokens();
          setUser(null);
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const payload = await loginStaff(credentials);
    tokenStorage.setTokens({
      access: payload.access,
      refresh: payload.refresh,
    });
    setUser(payload.user);
    return payload.user;
  }, []);

  const refreshUser = useCallback(async () => {
    const profile = await fetchCurrentUser();
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
