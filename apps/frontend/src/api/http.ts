export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  
  const token = localStorage.getItem("nexus_token");
  
  const headers = new Headers({
    "Content-Type": "application/json",
    ...(options?.headers || {}),
  });

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Tratar erro 401 fazendo logout
    localStorage.removeItem("nexus_token");
    localStorage.removeItem("nexus_user");
    // Redirecionar para login
    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
    throw new Error("Sessão expirada. Faça login novamente.");
  }

  if (!response.ok) {
    const errorBody = await response.text();
    let parsedError;
    try {
      parsedError = JSON.parse(errorBody);
    } catch {
      parsedError = { error: errorBody };
    }
    throw new Error(parsedError.error || `Erro de API ${response.status}: ${errorBody}`);
  }

  // Se o conteúdo estiver vazio (ex: status 204 ou resposta vazia)
  if (response.status === 204) {
    return {} as T;
  }

  const contentType = response.headers.get("content-type");
  if (contentType && contentType.includes("application/json")) {
    return response.json();
  }

  return {} as T;
}

export const http = {
  get: <T>(path: string, options?: RequestInit) => 
    fetchApi<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: any, options?: RequestInit) => 
    fetchApi<T>(path, { 
      ...options, 
      method: "POST", 
      body: body !== undefined ? JSON.stringify(body) : undefined 
    }),
  put: <T>(path: string, body?: any, options?: RequestInit) => 
    fetchApi<T>(path, { 
      ...options, 
      method: "PUT", 
      body: body !== undefined ? JSON.stringify(body) : undefined 
    }),
  delete: <T>(path: string, options?: RequestInit) => 
    fetchApi<T>(path, { ...options, method: "DELETE" }),
};
