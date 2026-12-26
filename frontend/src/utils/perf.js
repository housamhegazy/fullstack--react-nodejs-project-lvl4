// Small performance helpers: localStorage list cache + Cloudinary transforms.
// All cache access is wrapped in try/catch so private mode / quota / corrupt
// data can never break rendering — callers just fall back to the network.

export function readListCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed ?? null;
  } catch {
    return null;
  }
}

export function writeListCache(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private-mode errors; the fresh data is already rendered.
  }
}

// Insert f_auto,q_auto,w_700 into a Cloudinary delivery URL.
// Non-Cloudinary URLs (local uploads, data: previews, avatars elsewhere)
// are returned unchanged, as are URLs that already carry f_auto.
export function cloudinaryUrl(url, width = 700) {
  if (!url || typeof url !== "string") return url;
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("f_auto")) return url;
  return url.replace("/upload/", `/upload/f_auto,q_auto,w_${width}/`);
}
