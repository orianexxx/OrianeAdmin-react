import React, { useState, useEffect } from "react";
import { EnvironmentContext } from "./EnvironmentContext";
import { Environment } from "@/types/environment.types";

export const EnvironmentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentEnvironment, setCurrentEnvironment] = useState<Environment>(
    () => {
      return (
        (localStorage.getItem("currentEnvironment") as Environment) || "dev"
      );
    }
  );

  useEffect(() => {
    const storedEnv = localStorage.getItem("currentEnvironment") as Environment;
    if (storedEnv) setCurrentEnvironment(storedEnv);
  }, []);

  const updateEnvironment = (env: Environment) => {
    localStorage.setItem("currentEnvironment", env);
    setCurrentEnvironment(env);
  };

  return (
    <EnvironmentContext.Provider
      value={{ currentEnvironment, setEnvironment: updateEnvironment }}
    >
      {children}
    </EnvironmentContext.Provider>
  );
};
