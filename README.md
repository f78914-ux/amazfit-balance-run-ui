# 華米 Amazfit Balance 專業跑步介面（Zepp OS 運動擴展）

專為 **Amazfit Balance**（1.5 吋 480×480 圓形 AMOLED，Zepp OS 3.6+ / 4.0）打造的高對比大字體專業跑步介面。

## 介面包含數據（單頁同屏，免滑動）
- **現在時間**：頂部即時時鐘（`OTHER_CUR_TIME`）
- **即時配速**：86px 超大字體，戶外強光下 0.2 秒清晰可讀（`PACE`）
- **即時心率 + 5 段區間**：心率數字依區間自動變色，搭配「頂部 5 段弧形光條 + 水平色條 + 底部區間膠囊」
- **平均配速**：整趟配速參考（`PACE_AVG`）
- **總距離 & 總時間**：底部左右分區清楚呈現（`DISTANCE_TOTAL`、`DURATION_NET`）

## 支援運動模式
已在 `app.json` 掛載至以下跑步模式（`subType: [1, 2, 11, 192, 203]`）：
- 戶外跑 (`1`)、跑步機 (`2`)、越野跑 (`11`)、操場跑圈 (`192`)、超級馬拉松 (`203`)

## 如何安裝到你的 Amazfit Balance 手錶

### 1. 安裝 Zeus CLI（僅需一次）
```bash
npm install -g @zeppos/zeus-cli
zeus login
```

### 2. 在電腦模擬器預覽（選用）
```bash
cd amazfit-balance-run-ui
zeus dev
```

### 3. 直接安裝到 Amazfit Balance 實機
1. 在手機打開 **Zepp App** → **我的** → **設定** → **關於**，連續點擊 Zepp 圖示 7 次開啟「**開發者模式**」。
2. 進入 **我的** → 選擇你的 **Amazfit Balance** → **開發者模式** → 點擊右上角 **+** → **掃描**。
3. 在專案目錄執行：
   ```bash
   zeus preview
   ```
   選擇 `balance` 目標，終端機會顯示 QR Code，用手機 Zepp App 掃描即可直接安裝到手錶！

### 4. 在手錶跑步模式中啟用
安裝完成後，運動擴展不會出現在一般 App 列表，而是直接整合進原生跑步功能：
1. 在 Amazfit Balance 打開 **運動** → **戶外跑**（或跑步機）。
2. 點擊右下角 **設定（齒輪）** → **更多** → **運動擴展（Workout Extensions）**。
3. 勾選「**專業跑步頁**」，開始跑步後上下滑動即可切換至此高對比介面。

## 自訂最大心率與顏色
可在 `data-widget/layout.js` 中調整 `HR_ZONES` 的百分比門檻與顏色；程式預設會自動讀取 Zepp App 個人資料中的年齡計算 `220 - age` 作為最大心率。
