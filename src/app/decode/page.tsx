"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { ModeToggle } from "@/components/ModeToggle";
import { ConsentModal } from "@/components/ConsentModal";
import { AISettingsModal } from "@/components/AISettingsModal";
import { Toast } from "@/components/ui/Toast";
import { getProvider, type DecodeResult } from "@/lib/ai";
import { useAIMode } from "@/lib/ai/useAIMode";
import { saveRecord } from "@/lib/db";

const MAX_LEN = 2000;

export default function DecodePage() {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DecodeResult | null>(null);
  const ai = useAIMode();
  const [toast, setToast] = useState<{ open: boolean; message: string; type: "success" | "error" | "info" }>({
    open: false,
    message: "",
    type: "info",
  });
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const t = input.trim();
    if (!t) {
      setError("請先輸入想整理的訊息或情境");
      return false;
    }
    if (t.length > MAX_LEN) {
      setError(`內容過長，請精簡至 ${MAX_LEN} 字以內`);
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
        setToast({
          open: true,
          message: "AI 連線尚未設定，請改用範本模式",
          type: "error",
        });
        return;
      }
    }
    setLoading(true);
    setResult(null);
    try {
      const provider = getProvider(ai.mode);
      const res = await provider.decode(input.trim());
      setResult(res);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "整理時發生問題";
      setToast({
        open: true,
        message: msg === "NO_API_KEY" ? "請先在 AI 設定中填入 Gemini API Key（免費）" : msg === "NO_CONSENT" ? "請先完成知情同意" : msg,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await saveRecord({
        type: "decode",
        data: {
          input: input.trim(),
          A: result.A,
          B: result.B,
          C: result.C,
          D: result.D,
          E: result.E,
          mode: ai.mode,
        },
        note: "",
      });
      setToast({ open: true, message: "已儲存到本機紀錄", type: "success" });
    } catch {
      setToast({
        open: true,
        message: "無法儲存，請確認瀏覽器允許本機儲存",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-text-main mb-1">訊息解讀</h1>
        <p className="text-sm text-text-muted">
          把訊息拆成事實與解讀，看清楚哪些是腦中自己補完的。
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
          label="發生了什麼？或貼上那則讓你在意的訊息"
          diary
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            if (error) setError("");
          }}
          placeholder="例如：他只回「嗯」，然後已讀不回……"
          error={error}
          hint={`最多 ${MAX_LEN} 字 · 請勿輸入真實姓名或他人個資`}
          maxLength={MAX_LEN + 100}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={handleSubmit} loading={loading}>
            開始整理
          </Button>
        </div>
      </Card>

      {result && (
        <div className="space-y-3">
          {ai.mode === "remote" && (
            <p className="text-xs text-text-muted bg-purple-light/50 px-3 py-2 rounded-full inline-block">
              由 AI 產生，僅供參考，尚未保存
            </p>
          )}
          {ai.mode === "template" && (
            <p className="text-xs text-text-muted bg-bg-subtle px-3 py-2 rounded-full inline-block">
              範本內容 · 非即時 AI 分析
            </p>
          )}

          <ResultBlock label="A 客觀事實" tone="fact" text={result.A} />
          <ResultBlock label="B 我的解讀" tone="guess" text={result.B} />
          <ResultBlock label="C 其他可能性" tone="neutral" text={result.C} />
          <ResultBlock label="D 情緒理解" tone="neutral" text={result.D} />
          <ResultBlock label="E 建議下一步" tone="neutral" text={result.E} />

          <div className="pt-2">
            <Button variant="secondary" onClick={handleSave} loading={saving}>
              儲存到我的紀錄
            </Button>
          </div>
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

function ResultBlock({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "fact" | "guess" | "neutral";
}) {
  const cls =
    tone === "fact"
      ? "bg-fact-bg text-fact-text border-fact-text/10"
      : tone === "guess"
        ? "bg-guess-bg text-guess-text border-guess-text/10"
        : "bg-bg-card text-text-main border-border-soft";

  return (
    <div className={`rounded-[16px] border px-4 py-3 ${cls}`}>
      <p className="text-xs font-medium opacity-80 mb-1">{label}</p>
      <p className="text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
    </div>
  );
}
