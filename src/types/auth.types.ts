export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
  };
};

export interface AuthContextType {
  token: string | null;
  refreshToken: string | null;
  setToken: (token: string | null) => void;
  setRefreshToken: (refreshToken: string | null) => void;
  isLoading: boolean;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
  updatedAt: string;
}
