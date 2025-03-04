export type Environment = "dev" | "prod";

export interface EnvironmentContextType {
  currentEnvironment: Environment;
  setEnvironment: (env: Environment) => void;
}
