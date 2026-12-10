const PREFIX = "asif-demo:";

export function readDemoStorage<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeDemoStorage<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota / private mode — drop heavy payloads and retry once without images
    try {
      const slim = JSON.parse(JSON.stringify(value)) as Record<string, unknown>;
      const present = slim.present as Record<string, unknown> | undefined;
      if (present && "imageDataUrl" in present) present.imageDataUrl = "";
      const past = slim.past as Record<string, unknown>[] | undefined;
      if (Array.isArray(past)) {
        past.forEach((p) => {
          if (p && "imageDataUrl" in p) p.imageDataUrl = "";
        });
      }
      localStorage.setItem(PREFIX + key, JSON.stringify(slim));
    } catch {
      // ignore
    }
  }
}

export function clearDemoStorage(key: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // ignore
  }
}
