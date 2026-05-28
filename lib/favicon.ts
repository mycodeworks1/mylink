export function getHostname(url: string): string {
  try {
    const parsed = new URL(url);

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }

    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function getFaviconUrl(hostname: string, size = 64): string {
  if (!hostname) {
    return "";
  }

  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=${size}`;
}
