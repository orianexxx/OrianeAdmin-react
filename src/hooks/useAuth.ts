import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthContext";

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  const { token, setToken } = context;
  const [user, setUser] = useState<{ email?: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Función para decodificar el token JWT
  const decodeToken = (token: string | null) => {
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1])); // Decodificar el JWT
      return payload;
    } catch (error) {
      console.error("Error decoding token:", error);
      return null;
    }
  };

  useEffect(() => {
    console.log("Checking localStorage for access_token...");
    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      console.log("Token found:", storedToken);
      setToken(storedToken);

      const decodedUser = decodeToken(storedToken);
      setUser(decodedUser); // Guardamos los datos del usuario extraídos del token
    } else {
      setUser(null);
    }
    setIsLoading(false);
  }, [setToken]);

  console.log("useAuth -> token:", token);
  console.log("useAuth -> isLoading:", isLoading);
  console.log("useAuth -> user:", user);

  return {
    token,
    isAuthenticated: !!token && !!user,
    user,
    isLoading,
    login: (newToken: string) => {
      localStorage.setItem("access_token", newToken);
      setToken(newToken);
      setUser(decodeToken(newToken));
    },
    logout: () => {
      localStorage.removeItem("access_token");
      setToken(null);
      setUser(null);
    },
  };
};
