const apiOrigin = (import.meta.env.VITE_API_ORIGIN || "http://localhost:5000").replace(/\/+$/, "");

export const BASE_URL = `${apiOrigin}/api`;

export function resolveApiFileUrl(fileUrl) {
  return fileUrl?.startsWith("/uploads/") ? `${apiOrigin}${fileUrl}` : fileUrl;
}
