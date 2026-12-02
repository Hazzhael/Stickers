import { CalculatorState } from '../types/calculator';
import { DEFAULT_CALCULATOR_STATE } from '../data/defaults';

const STORAGE_KEY = 'stickercosto_state_v1';
const DB_NAME = 'stickercosto_db';
const STORE_NAME = 'app_state';
const RECORD_KEY = 'current';

export function mergeWithDefaults(parsed: Partial<CalculatorState>): CalculatorState {
  return {
    ...DEFAULT_CALCULATOR_STATE,
    ...parsed,
    quote: { ...DEFAULT_CALCULATOR_STATE.quote, ...(parsed.quote || {}) },
    sheetConfig: {
      ...DEFAULT_CALCULATOR_STATE.sheetConfig,
      ...(parsed.sheetConfig || {}),
    },
    marginConfig: {
      ...DEFAULT_CALCULATOR_STATE.marginConfig,
      ...(parsed.marginConfig || {}),
      tierMargins: {
        ...DEFAULT_CALCULATOR_STATE.marginConfig.tierMargins,
        ...(parsed.marginConfig?.tierMargins || {}),
      },
      complexityBonuses: {
        ...DEFAULT_CALCULATOR_STATE.marginConfig.complexityBonuses,
        ...(parsed.marginConfig?.complexityBonuses || {}),
      },
    },
    complexityMultipliers: {
      ...DEFAULT_CALCULATOR_STATE.complexityMultipliers,
      ...(parsed.complexityMultipliers || {}),
    },
  };
}

export function loadLocalSync(): CalculatorState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CALCULATOR_STATE;
    const parsed = JSON.parse(raw) as Partial<CalculatorState>;
    return mergeWithDefaults(parsed);
  } catch {
    return DEFAULT_CALCULATOR_STATE;
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePersistedState(state: CalculatorState): Promise<void> {
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
    try {
      await window.electronAPI.saveState(state);
    } catch {
      // Ignore Electron IPC write errors
    }
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore localStorage quota errors
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, RECORD_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // IndexedDB fallback silent
  }
}

export async function loadPersistedStateAsync(): Promise<CalculatorState | null> {
  if (typeof window !== 'undefined' && window.electronAPI?.isElectron) {
    try {
      const electronRecord = await window.electronAPI.loadState();
      if (electronRecord && typeof electronRecord === 'object') {
        return mergeWithDefaults(electronRecord as Partial<CalculatorState>);
      }
    } catch {
      // Ignore Electron read failures
    }
  }

  try {
    const db = await openDB();
    const record = await new Promise<Partial<CalculatorState> | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
      req.onsuccess = () => resolve(req.result as Partial<CalculatorState> | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (record) {
      return mergeWithDefaults(record);
    }
  } catch {
    // Ignore IndexedDB read failures
  }
  return null;
}

export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Ignore permission error
  }
}
