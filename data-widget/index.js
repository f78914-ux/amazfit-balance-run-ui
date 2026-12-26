import {
  createWidget,
  deleteWidget,
  redraw,
  widget,
  align,
  prop,
  event,
  edit_widget_group_type,
  sport_data,
} from '@zos/ui'
import { HeartRate } from '@zos/sensor'
import { getProfile } from '@zos/user'
import { getSportData } from '@zos/app-access'
import { localStorage } from '@zos/storage'
import {
  SCREEN_SIZE,
  STORAGE_SLOTS_KEY,
  STORAGE_TARGET_KEY,
  DEFAULT_SLOT_CONFIG,
  TARGET_DISTANCES,
  DEFAULT_TARGET_KM,
  METRIC_CYCLE,
  METRIC_META,
  SLOT_EDIT_IDS,
  COLORS,
  HR_ZONES,
  LEFT_HR_ARC_SEGMENTS,
  RIGHT_DIST_ARC,
  getZoneByHr,
  formatTargetLabel,
} from './layout'

const DOUBLE_TAP_WINDOW_MS = 1200

DataWidget({
  state: {
    maxHr: 190,
    currentBpm: 164,
    currentDistKm: 0,
    targetKm: DEFAULT_TARGET_KM,
    hrSensor: null,
    hrCallback: null,
    distTimer: null,
    slotConfig: { ...DEFAULT_SLOT_CONFIG },
    // Left HR Arc widgets
    leftArcWidgets: [],
    leftArcLabel: null,
    lastZoneId: -1,
    // Right Target Distance Arc widgets
    rightFillArc: null,
    rightArcLabel: null,
    targetPillBg: null,
    targetPillText: null,
    // Double-tap anti-accidental-touch state
    lastSlotTapTime: {},
    lastTargetTapTime: 0,
    targetConfirmTimer: null,
    // Tracked widgets per data slot
    slotRecords: {
      hero: null,
      midLeft: null,
      midRight: null,
      botLeft: null,
      botRight: null,
    },
  },

  onInit() {
    this.loadSavedSettings()
    try {
      const profile = getProfile()
      if (profile && profile.age && profile.age > 10 && profile.age < 100) {
        this.state.maxHr = 220 - profile.age
      }
    } catch (e) {
      this.state.maxHr = 190
    }
  },

  loadSavedSettings() {
    try {
      const rawSlots = localStorage.getItem(STORAGE_SLOTS_KEY)
      if (rawSlots) {
        const parsed = JSON.parse(rawSlots)
        if (parsed && typeof parsed === 'object') {
          Object.keys(DEFAULT_SLOT_CONFIG).forEach((key) => {
            if (parsed[key] && (parsed[key] === 'NONE' || METRIC_META[parsed[key]])) {
              this.state.slotConfig[key] = parsed[key]
            }
          })
        }
      }
      const rawTarget = localStorage.getItem(STORAGE_TARGET_KEY)
      if (rawTarget) {
        const num = parseFloat(rawTarget)
        if (TARGET_DISTANCES.indexOf(num) !== -1) {
          this.state.targetKm = num
        }
      }
    } catch (e) {}
  },

  saveSlots() {
    try {
      localStorage.setItem(STORAGE_SLOTS_KEY, JSON.stringify(this.state.slotConfig))
    } catch (e) {}
  },

  saveTargetKm() {
    try {
      localStorage.setItem(STORAGE_TARGET_KEY, String(this.state.targetKm))
    } catch (e) {}
  },

  build() {
    this.drawBackground()
    this.drawLeftHrArc()
    this.drawRightDistArc()
    this.drawDividers()

    Object.keys(DEFAULT_SLOT_CONFIG).forEach((slotKey) => {
      this.renderSlot(slotKey)
    })

    this.drawBottomTargetPill()
    this.initHeartRateSensor()
    this.updateDistVisual(this.state.currentDistKm)
  },

  onResume() {
    this.startHeartRateUpdates()
    this.startDistancePolling()
  },

  onPause() {
    this.stopHeartRateUpdates()
    this.stopDistancePolling()
  },

  onDestroy() {
    this.stopHeartRateUpdates()
    this.stopDistancePolling()
    if (this.state.targetConfirmTimer) {
      clearTimeout(this.state.targetConfirmTimer)
      this.state.targetConfirmTimer = null
    }
  },

  drawBackground() {
    createWidget(widget.FILL_RECT, {
      x: 0,
      y: 0,
      w: SCREEN_SIZE,
      h: SCREEN_SIZE,
      color: COLORS.BG,
    })
  },

  drawLeftHrArc() {
    this.state.leftArcWidgets = LEFT_HR_ARC_SEGMENTS.map((seg, idx) => {
      const zone = HR_ZONES[idx]
      return createWidget(widget.ARC, {
        x: 12,
        y: 12,
        w: SCREEN_SIZE - 24,
        h: SCREEN_SIZE - 24,
        start_angle: seg.start,
        end_angle: seg.end,
        color: zone.dimColor,
        line_width: 9,
      })
    })

    this.state.leftArcLabel = createWidget(widget.TEXT, {
      x: 28,
      y: 368,
      w: 44,
      h: 24,
      text: 'Z4',
      text_size: 16,
      color: HR_ZONES[3].color,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
    })
  },

  drawRightDistArc() {
    // 固定底軌（1:30 到 4:30）
    createWidget(widget.ARC, {
      x: 12,
      y: 12,
      w: SCREEN_SIZE - 24,
      h: SCREEN_SIZE - 24,
      start_angle: RIGHT_DIST_ARC.TOP_ANGLE,
      end_angle: RIGHT_DIST_ARC.BOTTOM_ANGLE,
      color: COLORS.ARC_TRACK,
      line_width: 10,
    })

    // 動態填滿進度弧（由下 46° 往上爬至 -46°）
    this.state.rightFillArc = createWidget(widget.ARC, {
      x: 12,
      y: 12,
      w: SCREEN_SIZE - 24,
      h: SCREEN_SIZE - 24,
      start_angle: RIGHT_DIST_ARC.BOTTOM_ANGLE - 1,
      end_angle: RIGHT_DIST_ARC.BOTTOM_ANGLE,
      color: COLORS.ARC_TRACK,
      line_width: 12,
    })

    this.state.rightArcLabel = createWidget(widget.TEXT, {
      x: 404,
      y: 368,
      w: 54,
      h: 24,
      text: '0%',
      text_size: 15,
      color: COLORS.DIST_CYAN,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
    })
  },

  drawDividers() {
    createWidget(widget.FILL_RECT, { x: 64, y: 198, w: 352, h: 2, color: COLORS.DIVIDER })
    createWidget(widget.FILL_RECT, { x: 239, y: 206, w: 2, h: 94, color: COLORS.DIVIDER })
    createWidget(widget.FILL_RECT, { x: 76, y: 306, w: 328, h: 2, color: COLORS.DIVIDER })
    createWidget(widget.FILL_RECT, { x: 239, y: 314, w: 2, h: 86, color: COLORS.DIVIDER })
  },

  drawBottomTargetPill() {
    const box = { x: 132, y: 412, w: 216, h: 36 }
    this.state.targetPillBg = createWidget(widget.STROKE_RECT, {
      ...box,
      radius: 18,
      line_width: 2,
      color: COLORS.DIST_CYAN,
    })

    this.state.targetPillText = createWidget(widget.TEXT, {
      ...box,
      text: `目標 ${formatTargetLabel(this.state.targetKm)} · 0%`,
      text_size: 20,
      color: COLORS.DIST_CYAN,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
    })

    // 雙擊防誤觸點擊區
    const hit = createWidget(widget.TEXT, {
      x: 120,
      y: 406,
      w: 240,
      h: 48,
      text: '',
      text_size: 16,
      color: COLORS.BG,
    })
    hit.addEventListener(event.CLICK_UP, () => {
      this.handleTargetPillTap()
    })
  },

  handleTargetPillTap() {
    const now = Date.now()
    if (now - this.state.lastTargetTapTime <= DOUBLE_TAP_WINDOW_MS) {
      // 第二下點擊：正式切換目標距離並記憶
      this.state.lastTargetTapTime = 0
      if (this.state.targetConfirmTimer) {
        clearTimeout(this.state.targetConfirmTimer)
        this.state.targetConfirmTimer = null
      }
      const idx = TARGET_DISTANCES.indexOf(this.state.targetKm)
      this.state.targetKm = TARGET_DISTANCES[(idx + 1) % TARGET_DISTANCES.length]
      this.saveTargetKm()
      this.updateDistVisual(this.state.currentDistKm)
      try { redraw() } catch (e) {}
    } else {
      // 第一下點擊：提示再點一次防誤觸
      this.state.lastTargetTapTime = now
      if (this.state.targetPillText) {
        this.state.targetPillText.setProperty(prop.MORE, {
          text: '再點一次換目標',
          color: COLORS.TEXT_PRIMARY,
        })
      }
      if (this.state.targetConfirmTimer) clearTimeout(this.state.targetConfirmTimer)
      this.state.targetConfirmTimer = setTimeout(() => {
        this.state.lastTargetTapTime = 0
        this.state.targetConfirmTimer = null
        this.updateDistVisual(this.state.currentDistKm)
      }, DOUBLE_TAP_WINDOW_MS)
    }
  },

  handleSlotTap(slotKey) {
    const now = Date.now()
    const prev = this.state.lastSlotTapTime[slotKey] || 0
    if (now - prev <= DOUBLE_TAP_WINDOW_MS) {
      this.state.lastSlotTapTime[slotKey] = 0
      this.cycleSlot(slotKey)
    } else {
      this.state.lastSlotTapTime[slotKey] = now
    }
  },

  clearSlot(slotKey) {
    const rec = this.state.slotRecords[slotKey]
    if (!rec) return
    rec.all.forEach((w) => {
      try { deleteWidget(w) } catch (e) {}
    })
    this.state.slotRecords[slotKey] = null
  },

  cycleSlot(slotKey) {
    const cur = this.state.slotConfig[slotKey] || 'NONE'
    const idx = METRIC_CYCLE.indexOf(cur)
    const next = METRIC_CYCLE[(idx + 1) % METRIC_CYCLE.length]
    this.state.slotConfig[slotKey] = next
    this.saveSlots()
    this.renderSlot(slotKey)
    this.applyZoneToSlot(slotKey, getZoneByHr(this.state.currentBpm, this.state.maxHr))
    try { redraw() } catch (e) {}
  },

  addHitbox(rec, slotKey, box) {
    const hitbox = createWidget(widget.TEXT, {
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      text: '',
      text_size: 16,
      color: COLORS.BG,
    })
    hitbox.addEventListener(event.CLICK_UP, () => {
      this.handleSlotTap(slotKey)
    })
    rec.all.push(hitbox)
  },

  createValueWidget(rec, slotKey, metricKey, box, fontSize, defaultColor) {
    const meta = METRIC_META[metricKey]
    if (!meta) return

    const zone = getZoneByHr(this.state.currentBpm, this.state.maxHr)

    if (metricKey === 'HR_ZONE') {
      const txt = createWidget(widget.TEXT, {
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        text: zone.label,
        text_size: fontSize,
        color: zone.color,
        align_h: align.CENTER_H,
        align_v: align.CENTER_V,
      })
      rec.all.push(txt)
      rec.zoneTexts.push(txt)
      return
    }

    const metricIdx = Math.max(0, METRIC_CYCLE.indexOf(metricKey))
    const uniqueEditId = SLOT_EDIT_IDS[slotKey] * 100 + metricIdx + 1

    const w = createWidget(widget.SPORT_DATA, {
      edit_id: uniqueEditId,
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      category: edit_widget_group_type.SPORTS,
      default_type: sport_data[meta.sportKey],
      text_size: fontSize,
      text_color: metricKey === 'HR' ? zone.color : defaultColor,
      text_x: 0,
      text_y: 0,
      text_w: box.w,
      text_h: box.h,
      sub_text_visible: false,
      rect_visible: false,
      mock_data: meta.mock,
    })
    rec.all.push(w)
    if (metricKey === 'HR') {
      rec.hrValues.push(w)
    }
  },

  renderSlot(slotKey) {
    this.clearSlot(slotKey)
    const metricKey = this.state.slotConfig[slotKey]
    const rec = { all: [], hrValues: [], zoneTexts: [] }

    if (slotKey === 'hero') {
      // 最上面第一個數據（超大字體 84px，框高 108px，頂部 0~64px 留給系統時間）
      const hitBox = { x: 56, y: 66, w: 368, h: 128 }
      if (metricKey === 'NONE') {
        rec.all.push(createWidget(widget.TEXT, {
          ...hitBox, text: '雙擊切換指標', text_size: 20, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
      } else {
        const meta = METRIC_META[metricKey]
        rec.all.push(createWidget(widget.TEXT, {
          x: 110, y: 66, w: 260, h: 24, text: meta.label, text_size: 18,
          color: COLORS.TEXT_LABEL, align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
        this.createValueWidget(
          rec, slotKey, metricKey,
          { x: 56, y: 88, w: 368, h: 108 },
          metricKey === 'HR_ZONE' ? 48 : 84,
          COLORS.TEXT_PRIMARY
        )
      }
      this.addHitbox(rec, slotKey, hitBox)
    } else if (slotKey === 'midLeft' || slotKey === 'midRight') {
      // 中排左右（大字體 58px，框高 76px）
      const x = slotKey === 'midLeft' ? 54 : 246
      const w = 180
      const hitBox = { x, y: 204, w, h: 98 }
      if (metricKey === 'NONE') {
        rec.all.push(createWidget(widget.TEXT, {
          ...hitBox, text: '·', text_size: 24, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
      } else {
        const meta = METRIC_META[metricKey]
        rec.all.push(createWidget(widget.TEXT, {
          x, y: 204, w, h: 22, text: meta.shortLabel, text_size: 18,
          color: COLORS.TEXT_LABEL, align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
        this.createValueWidget(
          rec, slotKey, metricKey,
          { x, y: 226, w, h: 76 },
          metricKey === 'HR_ZONE' ? 30 : 58,
          COLORS.TEXT_PRIMARY
        )
      }
      this.addHitbox(rec, slotKey, hitBox)
    } else if (slotKey === 'botLeft' || slotKey === 'botRight') {
      // 下排左右（大字體 48px，框高 64px）
      const x = slotKey === 'botLeft' ? 72 : 246
      const w = 162
      const hitBox = { x, y: 312, w, h: 90 }
      if (metricKey === 'NONE') {
        rec.all.push(createWidget(widget.TEXT, {
          ...hitBox, text: '·', text_size: 24, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
      } else {
        const meta = METRIC_META[metricKey]
        rec.all.push(createWidget(widget.TEXT, {
          x, y: 312, w, h: 22, text: meta.shortLabel, text_size: 18,
          color: COLORS.TEXT_LABEL, align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
        this.createValueWidget(
          rec, slotKey, metricKey,
          { x, y: 336, w, h: 64 },
          metricKey === 'HR_ZONE' ? 26 : 48,
          COLORS.TEXT_PRIMARY
        )
      }
      this.addHitbox(rec, slotKey, hitBox)
    }

    this.state.slotRecords[slotKey] = rec
  },

  initHeartRateSensor() {
    try {
      this.state.hrSensor = new HeartRate()
      this.state.hrCallback = () => {
        const bpm = this.state.hrSensor.getCurrent()
        if (bpm > 0) {
          this.state.currentBpm = bpm
          this.updateHrZoneVisual(bpm)
        }
      }
      this.startHeartRateUpdates()
    } catch (e) {
      this.updateHrZoneVisual(this.state.currentBpm)
    }
  },

  startHeartRateUpdates() {
    if (!this.state.hrSensor || !this.state.hrCallback) return
    try {
      const current = this.state.hrSensor.getCurrent()
      if (current > 0) this.state.currentBpm = current
      this.updateHrZoneVisual(this.state.currentBpm)
      this.state.hrSensor.onCurrentChange(this.state.hrCallback)
    } catch (e) {}
  },

  stopHeartRateUpdates() {
    if (!this.state.hrSensor || !this.state.hrCallback) return
    try {
      this.state.hrSensor.offCurrentChange(this.state.hrCallback)
    } catch (e) {}
  },

  startDistancePolling() {
    this.pollDistanceOnce()
    if (this.state.distTimer) clearInterval(this.state.distTimer)
    this.state.distTimer = setInterval(() => {
      this.pollDistanceOnce()
    }, 2000)
  },

  stopDistancePolling() {
    if (this.state.distTimer) {
      clearInterval(this.state.distTimer)
      this.state.distTimer = null
    }
  },

  pollDistanceOnce() {
    try {
      getSportData({ type: 'distance' }, (res) => {
        if (res && res.code === 0 && res.data) {
          const arr = JSON.parse(res.data)
          if (Array.isArray(arr) && arr.length > 0) {
            const rawVal = arr[0].distance
            const parsed = parseFloat(rawVal)
            if (!isNaN(parsed) && parsed >= 0) {
              this.state.currentDistKm = parsed
              this.updateDistVisual(parsed)
            }
          }
        }
      })
    } catch (e) {}
  },

  updateDistVisual(distKm) {
    const target = this.state.targetKm || DEFAULT_TARGET_KM
    const rawPct = target > 0 ? distKm / target : 0
    const clamped = Math.max(0, Math.min(1, rawPct))
    const pctInt = Math.round(rawPct * 100)

    let color = COLORS.DIST_CYAN
    if (rawPct >= 1) color = COLORS.DIST_GOLD
    else if (rawPct >= 0.8) color = COLORS.DIST_GREEN

    if (this.state.rightFillArc) {
      if (clamped <= 0.01) {
        this.state.rightFillArc.setProperty(prop.MORE, {
          start_angle: RIGHT_DIST_ARC.BOTTOM_ANGLE - 1,
          end_angle: RIGHT_DIST_ARC.BOTTOM_ANGLE,
          color: COLORS.ARC_TRACK,
          line_width: 10,
        })
      } else {
        const startDeg = Math.round(RIGHT_DIST_ARC.BOTTOM_ANGLE - clamped * RIGHT_DIST_ARC.SPAN)
        this.state.rightFillArc.setProperty(prop.MORE, {
          start_angle: startDeg,
          end_angle: RIGHT_DIST_ARC.BOTTOM_ANGLE,
          color,
          line_width: rawPct >= 1 ? 14 : 12,
        })
      }
    }

    if (this.state.rightArcLabel) {
      this.state.rightArcLabel.setProperty(prop.MORE, {
        text: `${pctInt}%`,
        color,
      })
    }

    if (this.state.targetPillBg) {
      this.state.targetPillBg.setProperty(prop.MORE, { color })
    }
    if (this.state.targetPillText && !this.state.targetConfirmTimer) {
      const label = formatTargetLabel(target)
      this.state.targetPillText.setProperty(prop.MORE, {
        text: rawPct >= 1 ? `達標 ${label}!` : `目標 ${label} · ${pctInt}%`,
        color,
      })
    }
  },

  applyZoneToSlot(slotKey, zone) {
    const rec = this.state.slotRecords[slotKey]
    if (!rec) return
    rec.hrValues.forEach((w) => {
      w.setProperty(prop.MORE, { text_color: zone.color })
    })
    rec.zoneTexts.forEach((w) => {
      w.setProperty(prop.MORE, { text: zone.label, color: zone.color })
    })
  },

  updateHrZoneVisual(bpm) {
    const zone = getZoneByHr(bpm, this.state.maxHr)
    if (zone.id === this.state.lastZoneId) return
    this.state.lastZoneId = zone.id

    this.state.leftArcWidgets.forEach((arc, idx) => {
      const z = HR_ZONES[idx]
      const isCurrent = z.id === zone.id
      const isPassed = z.id < zone.id
      arc.setProperty(prop.MORE, {
        color: isCurrent ? z.color : (isPassed ? z.passedColor : z.dimColor),
        line_width: isCurrent ? 14 : 9,
      })
    })

    if (this.state.leftArcLabel) {
      this.state.leftArcLabel.setProperty(prop.MORE, {
        text: zone.short,
        color: zone.color,
      })
    }

    Object.keys(this.state.slotRecords).forEach((slotKey) => {
      this.applyZoneToSlot(slotKey, zone)
    })
  },
})
