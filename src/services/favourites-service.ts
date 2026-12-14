import { executeWithDatabase, type DatabaseExecutor } from '@/services/database';
import {
  addFavouriteWithDb,
  clearAllLocalDataWithDb,
  clearAllPreferencesWithDb,
  createFavouriteUniqueId,
  filterAndSearchFavourites,
  getAllPreferencesWithDb,
  getFavouriteByItemWithDb,
  getPreferenceWithDb,
  listFavouritesWithDb,
  removeAllFavouritesWithDb,
  removeFavouriteWithDb,
  setPreferenceWithDb,
  type AddFavouriteInput,
  type FavouriteFilterType,
  type FavouriteItemType,
  type FavouriteRecord,
} from '@/services/favourites-repository';

export { createFavouriteUniqueId, filterAndSearchFavourites };
export type { AddFavouriteInput, FavouriteFilterType, FavouriteItemType, FavouriteRecord };

export async function listFavourites(executor?: DatabaseExecutor): Promise<FavouriteRecord[]> {
  return executeWithDatabase((db) => listFavouritesWithDb(db), executor);
}

export async function getFavouriteByItem(
  itemType: FavouriteItemType,
  itemId: string,
  executor?: DatabaseExecutor
): Promise<FavouriteRecord | null> {
  return executeWithDatabase((db) => getFavouriteByItemWithDb(db, itemType, itemId), executor);
}

export async function addFavourite(
  input: AddFavouriteInput,
  executor?: DatabaseExecutor
): Promise<{ record: FavouriteRecord; inserted: boolean }> {
  return executeWithDatabase((db) => addFavouriteWithDb(db, input), executor);
}

export async function removeFavourite(
  itemType: FavouriteItemType,
  itemId: string,
  executor?: DatabaseExecutor
): Promise<boolean> {
  return executeWithDatabase((db) => removeFavouriteWithDb(db, itemType, itemId), executor);
}

export async function removeAllFavourites(executor?: DatabaseExecutor): Promise<number> {
  return executeWithDatabase((db) => removeAllFavouritesWithDb(db), executor);
}

export async function getPreference(
  key: string,
  executor?: DatabaseExecutor
): Promise<string | null> {
  return executeWithDatabase((db) => getPreferenceWithDb(db, key), executor);
}

export async function getAllPreferences(
  executor?: DatabaseExecutor
): Promise<Record<string, string>> {
  return executeWithDatabase((db) => getAllPreferencesWithDb(db), executor);
}

export async function setPreference(
  key: string,
  value: string,
  executor?: DatabaseExecutor
): Promise<void> {
  return executeWithDatabase((db) => setPreferenceWithDb(db, key, value), executor);
}

export async function clearAllPreferences(executor?: DatabaseExecutor): Promise<number> {
  return executeWithDatabase((db) => clearAllPreferencesWithDb(db), executor);
}

export async function clearAllLocalData(executor?: DatabaseExecutor): Promise<void> {
  return executeWithDatabase((db) => clearAllLocalDataWithDb(db), executor);
}
