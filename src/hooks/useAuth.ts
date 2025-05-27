import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthContext";
import { useAuthStore } from "@/stores/auth";

const DEBUG = false;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  const { accessToken, refreshToken, setAccessToken, setRefreshToken } = useAuthStore();
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const decodeToken = (token: string | null) => {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return payload;
    } catch (error) {
      if (DEBUG) {
        console.error("Error decoding token:", error);
      }
      return null;
    }
  };

  useEffect(() => {
    if (DEBUG) {
      console.log("Checking local access_token...");
    }
    if (accessToken) {
      if (DEBUG) {
        console.log("Token found:", accessToken);
      }
      const decodedUser = decodeToken(accessToken);
      setUser(decodedUser);
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, []);

  if (DEBUG) {
    console.log("useAuth -> accessToken:", accessToken);
    console.log("useAuth -> refreshToken:", refreshToken);
    console.log("useAuth -> isLoading:", isLoading);
    console.log("useAuth -> user:", user);
  }

  return {
    accessToken,
    refreshToken,
    isAuthenticated: !!accessToken && !!user,
    user,
    isLoading,
    login: (tokens: {
      accessToken: string;
      refreshToken: string;
    }) => {
      setAccessToken(tokens.accessToken);
      setRefreshToken(tokens.refreshToken);
      setUser(decodeToken(tokens.accessToken));
    },
    logout: () => {
      setAccessToken('');
      setRefreshToken('');
      setUser(null);
    },
  };
};
