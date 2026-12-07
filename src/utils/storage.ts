import type { AppState } from '../types';
import { createSampleData } from '../data/sampleData';

export const STORAGE_KEY = 'quotecraft_state_v1';

export interface StorageLoadResult {
  state: AppState;
  error: string | null;
}

function isValidAppState(candidate: unknown): candidate is AppState {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.business === 'object' &&
    obj.business !== null &&
    Array.isArray(obj.customers) &&
    Array.isArray(obj.quotations) &&
    Array.isArray(obj.invoices)
  );
}

export function loadAppState(): StorageLoadResult {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createSampleData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return { state: initial, error: null };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAppState(parsed)) {
      const fallback = createSampleData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
      return {
        state: fallback,
        error: 'Stored browser data was malformed and has been restored to sample data.',
      };
    }
    return { state: parsed, error: null };
  } catch {
    return {
      state: createSampleData(),
      error:
        'Browser storage is unavailable or restricted. Changes will stay active for this session only.',
    };
  }
}

export function saveAppState(state: AppState): string | null {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return 'Unable to save to browser storage. Check available disk space or privacy settings.';
  }
}

export function removeSampleRecords(state: AppState): AppState {
  return {
    ...state,
    customers: state.customers.filter((c) => !c.isSample),
    quotations: state.quotations.filter((q) => !q.isSample),
    invoices: state.invoices.filter((i) => !i.isSample),
  };
}

export function countSampleRecords(state: AppState): number {
  return (
    state.customers.filter((c) => c.isSample).length +
    state.quotations.filter((q) => q.isSample).length +
    state.invoices.filter((i) => i.isSample).length
  );
}
