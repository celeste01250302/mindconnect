export type Tone =
  | "natural"
  | "gentle"
  | "clear"
  | "ask"
  | "boundary";

export interface DecodeResult {
  A: string; // 客觀事實
  B: string; // 我的解讀
  C: string; // 其他可能性
  D: string; // 情緒理解
  E: string; // 建議下一步
}

export interface EmotionInput {
  emotion: string;
  answers: Record<string, string>;
}

/** 情緒整理回饋：支援 AI／範本共用 */
export interface Reflection {
  /** 整體同理與整理 */
  reflection: string;
  /** 感受被看見／正常化 */
  validation?: string;
  /** 可能在意的內在需求（不猜測他人） */
  insight?: string;
  /** 引導自問 */
  questions: string[];
  /** 溫和的下一步 */
  nextStep?: string;
}

export interface AIProvider {
  id: "template" | "remote";
  available(): Promise<boolean>;
  decode(input: string): Promise<DecodeResult>;
  reflect(input: EmotionInput): Promise<Reflection>;
  suggestReplies(input: string, tone: Tone): Promise<string[]>;
}
