"use client";

import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { Toast } from "@/components/ui/Toast";
import {
  getAllRecords,
  deleteRecord,
  deleteAllRecords,
  updateRecordNote,
  exportRecords,
  importRecords,
  type MCRecord,
  type RecordType,
} from "@/lib/db";

const TYPE_LABELS: Record<RecordType, string> = {
  decode: "訊息解讀",
  emotion: "情緒整理",
  reply: "回覆練習",
  growth: "我的成長",
};

export default function RecordsPage() {
  const [records, setRecords] = useState<MCRecord[]>([]);
  const [filter, setFilter] = useState<RecordType | "all">("all");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<MCRecord | null>(null);
  const [editNote, setEditNote] = useState("");
  const [showDeleteOne, setShowDeleteOne] = useState(false);
  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const [showExportWarn, setShowExportWarn] = useState(false);
  const [showImportConfirm, setShowImportConfirm] = useState(false);
  const [importPreview, setImportPreview] = useState<{ added: number; skipped: number; data: unknown[] } | null>(null);
  const [storageInfo, setStorageInfo] = useState<string>("");
  const [toast, setToast] = useState({ open: false, message: "", type: "info" as "success" | "error" | "info" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getAllRecords();
      setRecords(list);
    } catch {
      setToast({ open: true, message: "無法讀取本機紀錄", type: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    if (navigator.storage?.estimate) {
      navigator.storage.estimate().then((est) => {
        const used = est.usage ? (est.usage / 1024 / 1024).toFixed(2) : "?";
        const quota = est.quota ? (est.quota / 1024 / 1024).toFixed(0) : "?";
        setStorageInfo(`已使用約 ${used} MB / 配額約 ${quota} MB`);
      });
    }
  }, [load]);

  const filtered =
    filter === "all" ? records : records.filter((r) => r.type === filter);

  const handleSaveNote = async () => {
    if (!selected) return;
    try {
      await updateRecordNote(selected.id, editNote);
      setToast({ open: true, message: "反思已更新", type: "success" });
      setSelected(null);
      await load();
    } catch {
      setToast({ open: true, message: "更新失敗", type: "error" });
    }
  };

  const handleDeleteOne = async () => {
    if (!selected) return;
    try {
      await deleteRecord(selected.id);
      setToast({ open: true, message: "已刪除這筆紀錄", type: "success" });
      setShowDeleteOne(false);
      setSelected(null);
      await load();
    } catch {
      setToast({ open: true, message: "刪除失敗", type: "error" });
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllRecords();
      setToast({ open: true, message: "已清除全部本機紀錄", type: "success" });
      setShowDeleteAll(false);
      setSelected(null);
      await load();
    } catch {
      setToast({ open: true, message: "清除失敗", type: "error" });
    }
  };

  const doExport = async () => {
    try {
      const data = await exportRecords();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `mindconnect-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setShowExportWarn(false);
      setToast({ open: true, message: "備份檔已下載到本機", type: "success" });
    } catch {
      setToast({ open: true, message: "匯出失敗", type: "error" });
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("格式錯誤");
      // Preview: count would-be added/skipped without writing
      const existing = await getAllRecords();
      const ids = new Set(existing.map((r) => r.id));
      let wouldAdd = 0;
      let wouldSkip = 0;
      for (const raw of parsed) {
        if (
          raw &&
          typeof raw === "object" &&
          typeof (raw as MCRecord).id === "string" &&
          typeof (raw as MCRecord).type === "string" &&
          typeof (raw as MCRecord).createdAt === "string" &&
          typeof (raw as MCRecord).data === "object"
        ) {
          if (ids.has((raw as MCRecord).id)) wouldSkip++;
          else wouldAdd++;
        } else {
          wouldSkip++;
        }
      }
      setImportPreview({ added: wouldAdd, skipped: wouldSkip, data: parsed });
      setShowImportConfirm(true);
    } catch {
      setToast({ open: true, message: "無法讀取檔案，請確認是有效的 JSON 備份", type: "error" });
    }
  };

  const confirmImport = async () => {
    if (!importPreview) return;
    try {
      const { added, skipped } = await importRecords(importPreview.data);
      setToast({
        open: true,
        message: `匯入完成：新增 ${added} 筆，略過 ${skipped} 筆`,
        type: "success",
      });
      setShowImportConfirm(false);
      setImportPreview(null);
      await load();
    } catch {
      setToast({ open: true, message: "匯入失敗", type: "error" });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-text-main mb-1">我的紀錄</h1>
        <p className="text-sm text-text-muted leading-relaxed">
          你的私人紀錄預設保存在自己的裝置中，不會儲存到 MindConnect 的個人紀錄資料庫。你可以隨時查看、匯出或刪除自己的紀錄。
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <Chip selected={filter === "all"} onClick={() => setFilter("all")} size="sm">
          全部 ({records.length})
        </Chip>
        {(Object.keys(TYPE_LABELS) as RecordType[]).map((t) => (
          <Chip
            key={t}
            selected={filter === t}
            onClick={() => setFilter(t)}
            size="sm"
          >
            {TYPE_LABELS[t]} ({records.filter((r) => r.type === t).length})
          </Chip>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <p className="text-sm text-text-muted">讀取中……</p>
      ) : filtered.length === 0 ? (
        <Card>
          <p className="font-handwriting text-purple-text text-center py-6">
            還沒有紀錄。從訊息解讀或情緒整理開始也可以。
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((r) => (
            <button
              key={r.id}
              type="button"
              className="w-full text-left"
              onClick={() => {
                setSelected(r);
                setEditNote(r.note || "");
              }}
            >
              <Card padding="sm" className="hover:border-purple-primary/30 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-purple-light text-purple-text">
                    {TYPE_LABELS[r.type]}
                  </span>
                  <span className="text-xs text-text-muted">
                    {new Date(r.createdAt).toLocaleString("zh-TW")}
                  </span>
                </div>
                <p className="text-sm text-text-main mt-1.5 line-clamp-2">
                  {r.data.input || r.data.situation || r.data.emotion || r.data.feel || "（無預覽）"}
                </p>
              </Card>
            </button>
          ))}
        </div>
      )}

      {/* Data management */}
      <Card>
        <h2 className="text-sm font-medium text-text-main mb-2">資料管理</h2>
        {storageInfo && (
          <p className="text-xs text-text-muted mb-3">{storageInfo}</p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setShowExportWarn(true)}>
            匯出備份
          </Button>
          <label className="inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors px-3 py-1.5 text-sm min-h-[36px] bg-purple-light text-purple-text hover:bg-purple-light/80 border border-border-soft cursor-pointer">
              匯入備份
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportFile(f);
                e.target.value = "";
              }}
            />
          </label>
          <Button variant="danger" size="sm" onClick={() => setShowDeleteAll(true)}>
            刪除全部資料
          </Button>
        </div>
        <p className="text-xs text-text-muted mt-3">
          本機加密設定：<span className="text-text-muted/80">尚未開放</span>
          <br />
          加密備份：<span className="text-text-muted/80">尚未支援</span>
        </p>
      </Card>

      {/* Detail modal */}
      <Modal
        open={!!selected && !showDeleteOne}
        onClose={() => setSelected(null)}
        title={selected ? TYPE_LABELS[selected.type] : ""}
        footer={
          selected && (
            <>
              <Button variant="danger" size="sm" onClick={() => setShowDeleteOne(true)}>
                刪除
              </Button>
              <Button size="sm" onClick={handleSaveNote}>
                儲存反思
              </Button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-3 max-h-[50vh] overflow-y-auto">
            <p className="text-xs text-text-muted">
              {new Date(selected.createdAt).toLocaleString("zh-TW")}
            </p>
            {Object.entries(selected.data).map(([k, v]) =>
              v ? (
                <div key={k}>
                  <p className="text-xs text-text-muted mb-0.5">{k}</p>
                  <p className="text-sm text-text-main whitespace-pre-wrap">{v}</p>
                </div>
              ) : null
            )}
            <Textarea
              label="個人反思（可編輯）"
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              placeholder="寫下你想記住的……"
              className="min-h-[80px]"
            />
          </div>
        )}
      </Modal>

      {/* Delete one confirm */}
      <Modal
        open={showDeleteOne}
        onClose={() => setShowDeleteOne(false)}
        title="刪除這筆紀錄？"
        danger
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowDeleteOne(false)}>
              取消
            </Button>
            <Button variant="danger" onClick={handleDeleteOne}>
              確認刪除
            </Button>
          </>
        }
      >
        <p className="text-sm">刪除後無法復原。其他紀錄不會受影響。</p>
      </Modal>

      {/* Delete all confirm */}
      <Modal
        open={showDeleteAll}
        onClose={() => setShowDeleteAll(false)}
        title="刪除全部本機資料？"
        danger
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowDeleteAll(false)}>
              取消
            </Button>
            <Button variant="danger" onClick={handleDeleteAll}>
              確認全部刪除
            </Button>
          </>
        }
      >
        <p className="text-sm">
          這會清空此裝置上的所有 MindConnect 紀錄，無法復原。建議先匯出備份。
        </p>
      </Modal>

      {/* Export warning */}
      <Modal
        open={showExportWarn}
        onClose={() => setShowExportWarn(false)}
        title="匯出備份前提醒"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowExportWarn(false)}>
              取消
            </Button>
            <Button onClick={doExport}>仍要匯出</Button>
          </>
        }
      >
        <div className="rounded-[12px] bg-danger-bg border border-danger-soft/20 px-3 py-2 text-sm text-danger-soft">
          備份檔未加密，含有私人內容，請妥善保管。
        </div>
      </Modal>

      {/* Import confirm */}
      <Modal
        open={showImportConfirm}
        onClose={() => {
          setShowImportConfirm(false);
          setImportPreview(null);
        }}
        title="確認匯入"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setShowImportConfirm(false);
                setImportPreview(null);
              }}
            >
              取消
            </Button>
            <Button onClick={confirmImport}>確認匯入</Button>
          </>
        }
      >
        {importPreview && (
          <p className="text-sm">
            將新增 <strong>{importPreview.added}</strong> 筆、略過{" "}
            <strong>{importPreview.skipped}</strong> 筆重複。不會覆蓋現有資料。
          </p>
        )}
      </Modal>

      <Toast
        open={toast.open}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
      />
    </div>
  );
}
