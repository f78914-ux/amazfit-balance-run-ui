/**
 * 華米 Amazfit Balance (480×480 圓形 AMOLED) 專業跑步介面 v1.1.0 配置
 * 支援在手錶上直接點擊任意區塊輪播切換指標，並透過 LocalStorage 自動記憶設定。
 */

export const SCREEN_SIZE = 480
export const STORAGE_KEY = 'balance_run_ui_slots_v1'

/** 是否顯示頂部 5 段心率區間弧形光條 */
export const SHOW_TOP_HR_ARC = true

/** 預設 7 個區塊排列（首次開啟使用，之後以手錶點擊儲存的設定為準） */
export const DEFAULT_SLOT_CONFIG = {
  top: 'STRIDE_COUNT',
  hero: 'PACE',
  midLeft: 'HR',
  midRight: 'PACE_AVG',
  botLeft: 'DISTANCE_TOTAL',
  botRight: 'DURATION_NET',
  bottom: 'OTHER_CUR_TIME',
}

/** 各區塊點擊時輪播的指標順序 */
export const METRIC_CYCLE = [
  'PACE',
  'PACE_AVG',
  'PACE_CUR_AVG',
  'HR',
  'HR_ZONE',
  'DISTANCE_TOTAL',
  'DURATION_NET',
  'OTHER_CUR_TIME',
  'STRIDE_COUNT',
  'STRIDE_FREQ',
  'CONSUME',
  'NONE',
]

export const METRIC_META = {
  PACE:           { label: '即時配速 /KM', shortLabel: '即時配速', sportKey: 'PACE',           mock: "4'52\"" },
  PACE_AVG:       { label: '平均配速 /KM', shortLabel: '平均配速', sportKey: 'PACE_AVG',       mock: "5'04\"" },
  PACE_CUR_AVG:   { label: '單圈配速 /KM', shortLabel: '單圈配速', sportKey: 'PACE_CUR_AVG',   mock: "4'48\"" },
  HR:             { label: '心率 BPM',     shortLabel: '心率 BPM', sportKey: 'HR',             mock: '164' },
  HR_ZONE:        { label: '心率區間',     shortLabel: '心率區間', sportKey: null,             mock: 'Z4 乳酸閾值' },
  DISTANCE_TOTAL: { label: '距離 KM',      shortLabel: '距離 KM',  sportKey: 'DISTANCE_TOTAL', mock: '10.42' },
  DURATION_NET:   { label: '總時間',       shortLabel: '總時間',   sportKey: 'DURATION_NET',   mock: '52:48' },
  OTHER_CUR_TIME: { label: '現在時間',     shortLabel: '現在時間', sportKey: 'OTHER_CUR_TIME', mock: '07:42' },
  STRIDE_COUNT:   { label: '步數 STEPS',   shortLabel: '步數',     sportKey: 'STRIDE_COUNT',   mock: '12480' },
  STRIDE_FREQ:    { label: '步頻 SPM',     shortLabel: '步頻 SPM', sportKey: 'STRIDE_FREQ',    mock: '178' },
  CONSUME:        { label: '卡路里 KCAL',  shortLabel: '卡路里',   sportKey: 'CONSUME',        mock: '642' },
}

export const SLOT_EDIT_IDS = {
  top: 1,
  hero: 2,
  midLeft: 3,
  midRight: 4,
  botLeft: 5,
  botRight: 6,
  bottom: 7,
}

export const COLORS = {
  BG: 0x000000,
  TEXT_PRIMARY: 0xffffff,
  TEXT_TIME: 0xe5e7eb,
  TEXT_LABEL: 0x9ca3af,
  TEXT_MUTED: 0x3f3f46,
  DIVIDER: 0x27272a,
}

export const HR_ZONES = [
  { id: 1, label: 'Z1 熱身恢復', maxPct: 0.60, color: 0x94a3b8, dimColor: 0x262c34 },
  { id: 2, label: 'Z2 燃脂慢跑', maxPct: 0.70, color: 0x38bdf8, dimColor: 0x103142 },
  { id: 3, label: 'Z3 有氧耐力', maxPct: 0.80, color: 0x4ade80, dimColor: 0x123822 },
  { id: 4, label: 'Z4 乳酸閾值', maxPct: 0.90, color: 0xfbbf24, dimColor: 0x42320a },
  { id: 5, label: 'Z5 無氧極限', maxPct: 2.00, color: 0xf87171, dimColor: 0x421d1d },
]

export const TOP_ARC_SEGMENTS = [
  { start: -56, end: -37 },
  { start: -33, end: -14 },
  { start: -10, end: 9 },
  { start: 13, end: 32 },
  { start: 36, end: 55 },
]

export function getZoneByHr(bpm, maxHr = 190) {
  if (!bpm || bpm <= 0) return HR_ZONES[0]
  const pct = bpm / maxHr
  for (let i = 0; i < HR_ZONES.length; i++) {
    if (pct < HR_ZONES[i].maxPct) {
      return HR_ZONES[i]
    }
  }
  return HR_ZONES[HR_ZONES.length - 1]
}
