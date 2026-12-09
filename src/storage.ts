export const APP_KEY = "racha-conta:v1";

type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

export function load<T>(key: string, fallback: T, storage?: KeyValueStore): T {
  try {
    const raw = (storage ?? localStorage).getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function save(
  key: string,
  value: unknown,
  storage?: KeyValueStore,
): boolean {
  try {
    // JSON.stringify gives undefined (not a string) for undefined and functions.
    const json: unknown = JSON.stringify(value);
    if (typeof json !== "string") return false;
    (storage ?? localStorage).setItem(key, json);
    return true;
  } catch {
    return false;
  }
}
