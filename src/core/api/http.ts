export type Params = object;

export interface RequestConfig {
  url?: string;
  method?: string;
  baseURL?: string;
  params?: Params;
  data?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface HttpResponse<T = unknown> {
  data: T;
  status: number;
  statusText: string;
  headers: Headers;
  config: RequestConfig;
}

export class HttpError<T = unknown> extends Error {
  readonly isHttpError = true;
  code?: string;
  config?: RequestConfig;
  response?: HttpResponse<T>;
  status?: number;

  constructor(message: string, code?: string, config?: RequestConfig, response?: HttpResponse<T>) {
    super(message);
    this.name = "HttpError";
    this.code = code;
    this.config = config;
    this.response = response;
    this.status = response?.status;
  }
}

export class CanceledError extends HttpError {
  readonly isCanceled = true;

  constructor(message = "canceled", config?: RequestConfig) {
    super(message, "ERR_CANCELED", config);
    this.name = "CanceledError";
  }
}

export function isHttpError<T = unknown>(value: unknown): value is HttpError<T> {
  return typeof value === "object" && value !== null && (value as HttpError).isHttpError === true;
}

export function isCancel(value: unknown): value is CanceledError {
  return typeof value === "object" && value !== null && (value as CanceledError).isCanceled === true;
}

function encode(value: string): string {
  return encodeURIComponent(value)
    .replace(/%3A/gi, ":")
    .replace(/%24/g, "$")
    .replace(/%2C/gi, ",")
    .replace(/%20/g, "+")
    .replace(/%5B/gi, "[")
    .replace(/%5D/gi, "]");
}

function serializeValue(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" && value !== null) return JSON.stringify(value);
  return String(value);
}

export function serializeParams(params: Params | undefined): string {
  if (!params) return "";
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params) as [string, unknown][]) {
    if (value === null || value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === null || item === undefined) continue;
        parts.push(`${encode(`${key}[]`)}=${encode(serializeValue(item))}`);
      }
      continue;
    }
    parts.push(`${encode(key)}=${encode(serializeValue(value))}`);
  }
  return parts.join("&");
}

export function buildUrl(config: RequestConfig): string {
  const url = config.url ?? "";
  const absolute = /^([a-z][a-z\d+\-.]*:)?\/\//i.test(url);
  const base = !absolute && config.baseURL ? `${config.baseURL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}` : url;
  const query = serializeParams(config.params);
  if (!query) return base;
  const [path] = base.split("#");
  return `${path}${path.includes("?") ? "&" : "?"}${query}`;
}

function isJsonBody(data: unknown): boolean {
  if (typeof data !== "object" || data === null) return false;
  return !(
    data instanceof FormData ||
    data instanceof Blob ||
    data instanceof URLSearchParams ||
    data instanceof ArrayBuffer ||
    ArrayBuffer.isView(data)
  );
}

function parseBody(text: string): unknown {
  if (!text) return "";
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function send<T = unknown>(config: RequestConfig): Promise<HttpResponse<T>> {
  const method = (config.method ?? "get").toUpperCase();
  const headers: Record<string, string> = { Accept: "application/json, text/plain, */*", ...config.headers };
  let body: BodyInit | undefined;
  if (config.data !== undefined && method !== "GET" && method !== "HEAD") {
    if (isJsonBody(config.data)) {
      body = JSON.stringify(config.data);
      if (!Object.keys(headers).some((key) => key.toLowerCase() === "content-type")) {
        headers["Content-Type"] = "application/json";
      }
    } else {
      body = config.data as BodyInit;
    }
  }

  if (config.signal?.aborted) throw new CanceledError("canceled", config);

  let res: Response;
  try {
    res = await fetch(buildUrl(config), { method, headers, body, signal: config.signal });
  } catch (error) {
    if (config.signal?.aborted || (error as { name?: string } | null)?.name === "AbortError") {
      throw new CanceledError("canceled", config);
    }
    throw new HttpError("Network Error", "ERR_NETWORK", config);
  }

  let text: string;
  try {
    text = res.status === 204 || method === "HEAD" ? "" : await res.text();
  } catch (error) {
    if (config.signal?.aborted || (error as { name?: string } | null)?.name === "AbortError") {
      throw new CanceledError("canceled", config);
    }
    throw new HttpError("Network Error", "ERR_NETWORK", config);
  }

  const response: HttpResponse<T> = {
    data: parseBody(text) as T,
    status: res.status,
    statusText: res.statusText,
    headers: res.headers,
    config,
  };
  if (res.status >= 200 && res.status < 300) return response;
  throw new HttpError(
    `Request failed with status code ${res.status}`,
    res.status >= 500 ? "ERR_BAD_RESPONSE" : "ERR_BAD_REQUEST",
    config,
    response,
  );
}
