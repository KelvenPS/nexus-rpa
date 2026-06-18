export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3333";

export async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API Error ${response.status}: ${errorBody}`);
  }

  // Se o conteúdo estiver vazio (ex: status 204)
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}
