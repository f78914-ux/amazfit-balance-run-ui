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
import { localStorage } from '@zos/storage'
import {
  SCREEN_SIZE,
  STORAGE_KEY,
  SHOW_TOP_HR_ARC,
  DEFAULT_SLOT_CONFIG,
  METRIC_CYCLE,
  METRIC_META,
  SLOT_EDIT_IDS,
  COLORS,
  HR_ZONES,
  TOP_ARC_SEGMENTS,
  getZoneByHr,
} from './layout'

DataWidget({
  state: {
    maxHr: 190,
    currentBpm: 164,
    hrSensor: null,
    hrCallback: null,
    slotConfig: { ...DEFAULT_SLOT_CONFIG },
    arcWidgets: [],
    // Per-slot tracked widgets so tapping a slot cleanly rebuilds only that slot
    slotRecords: {
      top: null,
      hero: null,
      midLeft: null,
      midRight: null,
      botLeft: null,
      botRight: null,
      bottom: null,
    },
    lastZoneId: -1,
  },

  onInit() {
    this.loadSavedSlots()
    try {
      const profile = getProfile()
      if (profile && profile.age && profile.age > 10 && profile.age < 100) {
        this.state.maxHr = 220 - profile.age
      }
    } catch (e) {
      this.state.maxHr = 190
    }
  },

  loadSavedSlots() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && typeof parsed === 'object') {
          Object.keys(DEFAULT_SLOT_CONFIG).forEach((key) => {
            if (parsed[key] && (parsed[key] === 'NONE' || METRIC_META[parsed[key]])) {
              this.state.slotConfig[key] = parsed[key]
            }
          })
        }
      }
    } catch (e) {}
  },

  saveSlots() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state.slotConfig))
    } catch (e) {}
  },

  build() {
    this.drawBackground()
    if (SHOW_TOP_HR_ARC) {
      this.drawTopHrArc()
    }
    this.drawDividers()

    Object.keys(DEFAULT_SLOT_CONFIG).forEach((slotKey) => {
      this.renderSlot(slotKey)
    })

    this.initHeartRateSensor()
  },

  onResume() {
    this.startHeartRateUpdates()
  },

  onPause() {
    this.stopHeartRateUpdates()
  },

  onDestroy() {
    this.stopHeartRateUpdates()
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

  drawTopHrArc() {
    this.state.arcWidgets = TOP_ARC_SEGMENTS.map((seg, idx) => {
      const zone = HR_ZONES[idx]
      return createWidget(widget.ARC, {
        x: 12,
        y: 12,
        w: SCREEN_SIZE - 24,
        h: SCREEN_SIZE - 24,
        start_angle: seg.start,
        end_angle: seg.end,
        color: zone.dimColor,
        line_width: 8,
      })
    })
  },

  drawDividers() {
    createWidget(widget.FILL_RECT, { x: 36, y: 204, w: 408, h: 2, color: COLORS.DIVIDER })
    createWidget(widget.FILL_RECT, { x: 239, y: 214, w: 2, h: 100, color: COLORS.DIVIDER })
    createWidget(widget.FILL_RECT, { x: 56, y: 324, w: 368, h: 2, color: COLORS.DIVIDER })
    createWidget(widget.FILL_RECT, { x: 239, y: 334, w: 2, h: 74, color: COLORS.DIVIDER })
  },

  clearSlot(slotKey) {
    const rec = this.state.slotRecords[slotKey]
    if (!rec) return
    rec.all.forEach((w) => {
      try {
        deleteWidget(w)
      } catch (e) {}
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
    try {
      redraw()
    } catch (e) {}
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
      this.cycleSlot(slotKey)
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

    // 每個 (區塊 × 指標) 使用獨立唯一的 edit_id，避免 Zepp OS 快取舊指標綁定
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

  createMiniHrBar(rec, cx, y) {
    const zone = getZoneByHr(this.state.currentBpm, this.state.maxHr)
    const barW = 22
    const gap = 5
    const totalW = 5 * barW + 4 * gap
    const startX = Math.round(cx - totalW / 2)
    const bars = HR_ZONES.map((z, idx) => {
      const isActive = z.id === zone.id
      const bar = createWidget(widget.FILL_RECT, {
        x: startX + idx * (barW + gap),
        y: isActive ? y - 1 : y,
        w: barW,
        h: isActive ? 8 : 5,
        radius: 3,
        color: isActive ? z.color : z.dimColor,
      })
      rec.all.push(bar)
      return bar
    })
    rec.miniBarGroups.push({ baseY: y, bars })
  },

  renderSlot(slotKey) {
    this.clearSlot(slotKey)
    const metricKey = this.state.slotConfig[slotKey]
    const rec = {
      all: [],
      hrValues: [],
      zoneTexts: [],
      zoneStrokes: [],
      miniBarGroups: [],
    }
    const zone = getZoneByHr(this.state.currentBpm, this.state.maxHr)

    if (slotKey === 'top') {
      const box = { x: 130, y: 34, w: 220, h: 42 }
      if (metricKey === 'NONE') {
        const hint = createWidget(widget.TEXT, {
          ...box, text: '·', text_size: 20, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        })
        rec.all.push(hint)
      } else {
        this.createValueWidget(rec, slotKey, metricKey, box, metricKey === 'HR_ZONE' ? 22 : 26, COLORS.TEXT_TIME)
      }
      this.addHitbox(rec, slotKey, { x: 120, y: 26, w: 240, h: 52 })
    } else if (slotKey === 'hero') {
      const hitBox = { x: 46, y: 80, w: 388, h: 120 }
      if (metricKey === 'NONE') {
        const hint = createWidget(widget.TEXT, {
          ...hitBox, text: '點擊切換指標', text_size: 20, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        })
        rec.all.push(hint)
      } else {
        const meta = METRIC_META[metricKey]
        rec.all.push(createWidget(widget.TEXT, {
          x: 110, y: 80, w: 260, h: 24, text: meta.label, text_size: 18,
          color: COLORS.TEXT_LABEL, align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
        this.createValueWidget(
          rec, slotKey, metricKey,
          { x: 46, y: 102, w: 388, h: 98 },
          metricKey === 'HR_ZONE' ? 42 : 72,
          COLORS.TEXT_PRIMARY
        )
        if (metricKey === 'HR') this.createMiniHrBar(rec, 240, 194)
      }
      this.addHitbox(rec, slotKey, hitBox)
    } else if (slotKey === 'midLeft' || slotKey === 'midRight') {
      const x = slotKey === 'midLeft' ? 36 : 248
      const w = slotKey === 'midLeft' ? 192 : 200
      const cx = slotKey === 'midLeft' ? 132 : 348
      const hitBox = { x, y: 210, w, h: 108 }
      if (metricKey === 'NONE') {
        const hint = createWidget(widget.TEXT, {
          ...hitBox, text: '·', text_size: 24, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        })
        rec.all.push(hint)
      } else {
        const meta = METRIC_META[metricKey]
        rec.all.push(createWidget(widget.TEXT, {
          x, y: 212, w, h: 24, text: meta.shortLabel, text_size: 18,
          color: COLORS.TEXT_LABEL, align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
        this.createValueWidget(
          rec, slotKey, metricKey,
          { x, y: 236, w, h: 68 },
          metricKey === 'HR_ZONE' ? 26 : 50,
          COLORS.TEXT_PRIMARY
        )
        if (metricKey === 'HR') this.createMiniHrBar(rec, cx, 306)
      }
      this.addHitbox(rec, slotKey, hitBox)
    } else if (slotKey === 'botLeft' || slotKey === 'botRight') {
      const x = slotKey === 'botLeft' ? 72 : 248
      const w = 160
      const hitBox = { x, y: 328, w, h: 86 }
      if (metricKey === 'NONE') {
        const hint = createWidget(widget.TEXT, {
          ...hitBox, text: '·', text_size: 24, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        })
        rec.all.push(hint)
      } else {
        const meta = METRIC_META[metricKey]
        rec.all.push(createWidget(widget.TEXT, {
          x, y: 330, w, h: 24, text: meta.shortLabel, text_size: 18,
          color: COLORS.TEXT_LABEL, align_h: align.CENTER_H, align_v: align.CENTER_V,
        }))
        this.createValueWidget(
          rec, slotKey, metricKey,
          { x, y: 356, w, h: 54 },
          metricKey === 'HR_ZONE' ? 22 : 40,
          COLORS.TEXT_PRIMARY
        )
      }
      this.addHitbox(rec, slotKey, hitBox)
    } else if (slotKey === 'bottom') {
      const box = { x: 150, y: 422, w: 180, h: 34 }
      if (metricKey === 'NONE') {
        const hint = createWidget(widget.TEXT, {
          ...box, text: '·', text_size: 20, color: COLORS.TEXT_MUTED,
          align_h: align.CENTER_H, align_v: align.CENTER_V,
        })
        rec.all.push(hint)
      } else {
        const isZone = metricKey === 'HR_ZONE' || metricKey === 'HR'
        const strokeColor = isZone ? zone.color : COLORS.TEXT_TIME
        const pillBg = createWidget(widget.STROKE_RECT, {
          ...box, radius: 17, line_width: 2, color: strokeColor,
        })
        rec.all.push(pillBg)
        if (isZone) rec.zoneStrokes.push(pillBg)
        this.createValueWidget(rec, slotKey, metricKey, box, 20, COLORS.TEXT_TIME)
      }
      this.addHitbox(rec, slotKey, { x: 136, y: 416, w: 208, h: 46 })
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

  applyZoneToSlot(slotKey, zone) {
    const rec = this.state.slotRecords[slotKey]
    if (!rec) return
    rec.hrValues.forEach((w) => {
      w.setProperty(prop.MORE, { text_color: zone.color })
    })
    rec.zoneStrokes.forEach((w) => {
      w.setProperty(prop.MORE, { color: zone.color })
    })
    rec.zoneTexts.forEach((w) => {
      w.setProperty(prop.MORE, { text: zone.label, color: zone.color })
    })
    rec.miniBarGroups.forEach(({ baseY, bars }) => {
      bars.forEach((bar, idx) => {
        const z = HR_ZONES[idx]
        const isActive = z.id === zone.id
        bar.setProperty(prop.MORE, {
          color: isActive ? z.color : z.dimColor,
          y: isActive ? baseY - 1 : baseY,
          h: isActive ? 8 : 5,
        })
      })
    })
  },

  updateHrZoneVisual(bpm) {
    const zone = getZoneByHr(bpm, this.state.maxHr)
    if (zone.id === this.state.lastZoneId) return
    this.state.lastZoneId = zone.id

    this.state.arcWidgets.forEach((arc, idx) => {
      const z = HR_ZONES[idx]
      const isActive = z.id === zone.id
      arc.setProperty(prop.MORE, {
        color: isActive ? z.color : z.dimColor,
        line_width: isActive ? 12 : 7,
      })
    })

    Object.keys(this.state.slotRecords).forEach((slotKey) => {
      this.applyZoneToSlot(slotKey, zone)
    })
  },
})
