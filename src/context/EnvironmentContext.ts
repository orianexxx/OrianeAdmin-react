import { createContext } from "react";
import { EnvironmentContextType } from "@/types/environment.types";

export const EnvironmentContext = createContext<
  EnvironmentContextType | undefined
>(undefined);
