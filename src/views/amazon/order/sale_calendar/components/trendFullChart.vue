<template>
    <div ref="chartRef" :style="{ width: typeof width === 'number' ? width + 'px' : width, height: height + 'px' }"></div>
    <div v-if="!hasData" class="empty">—</div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount, computed } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({
    counts: { type: Array, default: () => [] },
    amounts: { type: Array, default: () => [] },
    labels: { type: Array, default: () => [] },
    width: { type: [Number, String], default: 760 },
    height: { type: Number, default: 360 },
    leftLabel: { type: String, default: '总订单数' },
    rightLabel: { type: String, default: '总订单金额' },
    currencySymbol: { type: String, default: '' }
})

const emit = defineEmits(['ready'])

const chartRef = ref(null)
let chart = null

const hasData = computed(() => (props.counts?.length || 0) > 0 || (props.amounts?.length || 0) > 0)

const render = () => {
    if (!chartRef.value) return
    if (!chart) {
        chart = echarts.init(chartRef.value)
    }
    const counts = props.counts || []
    const amounts = props.amounts || []
    const labels = props.labels || []
    const currencySymbol = props.currencySymbol || ''

    const formatAmount = (val) => {
        const num = Number(val)
        if (Number.isNaN(num)) return currencySymbol ? `${currencySymbol} 0` : '0'
        const formatted = num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
        return currencySymbol ? `${currencySymbol} ${formatted}` : formatted
    }

    const formatCount = (val) => {
        const num = Number(val || 0)
        if (Number.isNaN(num)) return '0'
        return num.toLocaleString()
    }

    const formatLine = (item) => {
        const labelWidth = 92
        const isAmount = item.seriesName === props.rightLabel
        const val = isAmount ? formatAmount(item.value) : formatCount(item.value)
        return `${item.marker}<span style="display:inline-block;width:${labelWidth}px;">${item.seriesName}：</span>${val}`
    }

    const option = {
        grid: { top: 80, right: 80, left: 60, bottom: 68, containLabel: true },
        tooltip: {
            trigger: 'axis',
            confine: true,
            textStyle: { align: 'left' },
            extraCssText: 'text-align:left;',
            formatter: (params) => {
                if (!params || !params.length) return ''
                const title = params[0]?.axisValueLabel || params[0]?.name || ''
                const lines = [...params].reverse().map(item => formatLine(item))
                return [title, ...lines].join('<br/>')
            }
        },
        legend: {
            data: [props.leftLabel, props.rightLabel],
            right: 16,
            top: 12,
            icon: 'circle',
            itemWidth: 8,
            itemHeight: 8,
            textStyle: { color: '#606266' }
        },
        xAxis: {
            type: 'category',
            data: labels,
            axisTick: { show: false },
            axisLine: { lineStyle: { color: '#dcdfe6' } },
            axisLabel: { color: '#909399', rotate: labels.length >= 7 ? 25 : 0 }
        },
        yAxis: [
            {
                type: 'value',
                name: props.leftLabel,
                position: 'left',
                axisLine: { show: false },
                axisTick: { show: false },
                // 与左侧折线颜色一致
                axisLabel: { color: '#f59e0b' },
                splitLine: { lineStyle: { color: 'rgba(0,0,0,0.08)' } }
            },
            {
                type: 'value',
                name: props.rightLabel,
                position: 'right',
                axisLine: { show: false },
                axisTick: { show: false },
                // 与右侧柱状颜色一致，并带币种
                axisLabel: {
                    color: '#409eff',
                    formatter: (val) => formatAmount(val)
                },
                splitLine: { show: false }
            }
        ],
        series: [
            {
                name: props.rightLabel,
                type: 'bar',
                yAxisIndex: 1,
                data: amounts,
                barWidth: '45%',
                itemStyle: { color: '#90c2ff' }
            },
            {
                name: props.leftLabel,
                type: 'line',
                data: counts,
                smooth: true,
                lineStyle: { color: '#f59e0b', width: 2 },
                itemStyle: { color: '#f59e0b' }
            }
        ]
    }

    chart.setOption(option, true)
    chart.resize()
    emit('ready')
}

watch(() => [props.counts, props.amounts, props.labels, props.width, props.height], () => {
    nextTick(() => {
        if (chart) {
            chart.resize()
        }
        render()
    })
}, { deep: true })

onMounted(() => {
    render()
})

onBeforeUnmount(() => {
    if (chart) {
        chart.dispose()
        chart = null
    }
})
</script>

<style scoped>
.empty {
    text-align: center;
    color: #909399;
    padding: 12px 0;
}
</style>

