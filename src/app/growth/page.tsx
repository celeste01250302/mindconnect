"use client";

import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import { Toast } from "@/components/ui/Toast";
import { saveRecord, getRecordsByType, type MCRecord } from "@/lib/db";

export default function GrowthPage() {
  const [situation, setSituation] = useState("");
  const [thought, setThought] = useState("");
  const [fact, setFact] = useState("");
  const [guess, setGuess] = useState("");
  const [learned, setLearned] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [list, setList] = useState<MCRecord[]>([]);
  const [toast, setToast] = useState({ open: false, message: "", type: "info" as "success" | "error" | "info" });

  const load = async () => {
    try {
      const records = await getRecordsByType("growth");
      setList(records);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    load();
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!situation.trim()) e.situation = "請描述容易在意的情境";
    if (!learned.trim()) e.learned = "請寫下這次學到的事";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      await saveRecord({
        type: "growth",
        data: {
          situation: situation.trim(),
          thought: thought.trim(),
          fact: fact.trim(),
          guess: guess.trim(),
          learned: learned.trim(),
        },
        note: "",
      });
      setSituation("");
      setThought("");
      setFact("");
      setGuess("");
      setLearned("");
      setToast({ open: true, message: "已記錄這次的成長", type: "success" });
      await load();
    } catch {
      setToast({ open: true, message: "無法儲存，請確認瀏覽器允許本機儲存", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-text-main mb-1">我的成長</h1>
        <p className="text-sm text-text-muted">
          記錄容易在意的情境、當時想法，以及這次學到的事。數字不代表進步或退步。
        </p>
      </div>

      <Card>
        <div className="space-y-4">
          <Textarea
            label="容易在意的情境"
            diary
            value={situation}
            onChange={(e) => setSituation(e.target.value)}
            placeholder="例如：對方回覆變短、已讀很久……"
            error={errors.situation}
            className="min-h-[80px]"
          />
          <Textarea
            label="當時的想法"
            diary
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            placeholder="我當時腦中出現了什麼……"
            className="min-h-[80px]"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Textarea
              label="客觀事實"
              value={fact}
              onChange={(e) => setFact(e.target.value)}
              placeholder="可以確認的部分"
              className="min-h-[80px] bg-fact-bg/50"
            />
            <Textarea
              label="我的猜測／解讀"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              placeholder="腦中補完的部分"
              className="min-h-[80px] bg-guess-bg/50"
            />
          </div>
          <Textarea
            label="這次學到的事"
            diary
            value={learned}
            onChange={(e) => setLearned(e.target.value)}
            placeholder="下次可以怎麼對自己溫柔一點……"
            error={errors.learned}
            className="min-h-[80px]"
          />
        </div>
        <div className="mt-4">
          <Button onClick={handleSave} loading={saving}>
            記錄這次
          </Button>
        </div>
      </Card>

      <section>
        <h2 className="text-sm font-medium text-text-muted mb-3">
          已記錄 {list.length} 筆
          {list.length === 0 && " · 還沒有紀錄也沒關係，慢慢來"}
        </h2>
        {list.length === 0 ? (
          <Card>
            <p className="font-handwriting text-purple-text text-center py-4">
              每一次釐清，都是在幫自己多一點空間。
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {list.map((r) => (
              <Card key={r.id} padding="sm">
                <p className="text-xs text-text-muted mb-1">
                  {new Date(r.createdAt).toLocaleDateString("zh-TW")}
                </p>
                <p className="text-sm font-medium text-text-main mb-1">
                  {r.data.situation}
                </p>
                {r.data.learned && (
                  <p className="text-sm text-purple-text font-handwriting">
                    {r.data.learned}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}
      </section>

      <Toast
        open={toast.open}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  );
}
