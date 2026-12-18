const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001/api";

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
    throw new ApiError("Can’t reach the server. Check that the API is running.", 0);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(data.message ?? "Something went wrong.", response.status);
  }

  return response.status === 204 ? (undefined as T) : response.json();
}