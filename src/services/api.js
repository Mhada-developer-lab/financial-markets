const apiBaseUrl = import.meta.env.VITE_API_URL || "";

function getStoredToken() {
  return localStorage.getItem("fmwg_session") || sessionStorage.getItem("fmwg_session");
}

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let body = options.body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${apiBaseUrl}/api${path}`, {
      ...options,
      headers,
      body,
    });
  } catch {
    throw new Error("Unable to reach the FM Wealth Gain API. Check that the backend server is running.");
  }

  const responseText = await response.text();
  let result = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("The API returned an invalid response.");
    }
  }
  if (!response.ok) {
    throw new ApiError(result?.error || result?.message || `Request failed (${response.status}).`, response.status, result?.code);
  }
  return result;
}

export function getApiToken() {
  return getStoredToken();
}
