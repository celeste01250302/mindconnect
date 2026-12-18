import type { MCRecord, NewRecord, RecordType } from "./types";

const DB_NAME = "mindconnect";
const DB_VERSION = 2;
const STORE = "records";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("此瀏覽器不支援本機儲存（IndexedDB）"));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error || new Error("無法開啟資料庫"));
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: "id" });
        store.createIndex("type", "type", { unique: false });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", { keyPath: "key" });
      }
    };
  });
}

function uuid(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function saveRecord(input: NewRecord): Promise<MCRecord> {
  const db = await openDB();
  const now = new Date().toISOString();
  const record: MCRecord = {
    id: uuid(),
    type: input.type,
    createdAt: now,
    updatedAt: now,
    data: input.data,
    note: input.note || "",
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const req = store.add(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error || new Error("儲存失敗"));
    tx.oncomplete = () => db.close();
  });
}

export async function updateRecordNote(
  id: string,
  note: string
): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const rec = getReq.result as MCRecord | undefined;
      if (!rec) {
        reject(new Error("找不到這筆紀錄"));
        return;
      }
      rec.note = note;
      rec.updatedAt = new Date().toISOString();
      const putReq = store.put(rec);
      putReq.onsuccess = () => resolve();
      putReq.onerror = () => reject(putReq.error);
    };
    getReq.onerror = () => reject(getReq.error);
    tx.oncomplete = () => db.close();
  });
}

export async function getAllRecords(): Promise<MCRecord[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = (req.result as MCRecord[]).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      resolve(list);
    };
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function getRecordsByType(type: RecordType): Promise<MCRecord[]> {
  const all = await getAllRecords();
  return all.filter((r) => r.type === type);
}

export async function getRecord(id: string): Promise<MCRecord | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as MCRecord) || null);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function deleteRecord(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function deleteAllRecords(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function exportRecords(): Promise<MCRecord[]> {
  return getAllRecords();
}

export async function importRecords(
  records: unknown[]
): Promise<{ added: number; skipped: number }> {
  if (!Array.isArray(records)) {
    throw new Error("匯入格式錯誤：需要陣列");
  }
  const existing = await getAllRecords();
  const existingIds = new Set(existing.map((r) => r.id));
  let added = 0;
  let skipped = 0;
  const db = await openDB();

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);

    for (const raw of records) {
      if (!raw || typeof raw !== "object") {
        skipped++;
        continue;
      }
      const r = raw as Partial<MCRecord>;
      if (
        typeof r.id !== "string" ||
        typeof r.type !== "string" ||
        typeof r.createdAt !== "string" ||
        typeof r.data !== "object" ||
        r.data === null
      ) {
        skipped++;
        continue;
      }
      if (existingIds.has(r.id)) {
        skipped++;
        continue;
      }
      const record: MCRecord = {
        id: r.id,
        type: r.type as RecordType,
        createdAt: r.createdAt,
        updatedAt: typeof r.updatedAt === "string" ? r.updatedAt : r.createdAt,
        data: r.data as Record<string, string>,
        note: typeof r.note === "string" ? r.note : "",
      };
      store.add(record);
      existingIds.add(r.id);
      added++;
    }

    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => reject(tx.error);
  });

  return { added, skipped };
}

export type { MCRecord, NewRecord, RecordType };
