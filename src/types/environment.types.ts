export type Environment = "dev" | "staging" | "prod";

export interface EnvironmentContextType {
  currentEnvironment: Environment;
  setEnvironment: (env: Environment) => void;
}
