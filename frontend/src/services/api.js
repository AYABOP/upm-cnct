const DEFAULT_API_BASE_URL =
  typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:1337/api/v1`
    : "http://localhost:1337/api/v1";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL;

function getStoredAuthToken() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const auth = JSON.parse(window.localStorage.getItem("upm-auth") || "{}");
    return auth?.token || null;
  } catch {
    return null;
  }
}

function resolveToken(token) {
  return token || getStoredAuthToken();
}

function serializeBody(body) {
  if (body instanceof FormData) {
    return body;
  }

  return JSON.stringify(body);
}

async function request(path, options = {}) {
  const headers = {
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
    ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    ...(options.headers || {}),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: "no-store",
    headers,
    ...options,
  });

  if (response.status === 304) {
    return { data: null, notModified: true };
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Request failed");
    error.response = data;
    throw error;
  }

  return data;
}

export const api = {
  get(path, token) {
    return request(path, { method: "GET", token: resolveToken(token) });
  },
  post(path, body, token) {
    return request(path, {
      method: "POST",
      token: resolveToken(token),
      body: serializeBody(body),
    });
  },
  put(path, body, token) {
    return request(path, {
      method: "PUT",
      token: resolveToken(token),
      body: serializeBody(body),
    });
  },
  patch(path, body, token) {
    return request(path, {
      method: "PUT",
      token: resolveToken(token),
      body: serializeBody(body),
    });
  },
  delete(path, token) {
    return request(path, {
      method: "DELETE",
      token: resolveToken(token),
    });
  },
};
