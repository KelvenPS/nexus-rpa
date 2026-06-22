import { http } from "./http";

export interface Credential {
  id: string;
  name: string;
  type: string;
  environment: string;
  identifier?: string;
  hasValue: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCredentialData {
  name: string;
  type: string;
  environment: string;
  identifier?: string;
  encryptedValue: string;
}

export const credentialsApi = {
  list: () => http.get<Credential[]>("/credentials"),
  create: (data: CreateCredentialData) => http.post<Credential>("/credentials", data),
  update: (id: string, data: Partial<CreateCredentialData>) =>
    http.put<Credential>(`/credentials/${id}`, data),
  delete: (id: string) => http.delete<{ success: boolean }>(`/credentials/${id}`),
};
