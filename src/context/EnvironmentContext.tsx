import React, { createContext, useState, useEffect, useContext } from "react";

export type Environment = "dev" | "prod";

interface EnvironmentContextType {
  currentEnvironment: Environment;
  setEnvironment: (env: Environment) => void;
}

const EnvironmentContext = createContext<EnvironmentContextType | undefined>(
  undefined
);

export const EnvironmentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentEnvironment, setCurrentEnvironment] =
    useState<Environment>("dev");

  useEffect(() => {
    const storedEnv = localStorage.getItem("currentEnvironment") as Environment;
    if (storedEnv) {
      setCurrentEnvironment(storedEnv);
    }
  }, []);

  const handleSetEnvironment = (env: Environment) => {
    localStorage.setItem("currentEnvironment", env);
    setCurrentEnvironment(env);
  };

  return (
    <EnvironmentContext.Provider
      value={{
        currentEnvironment,
        setEnvironment: handleSetEnvironment,
      }}
    >
      {children}
    </EnvironmentContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useEnvironment = () => {
  const context = useContext(EnvironmentContext);
  if (context === undefined) {
    throw new Error(
      "useEnvironment must be used within an EnvironmentProvider"
    );
  }
  return context;
};
