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
import { getProvider, type Reflection } from "@/lib/ai";
import { saveRecord } from "@/lib/db";

const EMOTIONS = [
  "焦慮", "難過", "生氣", "失落", "委屈", "不安", "困惑", "平靜",
  "嫉妒", "無力", "害羞", "委屈又生氣",
];

const QUESTIONS = [
  { key: "feel", label: "我現在的感受？" },
  { key: "trigger", label: "是什麼事讓我有這種感覺？" },
  { key: "worry", label: "我最擔心什麼？" },
  { key: "hope", label: "我希望對方怎麼對待我？" },
  { key: "need", label: "我現在真正需要什麼？" },
];

export default function EmotionPage() {
  const [emotion, setEmotion] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [reflection, setReflection] = useState<Reflection | null>(null);
  const ai = useAIMode();
  const [toast, setToast] = useState({
    open: false,
    message: "",
    type: "info" as "success" | "error" | "info",
  });
  const [saving, setSaving] = useState(false);

  const setAnswer = (key: string, val: string) => {
    setAnswers((a) => ({ ...a, [key]: val }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!emotion) e.emotion = "請選擇一種情緒";
    if (!answers.feel?.trim()) e.feel = "請寫下你現在的感受";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    if (ai.mode === "remote") {
      const ok = await getProvider("remote").available();
      if (!ok) {
        setToast({
          open: true,
          message: "請先完成知情同意並在 AI 設定中填入 Gemini API Key（免費）",
          type: "error",
        });
        return;
      }
    }
    setLoading(true);
    setReflection(null);
    try {
      const provider = getProvider(ai.mode);
      const res = await provider.reflect({ emotion, answers });
      setReflection(res);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "整理時發生問題";
      setToast({
        open: true,
        message:
          msg === "NO_API_KEY"
            ? "請先在 AI 設定中填入 Gemini API Key（免費）"
            : msg === "NO_CONSENT"
              ? "請先完成知情同意"
              : msg,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!reflection) return;
    setSaving(true);
    try {
      await saveRecord({
        type: "emotion",
        data: {
          emotion,
          ...answers,
          reflection: reflection.reflection,
          validation: reflection.validation || "",
          insight: reflection.insight || "",
          nextStep: reflection.nextStep || "",
          questions: reflection.questions.join("\n"),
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
        <h1 className="text-xl font-semibold text-text-main mb-1">情緒整理</h1>
        <p className="text-sm text-text-muted">
          用幾個溫柔的問題，整理當下的情緒與真正在意的事。可切換 AI 取得更貼近你描述的回饋。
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

      <Card>
        <p className="text-sm font-medium text-text-main mb-3">我現在的感覺比較像……</p>
        <div className="flex flex-wrap gap-2 mb-2">
          {EMOTIONS.map((e) => (
            <Chip key={e} selected={emotion === e} onClick={() => setEmotion(e)} size="sm">
              {e}
            </Chip>
          ))}
        </div>
        {errors.emotion && (
          <p className="text-xs text-danger-soft mt-1">{errors.emotion}</p>
        )}
      </Card>

      <Card className={ai.mode === "remote" ? "ai-sparkle-border" : ""}>
        <div className="space-y-4">
          {QUESTIONS.map((q) => (
            <Textarea
              key={q.key}
              label={q.label}
              diary
              value={answers[q.key] || ""}
              onChange={(e) => setAnswer(q.key, e.target.value)}
              placeholder="可以寫得很短……"
              error={errors[q.key]}
              rows={2}
              className="min-h-[80px]"
            />
          ))}
        </div>
        <div className="mt-4">
          <Button onClick={handleSubmit} loading={loading}>
            {ai.mode === "remote" ? "請 AI 協助整理" : "整理情緒"}
          </Button>
        </div>
      </Card>

      {reflection && (
        <div className="space-y-3">
          {ai.mode === "remote" ? (
            <p className="text-xs text-text-muted bg-purple-light/50 px-3 py-2 rounded-full inline-block">
              由 AI 產生，僅供參考，尚未保存
            </p>
          ) : (
            <p className="text-xs text-text-muted bg-bg-subtle px-3 py-2 rounded-full inline-block">
              範本內容 · 非即時 AI 分析
            </p>
          )}

          <FeedbackBlock label="理解與整理" text={reflection.reflection} tone="main" />
          {reflection.validation && (
            <FeedbackBlock label="你的感受可以被看見" text={reflection.validation} tone="fact" />
          )}
          {reflection.insight && (
            <FeedbackBlock label="可能在意的需要" text={reflection.insight} tone="guess" />
          )}

          <Card>
            <p className="text-xs font-medium text-text-muted mb-2">可以慢慢想想</p>
            <ul className="space-y-2">
              {reflection.questions.map((q, i) => (
                <li key={i} className="text-sm text-text-main flex gap-2">
                  <span className="text-purple-primary shrink-0">·</span>
                  <span className="font-handwriting text-purple-text">{q}</span>
                </li>
              ))}
            </ul>
          </Card>

          {reflection.nextStep && (
            <FeedbackBlock label="溫和的下一步" text={reflection.nextStep} tone="main" />
          )}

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

function FeedbackBlock({
  label,
  text,
  tone,
}: {
  label: string;
  text: string;
  tone: "main" | "fact" | "guess";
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
