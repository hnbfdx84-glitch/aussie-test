<template>
    <div class="sale-pie">
        <div v-if="hasData" ref="chartRef" class="sale-pie__canvas" :style="{ height: height + 'px' }"></div>
        <div v-else class="sale-pie__empty">当前没有大于 0 的数据</div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
    slices: { type: Array, default: () => [] },
    height: { type: Number, default: 420 },
    valueType: { type: String, default: 'amount' },
    currencySymbol: { type: String, default: '' }
})

const emit = defineEmits(['ready'])

const chartRef = ref(null)
let chart = null
let observer = null

const hasData = computed(() => (props.slices || []).some(item => Number(item.value) > 0))

const formatAmount = (val) => {
    const num = Number(val)
    const symbol = props.currencySymbol || ''
    if (Number.isNaN(num)) return symbol ? `${symbol} 0.00` : '0.00'
    const formatted = num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    return symbol ? `${symbol} ${formatted}` : formatted
}

const formatCount = (val) => {
    const num = Number(val || 0)
    if (Number.isNaN(num)) return '0'
    return num.toLocaleString()
}

const formatValue = (val) => (props.valueType === 'amount' ? formatAmount(val) : formatCount(val))

const render = () => {
    if (!hasData.value || !chartRef.value) {
        if (chart) {
            chart.dispose()
            chart = null
        }
        if (!hasData.value) emit('ready')
        return
    }
    if (!chart) {
        chart = echarts.init(chartRef.value)
    }

    const slices = (props.slices || []).filter(item => Number(item.value) > 0)
    const showLabel = slices.length <= 10

    const option = {
        color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#8e71c7', '#36cfc9', '#597ef7', '#ff85c0', '#95de64', '#ffc069', '#5cdbd3', '#b37feb'],
        tooltip: {
            trigger: 'item',
            confine: true,
            formatter: (params) => {
                const title = params.data?.fullName || params.name
                return `${title}<br/>${params.marker}${formatValue(params.value)}（${params.percent}%）`
            }
        },
        legend: {
            type: 'scroll',
            orient: 'vertical',
            right: 8,
            top: 16,
            bottom: 16,
            icon: 'circle',
            itemWidth: 8,
            itemHeight: 8,
            textStyle: { color: '#606266', width: 140, overflow: 'truncate' }
        },
        series: [
            {
                type: 'pie',
                radius: ['30%', '54%'],
                center: ['38%', '52%'],
                minAngle: 2,
                avoidLabelOverlap: true,
                itemStyle: { borderColor: '#fff', borderWidth: 2 },
                labelLayout: { hideOverlap: false, moveOverlap: 'shiftY' },
                label: {
                    show: showLabel,
                    formatter: '{name|{b}}\n{percent|{d}%}',
                    color: '#606266',
                    fontSize: 12,
                    lineHeight: 16,
                    rich: {
                        name: { fontSize: 12, color: '#606266', lineHeight: 16, padding: [0, 0, 2, 0] },
                        percent: { fontSize: 12, color: '#909399', lineHeight: 16, padding: [2, 0, 0, 0] }
                    }
                },
                labelLine: {
                    show: true,
                    length: 16,
                    length2: 12,
                    lineStyle: { color: '#909399', width: 1 }
                },
                emphasis: {
                    focus: 'self',
                    scale: true,
                    scaleSize: 8,
                    label: { show: true, fontWeight: 600 },
                    labelLine: {
                        show: true,
                        length: 22,
                        length2: 18,
                        lineStyle: { color: '#303133', width: 1.5 }
                    }
                },
                blur: {
                    label: { show: false },
                    labelLine: { show: false },
                    itemStyle: { opacity: 0.35 }
                },
                data: slices.map(item => ({
                    name: item.name,
                    value: Number(item.value) || 0,
                    fullName: item.fullName || item.name
                }))
            }
        ]
    }

    chart.setOption(option, true)
    chart.resize()
    bindResize()
    emit('ready')
}

const handleResize = () => {
    if (chart) chart.resize()
}

watch(() => [props.slices, props.valueType, props.currencySymbol, props.height], () => {
    nextTick(() => render())
}, { deep: true })

const bindResize = () => {
    if (observer || !chartRef.value || typeof ResizeObserver === 'undefined') return
    observer = new ResizeObserver(() => handleResize())
    observer.observe(chartRef.value)
}

onMounted(() => {
    nextTick(() => {
        render()
        bindResize()
    })
    window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', handleResize)
    if (observer) {
        observer.disconnect()
        observer = null
    }
    if (chart) {
        chart.dispose()
        chart = null
    }
})
</script>

<style scoped>
.sale-pie__canvas {
    width: 100%;
}

.sale-pie__empty {
    height: 180px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
}
</style>
