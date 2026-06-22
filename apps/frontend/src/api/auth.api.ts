import { http } from "./http";

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "OPERATOR" | "VIEWER";
  };
}

export const authApi = {
  login: async (credentials: any): Promise<LoginResponse> => {
    return http.post<LoginResponse>("/auth/login", credentials);
  },
  getMe: async (): Promise<LoginResponse["user"]> => {
    return http.get<LoginResponse["user"]>("/auth/me");
  },
  logout: async (): Promise<{ success: boolean }> => {
    return http.post<{ success: boolean }>("/auth/logout");
  },
};
