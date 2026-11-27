const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "")

export class AuthApiError extends Error {
  constructor(message, status = 0) {
    super(message)
    this.name = "AuthApiError"
    this.status = status
  }
}

const request = async (endpoint, method, body) => {
  let response
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined
    })
  } catch {
    throw new AuthApiError("Cannot reach the auth server. Start the backend on port 7000 and try again.")
  }

  if (!response.headers.get("content-type")?.includes("application/json")) {
    if (response.status === 502) {
      throw new AuthApiError("The auth server is unavailable. Start the backend on port 7000 and try again.", 502)
    }
    throw new AuthApiError("The auth server returned an unexpected response", response.status)
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new AuthApiError("The server returned an invalid response", response.status)
  }

  if (!response.ok || data.success !== true) {
    throw new AuthApiError(data.message || "Unable to complete your request", response.status)
  }

  return data
}

export const authRequest = (endpoint, credentials) => request(endpoint, "POST", credentials)
export const authGet = (endpoint) => request(endpoint, "GET")
