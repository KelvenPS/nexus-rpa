import { http } from "./http";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "OPERATOR" | "VIEWER";
  createdAt: string;
}

export const usersApi = {
  getUsers: async (): Promise<User[]> => {
    return http.get<User[]>("/users");
  },
  getUserById: async (id: string): Promise<User> => {
    return http.get<User>(`/users/${id}`);
  },
  createUser: async (data: any): Promise<User> => {
    return http.post<User>("/users", data);
  },
  updateUser: async (id: string, data: any): Promise<User> => {
    return http.put<User>(`/users/${id}`, data);
  },
  deleteUser: async (id: string): Promise<{ success: boolean }> => {
    return http.delete<{ success: boolean }>(`/users/${id}`);
  },
};
