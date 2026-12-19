// Same address as the site; next.config.ts forwards /api to the backend
const BASE_URL = "/api";

// A 401 on these paths is a normal answer, not an expired session
const AUTH_PATHS = ["/auth/login", "/auth/me", "/auth/logout"];

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Options = Omit<RequestInit, "body"> & { body?: unknown };

export async function api<T>(path: string, { body, headers, ...options }: Options = {}): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      credentials: "include", // send and receive the login cookie
      headers: { "Content-Type": "application/json", ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can’t reach the server. Check your connection.", 0);
  }

  // The session ended while the person was using the app. Tell the app to log
  // them out, then stop this request quietly: the login page takes over.
  if (response.status === 401 && !AUTH_PATHS.includes(path)) {
    window.dispatchEvent(new Event("session-expired"));
    return new Promise<T>(() => {}); // never finishes, so no error overlay
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    const fallback =
      response.status >= 500
        ? "Can’t reach the server. Please try again shortly."
        : "Something went wrong.";
    throw new ApiError(data.message ?? fallback, response.status);
  }

  return response.status === 204 ? (undefined as T) : response.json();
}