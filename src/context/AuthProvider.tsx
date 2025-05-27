import React, { useState, useEffect } from "react";
import { AuthContext } from "@/context/AuthContext";

const DEBUG = false;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (DEBUG) {
      console.log("Checking localStorage for access_token...");
    }
    const storedToken = localStorage.getItem("access_token");

    if (storedToken) {
      if (DEBUG) {
        console.log("Token found:", storedToken);
      }
      setTokenState(storedToken);
    } else {
      if (DEBUG) {
        console.log("No token found.");
      }
    }

    setIsLoading(false);
  }, []);

  const updateToken = (newToken: string | null) => {
    if (newToken) {
      localStorage.setItem("access_token", newToken);
    } else {
      localStorage.removeItem("access_token");
    }
    setTokenState(newToken);
  };
  const [refreshToken, setRefreshTokenState] = useState<string | null>(null);

  const updateRefreshToken = (newRefreshToken: string | null) => {
    if (newRefreshToken) {
      localStorage.setItem("refresh_token", newRefreshToken);
    } else {
      localStorage.removeItem("refresh_token");
    }
    setRefreshTokenState(newRefreshToken);
  };

  return (
    <AuthContext.Provider value={{ token, setToken: updateToken, refreshToken, setRefreshToken: updateRefreshToken, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
