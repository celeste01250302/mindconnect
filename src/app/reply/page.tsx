"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Chip } from "@/components/ui/Chip";
import { ModeToggle } from "@/components/ModeToggle";
import { ConsentModal } from "@/components/ConsentModal";
import { AISettingsModal } from "@/components/AISettingsModal";
import { Toast } from "@/components/ui/Toast";
import { useAIMode } from "@/lib/ai/useAIMode";
import { getProvider, type Tone } from "@/lib/ai";
import { saveRecord } from "@/lib/db";

const TONES: { id: Tone; label: string; desc: string }[] = [
  { id: "natural", label: "自然日常", desc: "輕鬆、日常的說法" },
  { id: "gentle", label: "溫和表達感受", desc: "把感受說出來，不指責" },
  { id: "clear", label: "清楚表達需求", desc: "直接但尊重地說需要什麼" },
  { id: "ask", label: "適當詢問對方", desc: "帶著好奇去理解" },
  { id: "boundary", label: "拒絕與建立界線", desc: "溫和地守住自己的空間" },
];

export default function ReplyPage() {
  const [input, setInput] = useState("");
  const [tone, setTone] = useState<Tone>("gentle");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [replies, setReplies] = useState<string[] | null>(null);
  const ai = useAIMode();
  const [toast, setToast] = useState({ open: false, message: "", type: "info" as "success" | "error" | "info" });
  const [saving, setSaving] = useState(false);

  const validate = () => {
    if (!input.trim()) {
      setError("請描述想回覆的情境或對方說的話");
      return false;
    }
    if (input.trim().length > 1500) {
      setError("內容過長，請精簡至 1500 字以內");
      return false;
    }
    setError("");
    return true;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (ai.mode === "remote") {
      const ok = await getProvider("remote").available();
      if (!ok) {
        setToast({ open: true, message: "AI 連線尚未設定，請改用範本模式", type: "error" });
        return;
      }
    }
    setLoading(true);
    setReplies(null);
    try {
      const provider = getProvider(ai.mode);
      const res = await provider.suggestReplies(input.trim(), tone);
      setReplies(res);
    } catch {
      setToast({ open: true, message: "產生建議時發生問題", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!replies) return;
    setSaving(true);
    try {
      await saveRecord({
        type: "reply",
        data: {
          input: input.trim(),
          tone,
          reply1: replies[0] || "",
          reply2: replies[1] || "",
          reply3: replies[2] || "",
        },
        note: "",
      });
      setToast({ open: true, message: "已儲存到本機紀錄", type: "success" });
    } catch {
      setToast({ open: true, message: "無法儲存，請確認瀏覽器允許本機儲存", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-text-main mb-1">回覆練習</h1>
        <p className="text-sm text-text-muted">
          練習用清楚、溫和的方式表達感受與需求。不會提供操控或情緒勒索的話術。
        </p>
      </div>

      <ModeToggle
        mode={ai.mode}
        onChange={ai.setMode}
        aiConsented={ai.aiConsented}
        onRequestConsent={() => ai.setShowConsent(true)}
        hasKey={ai.hasKey}
        onOpenSettings={() => ai.setShowSettings(true)}
      />

      <Card className={ai.mode === "remote" ? "ai-sparkle-border" : ""}>
        <Textarea
          label="想回覆的情境或對方說的話"
          diary
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError("");
          }}
          placeholder="例如：他說「隨便你」……"
          error={error}
        />

        <p className="text-sm font-medium text-text-main mt-5 mb-2">想用什麼語氣？</p>
        <div className="flex flex-wrap gap-2">
          {TONES.map((t) => (
            <Chip key={t.id} selected={tone === t.id} onClick={() => setTone(t.id)}>
              {t.label}
            </Chip>
          ))}
        </div>
        <p className="text-xs text-text-muted mt-2">
          {TONES.find((t) => t.id === tone)?.desc}
        </p>

        <div className="mt-4">
          <Button onClick={handleSubmit} loading={loading}>
            給我 3 句建議
          </Button>
        </div>
      </Card>

      {replies && (
        <div className="space-y-3">
          {ai.mode === "template" && (
            <p className="text-xs text-text-muted bg-bg-subtle px-3 py-2 rounded-full inline-block">
              範本內容 · 非即時 AI 分析
            </p>
          )}
          {replies.map((r, i) => (
            <Card key={i} padding="sm">
              <p className="text-xs text-text-muted mb-1">建議 {i + 1}</p>
              <p className="text-sm text-text-main leading-relaxed">{r}</p>
            </Card>
          ))}
          <Button variant="secondary" onClick={handleSave} loading={saving}>
            儲存到我的紀錄
          </Button>
        </div>
      )}

      <ConsentModal
        open={ai.showConsent}
        onAccept={ai.acceptConsent}
        onDecline={ai.declineConsent}
      />
      <AISettingsModal
        open={ai.showSettings}
        onClose={() => ai.setShowSettings(false)}
        onSaved={ai.onSettingsSaved}
      />
      <Toast
        open={toast.open}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  );
}
