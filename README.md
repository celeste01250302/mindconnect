# MindConnect

幫助人分辨事實與猜測、減少人際內耗的心理整理工具。

**標語：** 別急著多想，先理解再回應。  
**English:** Understand the message. Find your peace.

## 技術棧

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- IndexedDB（本機優先，無後端）
- 靜態匯出 (`output: 'export'`)

## 開發

```bash
npm install
npm run dev
```

## 建置靜態站

```bash
npm run build
# 產出在 out/
```

## 功能狀態

| 功能 | 狀態 |
|------|------|
| 設計系統 / 導覽 / 首頁 | ✅ 完成 |
| 訊息解讀（範本模式） | ✅ 完成 |
| 情緒整理（範本模式） | ✅ 完成 |
| 回覆練習（範本模式） | ✅ 完成 |
| 我的成長 | ✅ 完成 |
| 我的紀錄（CRUD / 匯出匯入） | ✅ 完成 |
| AI 連線模式 | ⚠️ UI + 同意流程 + stub（`available()` = false） |
| 本機加密 | ⚠️ Web Crypto 封裝已寫，UI 標示「尚未開放」 |
| 加密備份 | ❌ 尚未支援 |
| 未成年適齡設計 | ❌ 尚未實作 |

## 隱私

- 範本模式：無任何對外請求
- 私人資料只存瀏覽器 IndexedDB
- 不寫入 URL、不 console.log 使用者內容
- AI 模式目前無法真正連線，不會傳送資料

## 頁面

- `/` 首頁
- `/decode` 訊息解讀
- `/emotion` 情緒整理
- `/reply` 回覆練習
- `/growth` 我的成長
- `/records` 我的紀錄
