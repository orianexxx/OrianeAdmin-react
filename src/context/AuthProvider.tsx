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

  return (
    <AuthContext.Provider value={{ token, setToken: updateToken, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
