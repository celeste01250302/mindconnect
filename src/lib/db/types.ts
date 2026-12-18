export type RecordType = "decode" | "emotion" | "reply" | "growth";

export interface MCRecord {
  id: string;
  type: RecordType;
  createdAt: string;
  updatedAt: string;
  data: Record<string, string>;
  note: string;
}

export type NewRecord = Omit<MCRecord, "id" | "createdAt" | "updatedAt">;
