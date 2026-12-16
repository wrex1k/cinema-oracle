const BASE_URL = "http://localhost:8080/api";

async function handleResponseError(response: Response): Promise<never> {
  const data = await response.json().catch(() => null);

  const message =
    data?.error ??
    data?.message ??
    response.statusText ??
    "Unknown API error";

  throw new Error(message);
}

function resolveUrl(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (cleanPath.startsWith("/api/")) {
    return `http://localhost:8080${cleanPath}`;
  }
  return `${BASE_URL}${cleanPath}`;
}

export async function apiGet<T>(path: string): Promise<T> {
  const isPublicAnalytics = /\/analytics\//.test(resolveUrl(path));
  const token = isPublicAnalytics
    ? null
    : localStorage.getItem("token");

  const response = await fetch(resolveUrl(path), {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    await handleResponseError(response);
  }

  return response.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const token = localStorage.getItem("token");

  const response = await fetch(resolveUrl(path), {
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

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const token = localStorage.getItem("token");

  const response = await fetch(resolveUrl(path), {
    method: "PATCH",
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
