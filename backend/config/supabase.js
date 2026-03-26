const DEFAULT_SUPABASE_URL = "https://otoqhncafmuzgrasztno.supabase.co";

function getSupabaseUrl() {
  return String(process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, "");
}

function getSupabaseApiKey() {
  // Prefer service role for server-side CRUD. Keep SUPABASE_API_KEY for backward compatibility.
  return String(
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_API_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      "",
  ).trim();
}

function buildSupabaseRestUrl(path = "", baseUrl = getSupabaseUrl()) {
  const safePath = String(path || "").replace(/^\/+/, "");
  return `${baseUrl}/rest/v1/${safePath}`;
}

export class SupabaseRequestError extends Error {
  constructor(message, status = 500, payload = null) {
    super(message);
    this.name = "SupabaseRequestError";
    this.status = status;
    this.payload = payload;
  }
}

export function ensureSupabaseConfigured() {
  const apiKey = getSupabaseApiKey();

  if (!apiKey) {
    return {
      ok: false,
      message:
        "Supabase key is missing. Set SUPABASE_SERVICE_ROLE_KEY (preferred) or SUPABASE_API_KEY / SUPABASE_ANON_KEY in backend/.env, then restart the backend server.",
    };
  }

  return { ok: true, message: "", apiKey };
}

export async function supabaseRestRequest(path, options = {}) {
  const configCheck = ensureSupabaseConfigured();
  if (!configCheck.ok) {
    throw new SupabaseRequestError(configCheck.message, 500);
  }

  const supabaseUrl = getSupabaseUrl();
  const supabaseApiKey = configCheck.apiKey || getSupabaseApiKey();

  const {
    method = "GET",
    body,
    headers = {},
  } = options;

  const requestHeaders = {
    apikey: supabaseApiKey,
    Authorization: `Bearer ${supabaseApiKey}`,
    ...headers,
  };

  if (body !== undefined && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  const response = await fetch(buildSupabaseRestUrl(path, supabaseUrl), {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const contentType = String(response.headers.get("content-type") || "").toLowerCase();
  const hasJson = contentType.includes("application/json");
  const payload = response.status === 204
    ? null
    : hasJson
      ? await response.json().catch(() => null)
      : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && (payload.message || payload.error || payload.hint)) ||
      `Supabase request failed with status ${response.status}.`;
    throw new SupabaseRequestError(String(message), response.status, payload);
  }

  return {
    status: response.status,
    data: payload,
  };
}
