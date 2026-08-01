import { describe, it, expect } from 'vitest';
import { FavoritesStore, FAVORITES_LIMIT, type StorageLike, type Favorite } from '../src/data/storage';

function fakeStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: k => map.get(k) ?? null,
    setItem: (k, v) => { map.set(k, v); },
  };
}

function fav(id: string, name = 'Spot'): Favorite {
  return { id, name, lat: 32.08, lon: 34.78 };
}

describe('FavoritesStore', () => {
  it('saves and lists a favorite (AC-F006-01)', () => {
    const store = new FavoritesStore(fakeStorage());
    expect(store.add(fav('a', 'Mitzpe Ramon'))).toEqual({ ok: true });
    const list = store.list();
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: 'a', name: 'Mitzpe Ramon', lat: 32.08 });
  });

  it('persists across store instances on the same storage (AC-F006-02)', () => {
    const storage = fakeStorage();
    new FavoritesStore(storage).add(fav('a'));
    expect(new FavoritesStore(storage).list()).toHaveLength(1);
  });

  it('blocks the 51st favorite (AC-F006-03)', () => {
    const store = new FavoritesStore(fakeStorage());
    for (let i = 0; i < FAVORITES_LIMIT; i++) store.add(fav(`f${i}`));
    expect(store.add(fav('overflow'))).toEqual({ ok: false, reason: 'limit-reached' });
    expect(store.list()).toHaveLength(FAVORITES_LIMIT);
  });

  it('rejects names over 40 chars and empty names', () => {
    const store = new FavoritesStore(fakeStorage());
    expect(store.add(fav('a', 'x'.repeat(41)))).toEqual({ ok: false, reason: 'invalid-name' });
    expect(store.add(fav('b', ''))).toEqual({ ok: false, reason: 'invalid-name' });
  });

  it('removes a favorite', () => {
    const store = new FavoritesStore(fakeStorage());
    store.add(fav('a'));
    store.remove('a');
    expect(store.list()).toHaveLength(0);
  });

  it('returns an empty list on corrupted storage', () => {
    const storage = fakeStorage();
    storage.setItem('epiclight:favorites', '{not json');
    expect(new FavoritesStore(storage).list()).toEqual([]);
  });
});
