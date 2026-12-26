/**
 * 華米 Amazfit Balance (480×480 圓形 AMOLED) 專業跑步介面配置
 * 預設針對「左手配戴」與「防頂部通知遮擋現在時間」最佳化，並同屏顯示全部 7 項指標：
 *   頂部弧形：5 段心率區間光條
 *   頂部列　：步數 (STRIDE_COUNT)
 *   中央主區：即時配速 (PACE)
 *   中排左右：即時心率+色條 (HR) ｜ 平均配速 (PACE_AVG)
 *   下排左右：總距離 (DISTANCE_TOTAL) ｜ 總時間 (DURATION_NET)
 *   底部膠囊：現在時間 (OTHER_CUR_TIME) — 不受頂部來訊通知遮擋
 */

export const SCREEN_SIZE = 480

/** 是否顯示頂部 5 段心率區間弧形光條 */
export const SHOW_TOP_HR_ARC = true

/**
 * 7 個區塊自由排列設定
 * 可填入的值：
 *   'PACE'           即時配速
 *   'PACE_AVG'       平均配速
 *   'PACE_CUR_AVG'   單圈配速
 *   'HR'             即時心率 (自動依心率區間變色 + 5段色條)
 *   'HR_ZONE'        心率區間名稱 (Z1~Z5)
 *   'DISTANCE_TOTAL' 總距離
 *   'DURATION_NET'   總時間
 *   'OTHER_CUR_TIME' 現在時間
 *   'STRIDE_COUNT'   步數 (本次運動步數)
 *   'STRIDE_FREQ'    步頻 (SPM)
 *   'NONE'           不顯示
 */
export const SLOT_CONFIG = {
  top: 'STRIDE_COUNT',
  hero: 'PACE',
  midLeft: 'HR',
  midRight: 'PACE_AVG',
  botLeft: 'DISTANCE_TOTAL',
  botRight: 'DURATION_NET',
  bottom: 'OTHER_CUR_TIME',
}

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
}

export const COLORS = {
  BG: 0x000000,
  TEXT_PRIMARY: 0xffffff,
  TEXT_TIME: 0xe5e7eb,
  TEXT_LABEL: 0x9ca3af,
  DIVIDER: 0x27272a,
}

/**
 * 5 段心率區間設定（依最大心率百分比自動切分）
 */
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
