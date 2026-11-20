
const API_URL = "http://localhost:8080/api";

async function handleResponseError(response: Response): Promise<never> {
  const data = await response.json().catch(() => null);

  const message =
    data?.error ??
    data?.message ??
    response.statusText ??
    "Unknown API error";

  throw new Error(message);
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);

  if (!response.ok) {
    await handleResponseError(response);
  }

  return response.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    await handleResponseError(response);
  }

  return response.json() as Promise<T>;
}
