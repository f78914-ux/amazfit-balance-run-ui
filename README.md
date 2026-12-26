# 華米 Amazfit Balance 專業跑步介面（Zepp OS 運動擴展）

專為 **Amazfit Balance（480×480 圓形 AMOLED，Zepp OS 3.6+ / 4.0）** 打造的高對比大字體專業跑步介面，針對**左手配戴**與**防來訊遮擋現在時間**最佳化。

---

## 📲 掃描 QR Code 直接安裝到手錶

請使用手機 **Zepp App 開發者模式** 掃描下方 QR Code，即可直接下載安裝至 **Amazfit Balance**（涵蓋台灣／國際／陸版 `8519936` / `8519937` / `8519939`）：

<p align="center">
  <img src="docs/install-qr.png" alt="Amazfit Balance Running UI Install QR Code" width="280" />
</p>

`zpkd1://raw.githubusercontent.com/f78914-ux/amazfit-balance-run-ui/main/dist/amazfit-balance-run-ui-preview.zpk`

### 安裝與啟用步驟
1. **開啟 Zepp App 開發者模式**（已開過可跳過）：手機打開 **Zepp App** → **我的** → **設定** → **關於**，連點 **Zepp 圖示 7 次**。
2. **掃描安裝**：進入 **我的** → **Amazfit Balance** → **開發者模式** → **小程序** → 右上角 **「＋」掃描**，對準上方 QR Code 掃描安裝。
3. **在手錶跑步模式中啟用**（重要！運動擴展整合在原生跑步內，不會出現在一般 App 列表）：
   - 在手錶打開 **運動** → **戶外跑**（或跑步機／越野跑／操場跑圈）。
   - 點擊右下角 **設定（齒輪）** → **更多** → **運動擴展（Workout Extensions）**。
   - 勾選「**專業跑步頁**」，開始跑步後上下滑動即可切換至此高對比介面！

> 若遇到 Zepp App 版本限制無法直接下載外部 `zpkd1://` 連結，也可下載本專案後於電腦執行 `npm i -g @zeppos/zeus-cli && zeus preview -t balance` 產生官方即時預覽 QR Code 安裝。

---

## 🏃‍♂️ 單頁 7 格同屏介面（免滑動切換）
- **頂部弧形**：5 段心率區間光條（Z1–Z5 即時亮起）
- **頂部列**：**步數**（`STRIDE_COUNT`）
- **中央超大主區（86px）**：**即時配速**（`PACE`）
- **中排左右**：**即時心率＋5 段色條**（`HR`）｜**平均配速**（`PACE_AVG`）
- **下排左右**：**總距離**（`DISTANCE_TOTAL`）｜**總時間**（`DURATION_NET`）
- **底部膠囊**：**現在時間**（`OTHER_CUR_TIME`）— 放在最下方，收到 LINE／簡訊通知時不會被頂部橫幅遮住

## ⚙️ 自由自訂排列與最大心率
- 打開 `data-widget/layout.js` 修改 `SLOT_CONFIG` 即可自由互換 7 個區塊的指標（支援即時配速、平均配速、單圈配速、心率、心率區間、距離、總時間、現在時間、步數、步頻）。
- 程式預設會自動讀取 Zepp App 個人資料中的年齡計算 `220 - age` 作為最大心率，也可於 `data-widget/layout.js` 調整 `HR_ZONES` 百分比門檻與顏色。
