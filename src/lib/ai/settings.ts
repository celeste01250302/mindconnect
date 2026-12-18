/** AI settings stored in IndexedDB (not localStorage for the API key). */

const DB_NAME = "mindconnect";
const DB_VERSION = 2;
const STORE = "settings";

export type AISettings = {
  apiKey: string;
  consentAccepted: boolean;
  consentAt: string | null;
  model: string;
};

const DEFAULTS: AISettings = {
  apiKey: "",
  consentAccepted: false,
  consentAt: null,
  model: "claude-sonnet-4-20250514",
};

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("records")) {
        const store = db.createObjectStore("records", { keyPath: "id" });
        store.createIndex("type", "type", { unique: false });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "key" });
      }
    };
  });
}

export async function getAISettings(): Promise<AISettings> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get("ai");
      req.onsuccess = () => {
        const row = req.result as { key: string; value: AISettings } | undefined;
        resolve(row?.value ? { ...DEFAULTS, ...row.value } : { ...DEFAULTS });
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return { ...DEFAULTS };
  }
}

export async function saveAISettings(
  patch: Partial<AISettings>
): Promise<AISettings> {
  const current = await getAISettings();
  const next = { ...current, ...patch };
  const db = await openDB();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ key: "ai", value: next });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
  });
  return next;
}

export async function hasApiKey(): Promise<boolean> {
  const s = await getAISettings();
  return Boolean(s.apiKey && s.apiKey.trim().length > 10);
}
