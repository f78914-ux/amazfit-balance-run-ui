import {
  createWidget,
  widget,
  align,
  prop,
  edit_widget_group_type,
  sport_data,
} from '@zos/ui'
import { HeartRate } from '@zos/sensor'
import { getProfile } from '@zos/user'
import {
  SCREEN_SIZE,
  SHOW_TOP_HR_ARC,
  SLOT_CONFIG,
  METRIC_META,
  COLORS,
  HR_ZONES,
  TOP_ARC_SEGMENTS,
  getZoneByHr,
} from './layout'

DataWidget({
  state: {
    maxHr: 190,
    hrSensor: null,
    hrCallback: null,
    nextEditId: 1,
    arcWidgets: [],
    miniBarGroups: [],
    hrColorWidgets: [],
    zoneTextWidgets: [],
    zoneStrokeWidgets: [],
    lastZoneId: -1,
  },

  onInit() {
    try {
      const profile = getProfile()
      if (profile && profile.age && profile.age > 10 && profile.age < 100) {
        this.state.maxHr = 220 - profile.age
      }
    } catch (e) {
      this.state.maxHr = 190
    }
  },

  build() {
    this.drawBackground()
    if (SHOW_TOP_HR_ARC) {
      this.drawTopHrArc()
    }
    this.drawDividers()

    // 依 SLOT_CONFIG 動態渲染 7 個可自訂區塊
    this.renderTopSlot(SLOT_CONFIG.top)
    this.renderHeroSlot(SLOT_CONFIG.hero)
    this.renderMidSlot(SLOT_CONFIG.midLeft, 36, 192, 132)
    this.renderMidSlot(SLOT_CONFIG.midRight, 248, 200, 348)
    this.renderBotSlot(SLOT_CONFIG.botLeft, 72, 160)
    this.renderBotSlot(SLOT_CONFIG.botRight, 248, 160)
    this.renderBottomPillSlot(SLOT_CONFIG.bottom)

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

  createMetricValueWidget(metricKey, box, fontSize, defaultColor) {
    const meta = METRIC_META[metricKey]
    if (!meta) return null

    if (metricKey === 'HR_ZONE') {
      const txt = createWidget(widget.TEXT, {
        x: box.x,
        y: box.y,
        w: box.w,
        h: box.h,
        text: meta.mock,
        text_size: fontSize,
        color: HR_ZONES[3].color,
        align_h: align.CENTER_H,
        align_v: align.CENTER_V,
      })
      this.state.zoneTextWidgets.push(txt)
      return txt
    }

    const w = createWidget(widget.SPORT_DATA, {
      edit_id: this.state.nextEditId++,
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      category: edit_widget_group_type.SPORTS,
      default_type: sport_data[meta.sportKey],
      text_size: fontSize,
      text_color: metricKey === 'HR' ? HR_ZONES[3].color : defaultColor,
      text_x: 0,
      text_y: 0,
      text_w: box.w,
      text_h: box.h,
      sub_text_visible: false,
      rect_visible: false,
      mock_data: meta.mock,
    })

    if (metricKey === 'HR') {
      this.state.hrColorWidgets.push(w)
    }
    return w
  },

  createMiniHrBar(cx, y) {
    const barW = 22
    const gap = 5
    const totalW = 5 * barW + 4 * gap
    const startX = Math.round(cx - totalW / 2)
    const bars = HR_ZONES.map((zone, idx) =>
      createWidget(widget.FILL_RECT, {
        x: startX + idx * (barW + gap),
        y,
        w: barW,
        h: 6,
        radius: 3,
        color: zone.dimColor,
      })
    )
    this.state.miniBarGroups.push({ baseY: y, bars })
  },

  renderTopSlot(metricKey) {
    if (!metricKey || metricKey === 'NONE') return
    const fontSize = metricKey === 'HR_ZONE' ? 22 : 28
    this.createMetricValueWidget(
      metricKey,
      { x: 140, y: 34, w: 200, h: 40 },
      fontSize,
      COLORS.TEXT_TIME
    )
  },

  renderHeroSlot(metricKey) {
    if (!metricKey || metricKey === 'NONE') return
    const meta = METRIC_META[metricKey]
    if (!meta) return

    createWidget(widget.TEXT, {
      x: 110,
      y: 82,
      w: 260,
      h: 26,
      text: meta.label,
      text_size: 18,
      color: COLORS.TEXT_LABEL,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
    })

    const fontSize = metricKey === 'HR_ZONE' ? 44 : 84
    this.createMetricValueWidget(
      metricKey,
      { x: 50, y: 106, w: 380, h: 86 },
      fontSize,
      COLORS.TEXT_PRIMARY
    )

    if (metricKey === 'HR') {
      this.createMiniHrBar(240, 192)
    }
  },

  renderMidSlot(metricKey, x, w, cx) {
    if (!metricKey || metricKey === 'NONE') return
    const meta = METRIC_META[metricKey]
    if (!meta) return

    createWidget(widget.TEXT, {
      x,
      y: 214,
      w,
      h: 26,
      text: meta.shortLabel,
      text_size: 18,
      color: COLORS.TEXT_LABEL,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
    })

    const fontSize = metricKey === 'HR_ZONE' ? 28 : 54
    this.createMetricValueWidget(
      metricKey,
      { x, y: 240, w, h: 62 },
      fontSize,
      COLORS.TEXT_PRIMARY
    )

    if (metricKey === 'HR') {
      this.createMiniHrBar(cx, 306)
    }
  },

  renderBotSlot(metricKey, x, w) {
    if (!metricKey || metricKey === 'NONE') return
    const meta = METRIC_META[metricKey]
    if (!meta) return

    createWidget(widget.TEXT, {
      x,
      y: 332,
      w,
      h: 24,
      text: meta.shortLabel,
      text_size: 18,
      color: COLORS.TEXT_LABEL,
      align_h: align.CENTER_H,
      align_v: align.CENTER_V,
    })

    const fontSize = metricKey === 'HR_ZONE' ? 24 : 44
    this.createMetricValueWidget(
      metricKey,
      { x, y: 358, w, h: 50 },
      fontSize,
      COLORS.TEXT_PRIMARY
    )
  },

  renderBottomPillSlot(metricKey) {
    if (!metricKey || metricKey === 'NONE') return
    const isZone = metricKey === 'HR_ZONE' || metricKey === 'HR'
    const strokeColor = isZone ? HR_ZONES[3].color : COLORS.TEXT_TIME

    const pillBg = createWidget(widget.STROKE_RECT, {
      x: 150,
      y: 422,
      w: 180,
      h: 32,
      radius: 16,
      line_width: 2,
      color: strokeColor,
    })
    if (isZone) {
      this.state.zoneStrokeWidgets.push(pillBg)
    }

    this.createMetricValueWidget(
      metricKey,
      { x: 150, y: 422, w: 180, h: 32 },
      18,
      COLORS.TEXT_TIME
    )
  },

  initHeartRateSensor() {
    try {
      this.state.hrSensor = new HeartRate()
      this.state.hrCallback = () => {
        const bpm = this.state.hrSensor.getCurrent()
        this.updateHrZoneVisual(bpm)
      }
      this.startHeartRateUpdates()
    } catch (e) {
      this.updateHrZoneVisual(164)
    }
  },

  startHeartRateUpdates() {
    if (!this.state.hrSensor || !this.state.hrCallback) return
    try {
      const current = this.state.hrSensor.getCurrent()
      this.updateHrZoneVisual(current || 164)
      this.state.hrSensor.onCurrentChange(this.state.hrCallback)
    } catch (e) {}
  },

  stopHeartRateUpdates() {
    if (!this.state.hrSensor || !this.state.hrCallback) return
    try {
      this.state.hrSensor.offCurrentChange(this.state.hrCallback)
    } catch (e) {}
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

    this.state.miniBarGroups.forEach(({ baseY, bars }) => {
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

    this.state.hrColorWidgets.forEach((w) => {
      w.setProperty(prop.MORE, { text_color: zone.color })
    })

    this.state.zoneStrokeWidgets.forEach((w) => {
      w.setProperty(prop.MORE, { color: zone.color })
    })

    this.state.zoneTextWidgets.forEach((w) => {
      w.setProperty(prop.MORE, { text: zone.label, color: zone.color })
    })
  },
})
