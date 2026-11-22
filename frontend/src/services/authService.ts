const API_URL = "http://localhost:8080/api/auth"

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  birthDate: string
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string
  userResponse: {
    firstName: string
    lastName: string
    email: string
    birthDate: string
  }
}

export async function registerUser(
  data: RegisterRequest
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => null)
    const messages = error?.messages
    const validationMessage =
      messages && typeof messages === "object"
        ? Object.values(messages).find(
            (message): message is string => typeof message === "string"
          )
        : undefined

    throw new Error(
      error?.message ??
      error?.detail ??
      validationMessage ??
      (response.status === 409
        ? "An account with this email already exists."
        : "Registration failed. Please try again.")
    )
  }

  return response.json() as Promise<AuthResponse>
}

export async function loginUser(
  data: LoginRequest
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const responseText = await response.text();

  if (!response.ok) {
    let message = "Login failed. Please check your credentials.";

    try {
      const error = JSON.parse(responseText);
      message = error.message ?? error.detail ?? message;
    } catch {
      if (responseText) message = responseText;
    }

    throw new Error(message);
  }

  return JSON.parse(responseText) as AuthResponse;
}
