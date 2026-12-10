export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem('opentrace:' + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem('opentrace:' + key, JSON.stringify(value))
  } catch {
    // Storage unavailable or full; app continues without persistence.
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem('opentrace:' + key)
  } catch {
    // Ignore.
  }
}

export function storageKey(key: string): string {
  return 'opentrace:' + key
}
