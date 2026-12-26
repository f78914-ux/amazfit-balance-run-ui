# 華米 Amazfit Balance 專業跑步介面 v1.1.1（Zepp OS 運動擴展）

專為 **Amazfit Balance（480×480 圓形 AMOLED，Zepp OS 3.6+ / 4.0）** 打造的高對比大字體專業跑步介面，針對**左手配戴**與**防來訊遮擋現在時間**最佳化，並支援**直接在手錶上點擊任意區塊切換指標**且自動記憶！

---

## 📲 掃描 QR Code 直接安裝 / 覆蓋升級（v1.1.1）

請使用手機 **Zepp App 開發者模式** 掃描下方 QR Code，即可直接下載安裝或覆蓋升級至 **Amazfit Balance**（涵蓋台灣／國際／陸版 `8519936` / `8519937` / `8519939`）：

<p align="center">
  <img src="docs/install-qr.png" alt="Amazfit Balance Running UI v1.1.1 Install QR Code" width="280" />
</p>

`zpkd1://raw.githubusercontent.com/f78914-ux/amazfit-balance-run-ui/main/dist/amazfit-balance-run-ui-preview-v1.1.1.zpk`

### 安裝與啟用步驟
1. 手機打開 **Zepp App** → **我的** → **Amazfit Balance** → **開發者模式** → **小程序** → 右上角 **「＋」掃描** 上方 QR Code 即可覆蓋更新至 v1.1.0。
2. 在手錶打開 **運動** → **戶外跑**（或跑步機／越野跑／操場跑圈）→ 右下角 **設定（齒輪）** → **更多** → **運動擴展** → 勾選「**專業跑步頁**」。

---

## 👆 v1.1.0 新功能：在手錶上直接點擊切換各格數據
進入跑步後的「專業跑步頁」，**點一下 7 個區塊中的任何一格**，就能即時輪播切換該格要顯示的指標，並**自動寫入手錶記憶（`LocalStorage`）**，下次跑步依然保留你的專屬排版！

每格皆可自由切換以下 12 種狀態：
1. **即時配速**（`PACE`）
2. **平均配速**（`PACE_AVG`）
3. **單圈配速**（`PACE_CUR_AVG`）
4. **即時心率＋5 段色條**（`HR`）
5. **心率區間名稱 Z1–Z5**（`HR_ZONE`）
6. **總距離 KM**（`DISTANCE_TOTAL`）
7. **總時間**（`DURATION_NET`）
8. **現在時間**（`OTHER_CUR_TIME`）
9. **步數**（`STRIDE_COUNT`）
10. **步頻 SPM**（`STRIDE_FREQ`）
11. **卡路里 KCAL**（`CONSUME`）
12. **不顯示**（顯示極小暗點，再點一下即可叫回指標）

### 預設 7 格同屏配置
- **頂部弧形**：5 段心率區間光條（Z1–Z5 即時亮起）
- **頂部列**：步數
- **中央超大主區（84px）**：即時配速
- **中排左右**：即時心率＋5 段色條 ｜ 平均配速
- **下排左右**：總距離 ｜ 總時間
- **底部膠囊**：現在時間（不受頂部來訊橫幅遮擋）
