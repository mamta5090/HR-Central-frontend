/**
 * Resolve a file URL.
 * If the URL is a relative path (starts with /), prefix it with the backend base URL.
 * If it's already an absolute URL (e.g. S3), return as-is.
 */
export function resolveFileUrl(url: string): string {
  if (!url) return "";

  // Already absolute URL (S3, etc.)
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  // Relative path — prefix with backend base URL (without /api)
  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") ||
    "http://localhost:5000";

  return `${baseUrl}${url.startsWith("/") ? url : `/${url}`}`;
}
