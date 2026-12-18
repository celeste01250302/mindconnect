import type { AIProvider, DecodeResult, EmotionInput, Reflection, Tone } from "./types";

const templateProvider: AIProvider = {
  id: "template",

  async available() {
    return true;
  },

  async decode(input: string): Promise<DecodeResult> {
    const short = input.trim().slice(0, 40);
    return {
      A: `從你描述的內容來看，目前可以確認的客觀事實大致是：你收到了某則訊息或經歷了一段互動，內容與「${short}${input.length > 40 ? "…" : ""}」有關。這些是已經發生、可被觀察的部分。`,
      B: `你腦中可能自動補上了「對方是不是在冷淡／生氣／疏遠我」這類解讀。這是很自然的保護機制，但這些屬於你的猜測與感受，還不是已經證實的事實。`,
      C: `也有可能：對方只是忙、訊息寫得簡短是習慣、或當下沒有特別情緒。簡短回覆或已讀未回，本身不一定代表關係出了問題。`,
      D: `這類情況很容易讓人焦慮、不安或委屈。你的感受是真實的，值得被看見；同時也可以溫柔地提醒自己：感受很重要，但不等於對方真實的意圖。`,
      E: `可以先讓自己緩一下，不必立刻回覆或反覆檢查。若這段關係對你重要，之後用溫和、清楚的方式表達「我收到訊息時有點不確定，想確認一下你的意思」會比繼續猜測更輕鬆。`,
    };
  },

  async reflect(input: EmotionInput): Promise<Reflection> {
    const emotion = input.emotion || "此刻的感受";
    const feel = (input.answers?.feel || "").trim();
    const need = (input.answers?.need || "").trim();
    return {
      reflection: `你現在帶著「${emotion}」的感覺${feel ? `，也寫下了「${feel.slice(0, 40)}${feel.length > 40 ? "…" : ""}」` : ""}。這些感受在告訴你：有些事對你很重要，你也在努力理解發生了什麼。不需要急著把感受壓下去，也不需要立刻下結論。`,
      validation: `有這樣的情緒是可以被理解的。感受本身沒有對錯，它只是在提醒你此刻需要被照顧的部分。`,
      insight: need
        ? `你提到現在可能需要的是「${need.slice(0, 50)}${need.length > 50 ? "…" : ""}」。可以把注意力先放在自己能給自己的小小支持上。`
        : `在情緒底下，常常藏著被理解、被重視或安心一點的需要。可以慢慢分辨：哪些是自己能先給自己的。`,
      questions: [
        "如果把「對方一定在想什麼」先放一邊，你現在最想對自己說的一句話是什麼？",
        "有沒有什麼小事，能先讓你的身體或情緒鬆一點點？",
        "這份感受，有沒有提醒你什麼是你真正在乎的？",
      ],
      nextStep: `不必急著回覆或做決定。可以先讓自己緩一下，再決定要不要用溫和、清楚的方式和對方溝通。`,
    };
  },

  async suggestReplies(_input: string, tone: Tone): Promise<string[]> {
    const templates: Record<Tone, string[]> = {
      natural: [
        "收到了，我晚點再跟你說我的想法。",
        "嗯，我知道了。謝謝你告訴我。",
        "好，我先消化一下，等一下回你。",
      ],
      gentle: [
        "看到這則訊息時，我心裡有點不確定，想慢慢想清楚再回你。",
        "謝謝你告訴我。我現在有一點感受，想先整理一下再跟你說。",
        "我收到了。這件事對我來說有點重要，希望之後可以好好聊聊。",
      ],
      clear: [
        "我想直接說：剛才那則訊息讓我有點困惑，希望你能多說明一點你的意思。",
        "對我來說，清楚知道彼此的想法比較安心。你可以再多說一些嗎？",
        "我希望我們可以更直接地溝通。你方便說說你真實的想法嗎？",
      ],
      ask: [
        "你方便跟我說一下，你當時是怎麼想的嗎？我想理解你。",
        "我不太確定自己有沒有理解對，你可以再幫我說明一次嗎？",
        "這件事對你來說是什麼感覺？我想聽聽你的版本。",
      ],
      boundary: [
        "我需要一點空間整理自己的感受，晚點再回你。",
        "這段對話目前讓我有點負擔，我想先暫停一下，之後再聊。",
        "我尊重你的想法，同時也希望我的感受可以被看見。我們可以換個方式談嗎？",
      ],
    };
    return templates[tone] || templates.natural;
  },
};

export default templateProvider;
