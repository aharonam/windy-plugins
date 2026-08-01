export interface Favorite {
  id: string;
  /** User-given name, 1–40 characters (AC-F006-01). */
  name: string;
  lat: number;
  lon: number;
}

/** Minimal subset of the DOM Storage API so tests can inject a fake. */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const FAVORITES_LIMIT = 50;
export const NAME_MAX_LENGTH = 40;
export const STORAGE_KEY = 'epiclight:favorites';

export type AddResult =
  | { ok: true }
  | { ok: false; reason: 'limit-reached' | 'invalid-name' };

export class FavoritesStore {
  private storage: StorageLike;

  constructor(storage?: StorageLike) {
    this.storage = storage ?? globalThis.localStorage;
  }

  list(): Favorite[] {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Favorite[]) : [];
    } catch {
      return [];
    }
  }

  add(fav: Favorite): AddResult {
    if (fav.name.length < 1 || fav.name.length > NAME_MAX_LENGTH) {
      return { ok: false, reason: 'invalid-name' };
    }
    const list = this.list();
    if (list.length >= FAVORITES_LIMIT) {
      return { ok: false, reason: 'limit-reached' };
    }
    list.push(fav);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(list));
    return { ok: true };
  }

  remove(id: string): void {
    const list = this.list().filter(f => f.id !== id);
    this.storage.setItem(STORAGE_KEY, JSON.stringify(list));
  }
}
