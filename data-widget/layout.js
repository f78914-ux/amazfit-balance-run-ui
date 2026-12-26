/**
 * 華米 Amazfit Balance (480×480 圓形 AMOLED) 雙側弧形大字體跑步介面 v1.2.0
 * - 頂部 0~64px 完整保留給系統原生時間與電量列
 * - 左側弧形（7:30 → 10:30，Zepp OS 134° → 226°）：5 段心率區間由下往上攀升
 * - 右側弧形（4:30 → 1:30，Zepp OS 46° → -46°）：目標距離進度由下往上填滿
 * - 雙擊防誤觸：所有數據格與底部目標距離按鈕皆需「連點兩下」才切換
 */

export const SCREEN_SIZE = 480
export const STORAGE_SLOTS_KEY = 'balance_run_ui_v2_slots'
export const STORAGE_TARGET_KEY = 'balance_run_ui_v2_target_km'

/** 預設 5 格大字配置 */
export const DEFAULT_SLOT_CONFIG = {
  hero: 'DISTANCE_TOTAL',   // 最上面第一個數據：總距離
  midLeft: 'HR',            // 左邊第一個：心率
  midRight: 'PACE',         // 右邊第一個：即時配速
  botLeft: 'STRIDE_FREQ',   // 左邊第二個：步頻
  botRight: 'STRIDE_COUNT', // 右邊第二個：步數
}

/** 底部目標距離可切換選項（單位：公里） */
export const TARGET_DISTANCES = [3, 5, 10, 15, 21.1, 42.2]
export const DEFAULT_TARGET_KM = 10

/** 各數據格雙擊時輪播的指標順序 */
export const METRIC_CYCLE = [
  'DISTANCE_TOTAL',
  'PACE',
  'PACE_AVG',
  'PACE_CUR_AVG',
  'HR',
  'HR_ZONE',
  'STRIDE_FREQ',
  'STRIDE_COUNT',
  'DURATION_NET',
  'CONSUME',
  'NONE',
]

export const METRIC_META = {
  DISTANCE_TOTAL: { label: '距離 KM',      shortLabel: '距離 KM',  sportKey: 'DISTANCE_TOTAL', mock: '6.42' },
  PACE:           { label: '即時配速 /KM', shortLabel: '即時配速', sportKey: 'PACE',           mock: "4'52\"" },
  PACE_AVG:       { label: '平均配速 /KM', shortLabel: '平均配速', sportKey: 'PACE_AVG',       mock: "5'04\"" },
  PACE_CUR_AVG:   { label: '單圈配速 /KM', shortLabel: '單圈配速', sportKey: 'PACE_CUR_AVG',   mock: "4'48\"" },
  HR:             { label: '心率 BPM',     shortLabel: '心率 BPM', sportKey: 'HR',             mock: '164' },
  HR_ZONE:        { label: '心率區間',     shortLabel: '心率區間', sportKey: null,             mock: 'Z4 閾值' },
  STRIDE_FREQ:    { label: '步頻 SPM',     shortLabel: '步頻 SPM', sportKey: 'STRIDE_FREQ',    mock: '178' },
  STRIDE_COUNT:   { label: '步數',         shortLabel: '步數',     sportKey: 'STRIDE_COUNT',   mock: '7840' },
  DURATION_NET:   { label: '總時間',       shortLabel: '總時間',   sportKey: 'DURATION_NET',   mock: '32:18' },
  CONSUME:        { label: '卡路里 KCAL',  shortLabel: '卡路里',   sportKey: 'CONSUME',        mock: '432' },
}

export const SLOT_EDIT_IDS = {
  hero: 1,
  midLeft: 2,
  midRight: 3,
  botLeft: 4,
  botRight: 5,
}

export const COLORS = {
  BG: 0x000000,
  TEXT_PRIMARY: 0xffffff,
  TEXT_LABEL: 0x9ca3af,
  TEXT_MUTED: 0x3f3f46,
  DIVIDER: 0x27272a,
  ARC_TRACK: 0x27272a,
  DIST_CYAN: 0x38bdf8,
  DIST_GREEN: 0x4ade80,
  DIST_GOLD: 0xfacc15,
}

export const HR_ZONES = [
  { id: 1, short: 'Z1', label: 'Z1 熱身', maxPct: 0.60, color: 0x94a3b8, passedColor: 0x475569, dimColor: 0x1e2228 },
  { id: 2, short: 'Z2', label: 'Z2 燃脂', maxPct: 0.70, color: 0x38bdf8, passedColor: 0x1d688a, dimColor: 0x102836 },
  { id: 3, short: 'Z3', label: 'Z3 有氧', maxPct: 0.80, color: 0x4ade80, passedColor: 0x247342, dimColor: 0x102c1b },
  { id: 4, short: 'Z4', label: 'Z4 閾值', maxPct: 0.90, color: 0xfbbf24, passedColor: 0x856312, dimColor: 0x332608 },
  { id: 5, short: 'Z5', label: 'Z5 極限', maxPct: 2.00, color: 0xf87171, passedColor: 0x823737, dimColor: 0x331616 },
]

/**
 * Zepp OS widget.ARC 角度系統：0° = 3 點鐘方向，順時針遞增
 * 左側心率條：從 7:30 (134°) 順時針往上到 10:30 (226°)，共 5 段
 */
export const LEFT_HR_ARC_SEGMENTS = [
  { start: 134, end: 149 }, // Z1 (最下)
  { start: 153, end: 168 }, // Z2
  { start: 172, end: 188 }, // Z3 (9點鐘正左)
  { start: 192, end: 207 }, // Z4
  { start: 211, end: 226 }, // Z5 (最上)
]

/**
 * 右側目標距離進度條：1:30 (-46°) 到 4:30 (+46°)
 * 進度由下 (+46°) 往上填滿至 (-46°)
 */
export const RIGHT_DIST_ARC = {
  TOP_ANGLE: -46,
  BOTTOM_ANGLE: 46,
  SPAN: 92,
}

export function getZoneByHr(bpm, maxHr = 190) {
  if (!bpm || bpm <= 0) return HR_ZONES[0]
  const pct = bpm / maxHr
  for (let i = 0; i < HR_ZONES.length; i++) {
    if (pct < HR_ZONES[i].maxPct) return HR_ZONES[i]
  }
  return HR_ZONES[HR_ZONES.length - 1]
}

export function formatTargetLabel(km) {
  if (km === 21.1) return '半馬'
  if (km === 42.2) return '全馬'
  return `${km}K`
}
