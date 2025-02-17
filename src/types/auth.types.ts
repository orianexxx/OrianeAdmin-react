export type LoginResponse = {
  access_token: string;
  user: {
    id: string;
    email: string;
  };
};

export interface AuthContextType {
  token: string | null;
  setToken: (token: string | null) => void;
  isLoading: boolean;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  created_at: string;
  updated_at: string;
}
