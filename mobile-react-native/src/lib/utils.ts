type QueryValue = boolean | number | string | null | undefined;

export function buildQueryString<TParams extends object>(params?: TParams): string {
  if (!params) {
    return "";
  }

  const query = Object.entries(params as Record<string, QueryValue>)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join("&");

  return query ? `?${query}` : "";
}
