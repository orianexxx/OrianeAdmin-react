import { useContext } from "react";
import { EnvironmentContext } from "@/context/EnvironmentContext";
import { EnvironmentContextType } from "@/types/environment.types";

export const useEnvironment = (): EnvironmentContextType => {
  const context = useContext(EnvironmentContext);
  if (!context) {
    throw new Error(
      "useEnvironment must be used within an EnvironmentProvider"
    );
  }
  return context;
};
