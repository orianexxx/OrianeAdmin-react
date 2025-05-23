import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthContext";

const DEBUG = false;

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  const { token, setToken } = context;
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
      console.log("Checking localStorage for access_token...");
    }
    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      if (DEBUG) {
        console.log("Token found:", storedToken);
      }
      setToken(storedToken);

      const decodedUser = decodeToken(storedToken);
      setUser(decodedUser);
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, [setToken]);

  if (DEBUG) {
    console.log("useAuth -> token:", token);
    console.log("useAuth -> isLoading:", isLoading);
    console.log("useAuth -> user:", user);
  }

  return {
    token,
    isAuthenticated: !!token && !!user,
    user,
    isLoading,
    login: (tokens: {
      accessToken: string;
      idToken: string;
      refreshToken: string;
    }) => {
      // Store all tokens in localStorage
      localStorage.setItem("access_token", tokens.accessToken);
      localStorage.setItem("id_token", tokens.idToken);
      localStorage.setItem("refresh_token", tokens.refreshToken);

      // Set the access token as the main token for authentication
      setToken(tokens.accessToken);
      setUser(decodeToken(tokens.accessToken));
    },
    logout: () => {
      localStorage.removeItem("access_token");
      localStorage.removeItem("id_token");
      localStorage.removeItem("refresh_token");
      setToken(null);
      setUser(null);
    },
  };
};
