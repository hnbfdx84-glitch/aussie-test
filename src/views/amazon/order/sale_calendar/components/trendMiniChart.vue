<template>
    <div class="trend-mini-chart">
        <div class="trend-mini-chart__canvas" v-if="hasData">
            <svg :width="width" :height="height">
                <template v-if="showAxis">
                    <line :x1="padding" :y1="height - padding" :x2="width - padding" :y2="height - padding"
                        stroke="#dcdfe6" stroke-width="1" />
                    <line :x1="padding" :y1="padding" :x2="padding" :y2="height - padding" stroke="#dcdfe6"
                        stroke-width="1" />
                    <line :x1="width - padding" :y1="padding" :x2="width - padding" :y2="height - padding"
                        stroke="#dcdfe6" stroke-width="1" />
                    <g v-for="(tick, idx) in yTicksLeft" :key="'yl-' + idx">
                        <text :x="padding - 6" :y="tick.y + 4" text-anchor="end" font-size="11" fill="#409eff">{{
                            tick.value }}</text>
                    </g>
                    <g v-for="(tick, idx) in yTicksRight" :key="'yr-' + idx">
                        <text :x="width - padding + 6" :y="tick.y + 4" text-anchor="start" font-size="11"
                            fill="#f59e0b">{{ tick.value }}</text>
                    </g>
                    <text :x="padding" :y="padding - 4" text-anchor="start" font-size="11" fill="#409eff">{{
                        leftLabel }}</text>
                    <text :x="width - padding" :y="padding - 4" text-anchor="end" font-size="11" fill="#f59e0b">{{
                        rightLabel }}</text>
                    <g v-for="(tick, idx) in xTicks" :key="'x-' + idx">
                        <line :x1="tick.x" :y1="height - padding" :x2="tick.x" :y2="height - padding + 4"
                            stroke="#dcdfe6" />
                        <text :x="tick.x" :y="height - padding + 16" text-anchor="middle" font-size="11"
                            fill="#909399">{{ tick.label }}</text>
                    </g>
                </template>
                <g v-if="bars && bars.length">
                    <rect v-for="(bar, idx) in bars" :key="'b-' + idx" :x="bar.x" :y="bar.y" :width="bar.width"
                        :height="bar.height" fill="#90c2ff" fill-opacity="0.8" />
                </g>
                <polyline v-if="amountPoints" :points="amountPoints" fill="none" stroke="#f59e0b" stroke-width="2" />
            </svg>
        </div>
        <div class="trend-mini-chart__empty" v-else>—</div>
    </div>
</template>

<script setup>
import { computed, defineProps } from 'vue'

const props = defineProps({
    counts: { type: Array, default: () => [] },
    amounts: { type: Array, default: () => [] },
    xLabels: { type: Array, default: () => [] },
    width: { type: Number, default: 200 },
    height: { type: Number, default: 70 },
    padding: { type: Number, default: 8 },
    showAxis: { type: Boolean, default: false },
    leftLabel: { type: String, default: '总订单数' },
    rightLabel: { type: String, default: '总订单金额' }
})

const rangeCounts = computed(() => {
    const arr = props.counts || []
    if (!arr.length) return { min: 0, max: 0, range: 1 }
    const max = Math.max(...arr, 0)
    const min = Math.min(...arr, 0)
    const range = max - min || 1
    return { min, max, range }
})
const rangeAmounts = computed(() => {
    const arr = props.amounts || []
    if (!arr.length) return { min: 0, max: 0, range: 1 }
    const max = Math.max(...arr, 0)
    const min = Math.min(...arr, 0)
    const range = max - min || 1
    return { min, max, range }
})

const xStep = computed(() => {
    const len = Math.max(
        props.counts?.length || 0,
        props.amounts?.length || 0,
        props.xLabels?.length || 0
    )
    if (len <= 1) return (props.width - props.padding * 2)
    return (props.width - props.padding * 2) / (len - 1)
})

const barWidth = computed(() => {
    const step = xStep.value || (props.width - props.padding * 2)
    return Math.min(step * 0.6, props.width - props.padding * 2)
})

const scaleCountY = (v) => {
    const { min, range } = rangeCounts.value
    const normalized = (v - min) / range
    return props.height - props.padding - normalized * (props.height - props.padding * 2)
}
const scaleAmountY = (v) => {
    const { min, range } = rangeAmounts.value
    const normalized = (v - min) / range
    return props.height - props.padding - normalized * (props.height - props.padding * 2)
}

const bars = computed(() => {
    const amounts = props.amounts || []
    if (!amounts.length) return []
    const step = xStep.value || (props.width - props.padding * 2)
    const bw = barWidth.value
    return amounts.map((v, idx) => {
        const xCenter = props.padding + (amounts.length > 1 ? idx * step : (props.width - props.padding * 2) / 2)
        const y = scaleAmountY(v)
        const hRaw = props.height - props.padding - y
        const h = hRaw > 0 ? hRaw : (amounts.length ? 2 : 0)
        return {
            x: xCenter - bw / 2,
            y,
            width: bw,
            height: h < 0 ? 0 : h
        }
    })
})

const amountPoints = computed(() => {
    const values = props.counts || []
    if (!values.length) return ''
    const step = xStep.value || 0
    return values.map((v, idx) => {
        const x = props.padding + (values.length > 1 ? idx * step : (props.width - props.padding * 2) / 2)
        const y = scaleCountY(v)
        return `${x},${y}`
    }).join(' ')
})

const hasData = computed(() => !!(props.counts?.length || props.amounts?.length))

const buildTicks = (range, scaleFn, count = 3) => {
    const { min, max } = range
    if (max === min) {
        const y = scaleFn(max)
        return [{ value: max, y }]
    }
    const step = (max - min) / (count - 1)
    return Array.from({ length: count }, (_, i) => {
        const v = i === count - 1 ? max : (min + step * i)
        return { value: v, y: scaleFn(v) }
    })
}

const yTicksLeft = computed(() => buildTicks(rangeCounts.value, scaleCountY, 3))
const yTicksRight = computed(() => buildTicks(rangeAmounts.value, scaleAmountY, 3))

const xTicks = computed(() => {
    const labels = props.xLabels || []
    const len = labels.length || Math.max(props.counts.length, props.amounts.length)
    if (!len) return []
    const idxs = len >= 3 ? [0, Math.floor((len - 1) / 2), len - 1] : Array.from({ length: len }, (_, i) => i)
    return idxs.map(i => {
        const label = labels[i] ?? `${i + 1}`
        const x = props.padding + (len > 1 ? i * xStep.value : (props.width - props.padding * 2) / 2)
        return { x, label }
    })
})
</script>

<style scoped>
.trend-mini-chart {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
}

.trend-mini-chart__canvas {
    border: 1px solid #ebeef5;
    border-radius: 4px;
    padding: 2px;
    background: #fff;
}

.trend-mini-chart__empty {
    font-size: 12px;
    color: #909399;
}
</style>

