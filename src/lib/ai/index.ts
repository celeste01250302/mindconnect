import templateProvider from "./templateProvider";
import remoteProvider from "./remoteProvider";
import type { AIProvider } from "./types";

export type { AIProvider, DecodeResult, EmotionInput, Reflection, Tone } from "./types";
export { templateProvider, remoteProvider };
export { getAISettings, saveAISettings, hasApiKey } from "./settings";
export type { AISettings } from "./settings";

export function getProvider(mode: "template" | "remote"): AIProvider {
  return mode === "remote" ? remoteProvider : templateProvider;
}
