<template>
    <div class="sale-calendar-wrapper">
        <div class="content-card">
            <!-- 搜索条件区域 -->
            <div class="filter-bar" ref="filterBarRef">
                <el-space wrap :size="8" alignment="center">
                    <el-select size="small" style="width: 220px;" v-model="platformCode" placeholder="全部平台" clearable multiple
                        filterable collapse-tags collapse-tags-tooltip @change="platformChange" @clear="platformClear"
                        class="filter-select">
                        <el-option v-for="item in platformData" :key="item.value" :label="item.label"
                            :value="item.value"></el-option>
                    </el-select>
                    <el-select size="small" style="width: 180px;" v-model="shopName" placeholder="全部店铺" clearable multiple filterable
                        collapse-tags collapse-tags-tooltip @change="shopChange" @clear="shopClear"
                        class="filter-select">
                        <el-option v-for="item in shopData" :key="item.value" :label="item.label"
                            :value="item.value"></el-option>
                    </el-select>
                    <el-select size="small" style="width: 240px;" v-model="site" placeholder="全部站点" clearable multiple filterable
                        collapse-tags collapse-tags-tooltip @change="siteChange" class="filter-select">
                        <el-option v-for="item in siteData" :key="item.code" :label="item.name"
                            :value="item.code"></el-option>
                    </el-select>
                    <el-select size="small" style="width: 220px;" v-model="lineCode" placeholder="全部产品线" clearable multiple 
                        filterable remote :remote-method="remoteProductLineSearch" :loading="productLineLoading"
                        collapse-tags collapse-tags-tooltip @change="productLineChange" @clear="productLineClear" class="filter-select">
                        <el-option v-for="item in productLineData" :key="item.code" :label="item.name"
                            :value="item.code"></el-option>
                    </el-select>
                    <Datepicker class="filter-datepicker" ref="datePickerRef" @changedate="changedate" :short-index="'0'" />
                    <el-select size="small" style="width: 110px;" v-model="currency" placeholder="币种" @change="currencyChange" class="filter-select">
                        <el-option v-for="item in currencyList" :key="item.id" :label="item.name"
                            :value="item.id"></el-option>
                    </el-select>
                    <el-button type="primary" @click="() => handleSearch(true)"><el-icon>
                            <Search />
                        </el-icon>查询</el-button>
                    <el-button @click="handleReset"><el-icon>
                            <Refresh />
                        </el-icon>重置</el-button>
                    <el-button type="danger" @click="syncSale" :loading="syncSaleLoading"><el-icon>
                            <Refresh />
                        </el-icon>同步今日最新数据</el-button>
                    <el-button type="primary" @click="exportSale" :loading="exportSaleLoading"><el-icon>
                            <Download />
                        </el-icon>导出</el-button>
                    <el-button type="success" @click="openShopPie" :loading="loading"><el-icon>
                            <PieChart />
                        </el-icon>店铺占比</el-button>

                </el-space>
            </div>

            <!-- 表格区域 -->
            <div class="table-wrapper" ref="tableWrapperRef">
                <div class="table-scroll">
                    <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%"
                        :height="tableHeight"
                        :header-cell-style="{ background: '#f5f7fa', color: '#606266', textAlign: 'center' }"
                        :cell-style="{ textAlign: 'center' }" :scrollbar-always-on="true" :show-summary="true"
                        :summary-method="getSummaries" @sort-change="handleSortChange">
                        <!-- 固定列：平台 -->
                        <el-table-column prop="platformName" label="平台" min-width="120" fixed="left"></el-table-column>

                        <!-- 固定列：店铺名称 -->
                        <!-- <el-table-column prop="shopName" label="店铺编码" min-width="120" fixed="left"></el-table-column> -->

                        <!-- 固定列：店铺名称 -->
                        <el-table-column prop="shopAlias" label="店铺" min-width="120" fixed="left"></el-table-column>

                        <!-- 固定列：站点 -->
                        <el-table-column prop="site" label="站点" min-width="60" fixed="left"></el-table-column>

                        <!-- 固定列：产品线 -->
                        <!-- <el-table-column prop="lineCode" label="产品线" min-width="120" fixed="left"></el-table-column> -->

                        <!-- 固定列：总订单数 -->
                        <el-table-column prop="totalOrderCount" label="总订单数" min-width="110" fixed="left"
                            sortable="custom">
                            <template #default="{ row }">
                                {{ formatNumber(row.totalOrderCount) }}
                            </template>
                        </el-table-column>

                        <!-- 固定列：总金额 -->
                        <el-table-column prop="totalOrderAmount" label="总订单金额" min-width="150" fixed="left"
                            sortable="custom">
                            <template #default="{ row }">
                                {{ formatAmount(row.totalOrderAmount) }}
                            </template>
                        </el-table-column>

                        <!-- 固定列：走势图（订单数 + 金额） -->
                        <el-table-column label="走势图" min-width="220" fixed="left">
                            <template #default="{ row }">
                                <div class="trend-mini-chart__trigger" @click="openChart(row)">
                                    <TrendMiniChart :counts="buildSeries(row, 'count')"
                                        :amounts="buildSeries(row, 'amount')"
                                        :x-labels="dateColumns.map(c => c.label)" />
                                </div>
                            </template>
                        </el-table-column>

                        <!-- 动态日期列 -->
                        <el-table-column v-for="dateCol in dateColumns" :key="dateCol.date" :label="dateCol.label"
                            :width="180" align="center" show-overflow-tooltip>
                            <template #default="{ row }">
                                <div class="date-cell">
                                    <div class="date-order-count">订单数: {{ formatNumber(getDateData(row, dateCol.date,
                                        'count'))
                                        }}</div>
                                    <div class="date-order-amount">金额: {{ formatAmount(getDateData(row, dateCol.date,
                                        'amount'))
                                        }}</div>
                                </div>
                            </template>
                        </el-table-column>
                    </el-table>

                    <el-dialog v-model="chartDialogVisible"
                        :width="(chartViewMode === 'pie' ? Math.min(chartDialogWidth, 860) : chartDialogWidth) + 'px'"
                        class="chart-dialog" destroy-on-close @opened="onChartDialogOpened"
                        @closed="onChartDialogClosed">
                        <template #header>
                            <span>{{ chartDialogTitle }}</span>
                        </template>
                        <div class="chart-dialog__body">
                            <div class="pie-toolbar">
                                <el-radio-group v-model="chartViewMode" size="small">
                                    <el-radio-button label="trend">走势</el-radio-button>
                                    <el-radio-button label="pie">日期占比</el-radio-button>
                                </el-radio-group>
                                <el-radio-group v-if="chartViewMode === 'pie'" v-model="datePieMetric" size="small">
                                    <el-radio-button label="count">订单数</el-radio-button>
                                    <el-radio-button label="amount">订单金额</el-radio-button>
                                </el-radio-group>
                            </div>
                            <div class="chart-dialog__canvas" v-loading="chartDialogLoading"
                                element-loading-text="加载中">
                                <template v-if="chartContentReady">
                                    <TrendFullChart v-if="chartViewMode === 'trend'" :counts="chartDialogData.counts"
                                        :amounts="chartDialogData.amounts" :labels="chartDialogLabels"
                                        :width="chartCanvasWidth" :height="chartCanvasHeight" left-label="总订单数"
                                        right-label="总订单金额" :currency-symbol="currencySymbol" @ready="onChartReady" />
                                    <SalePieChart v-else :slices="datePieSlices" :value-type="datePieMetric"
                                        :currency-symbol="currencySymbol" :height="chartCanvasHeight"
                                        @ready="onChartReady" />
                                </template>
                            </div>
                        </div>
                    </el-dialog>

                    <el-dialog v-model="shopPieVisible" width="860px" class="chart-dialog" destroy-on-close
                        title="店铺占比（当前页）">
                        <div class="chart-dialog__body">
                            <div class="pie-toolbar">
                                <el-radio-group v-model="shopPieMetric" size="small">
                                    <el-radio-button label="count">订单数</el-radio-button>
                                    <el-radio-button label="amount">订单金额</el-radio-button>
                                </el-radio-group>
                                <span class="pie-hint">按当前页各店铺合计，不含为 0 的店铺</span>
                            </div>
                            <SalePieChart :slices="shopPieSlices" :value-type="shopPieMetric"
                                :currency-symbol="currencySymbol" :height="460" />
                        </div>
                    </el-dialog>
                </div>

                <!-- 分页组件 -->
                <div class="table-footer" ref="paginationRef">
                    <el-pagination v-model:current-page="currentPage" v-model:page-size="pageSize"
                        :page-sizes="[10, 20, 50, 100, 200]" :total="total" layout="total, sizes, prev, pager, next, jumper"
                        @size-change="handleSizeChange" @current-change="handleCurrentChange" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, reactive, onMounted, computed, nextTick, onBeforeUnmount, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, PieChart } from '@element-plus/icons-vue'
import { userPlatformList, userSelectList } from '@/api/amazon/shop/shop.js'
import orderRuleApi from '@/api/erp/order/orderRuleApi.js'
import saleCalendarApi from '@/api/amazon/order/saleCalendarApi.js'
import Datepicker from '@/components/header/datepicker.vue'
import TrendMiniChart from './components/trendMiniChart.vue'
import TrendFullChart from './components/trendFullChart.vue'
import SalePieChart from './components/salePieChart.vue'
import downloadFile from "@/utils/download-handler";

export default {
    name: 'SaleCalendar',
    components: {
        Datepicker,
        Search,
        Refresh,
        TrendMiniChart,
        TrendFullChart,
        SalePieChart,
        PieChart
    },
    setup() {
        // 搜索条件
        let platformCode = ref([])
        let shopName = ref([])
        let site = ref([])
        let lineCode = ref([])
        let dateRange = ref(null)
        const datePickerRef = ref(null)
        let currency = ref('CNY') // 默认币种，初始化即为 CNY，列表返回后再校准
        let syncSaleLoading = ref(false)
        let exportSaleLoading = ref(false)
        // 下拉选项数据
        let platformData = ref([])
        let shopData = ref([])
        let siteData = ref([])
        let productLineData = ref([])
        let productLineLoading = ref(false)
        let currencyList = ref([])

        // 设置默认币种，优先 CNY，其次列表第一项
        function setDefaultCurrency() {
            if (!currencyList.value.length) return
            const cnyItem = currencyList.value.find(item => item.id === 'CNY')
            currency.value = (cnyItem || currencyList.value[0]).id
        }

        // 表格数据
        let tableData = ref([])
        let loading = ref(false)

        // 分页数据
        let currentPage = ref(1)
        let pageSize = ref(10)
        let total = ref(0)

        // 排序数据
        let sortField = ref('')
        let sortOrder = ref('') // 'ascending' 或 'descending'

        // 表格可视高度，保证分页与合计始终可见
        const tableHeight = ref(520)
        const tableWrapperRef = ref(null)
        const paginationRef = ref(null)
        const filterBarRef = ref(null)

        function updateTableHeight() {
            nextTick(() => {
                const wrapperRect = tableWrapperRef.value?.getBoundingClientRect()
                if (!wrapperRect) return
                const paginationHeight = paginationRef.value?.offsetHeight || 0
                const reserveGap = 32 // 底部留白，避免紧贴
                const available = window.innerHeight - wrapperRect.top - paginationHeight - reserveGap
                tableHeight.value = Math.max(available, 320)
            })
        }

        // 日期列
        let dateColumns = ref([])

        // 获取平台列表
        function getPlatformData() {
            userPlatformList().then((res) => {
                platformData.value = []
                res.data.forEach((item) => {
                    platformData.value.push({ value: item.platformCode, label: item.platformName })
                })
            })
        }

        // 获取店铺列表
        function getShopData() {
            const params = {}
            if (platformCode.value && platformCode.value.length > 0) {
                params.platformCode = platformCode.value.join(',')
            }
            userSelectList(params).then((res) => {
                if (res.code == 201) {
                    shopData.value = res.data.map(item => ({
                        value: item.shopName,
                        label: item.shopAlias ? item.shopAlias : item.shopName
                    }))
                } else {
                    shopData.value = []
                }
            }).catch((error) => {
                console.error('获取店铺列表失败:', error)
                shopData.value = []
            })
        }

        // 导出销售日历数据（与当前查询条件保持一致）
        function exportSale() {
            if (!dateRange.value || !dateRange.value.start || !dateRange.value.end) {
                ElMessage.warning('请选择时间区间后再导出')
                return
            }

            const startTime = normalizeDateStr(dateRange.value.start)
            const endTime = normalizeDateStr(dateRange.value.end)

            const params = {
                platformCodes: platformCode.value.length > 0 ? platformCode.value.map(item => item.includes('AU_HRN') ? item.replace('AU_HRN', 'HRN') : item) : [],
                shopNames: shopName.value.length > 0 ? shopName.value : [],
                sites: site.value.length > 0 ? site.value : [],
                lineCodes: lineCode.value.length > 0 ? lineCode.value : [],
                startTime,
                endTime,
                currency: currency.value
            }

            // 保持与列表排序一致
            if (sortField.value && sortOrder.value) {
                params.sort = sortField.value
                params.order = sortOrder.value
            }

            exportSaleLoading.value = true
            saleCalendarApi.exportSale(params).then((res) => {
                downloadFile.downloadError(res.data, "销售日历.xlsx");
                ElMessage.success('导出成功');
                exportSaleLoading.value = false;
            }).catch((error) => {
                console.error('导出销售日历数据失败:', error)
                ElMessage.error('导出失败: ' + (error.response?.data?.message || error.message || '未知错误'));
                exportSaleLoading.value = false;
            })
        }

        // 获取站点列表
        function getSiteData() {
            orderRuleApi.getSiteList().then((res) => {
                if (res.code == 201) {
                    const rawData = Array.isArray(res.data) ? res.data : []
                    // 过滤并映射数据，使用站点 code 作为传参和值
                    siteData.value = rawData
                        .filter(item => item && (item.code || item.id))
                        .map(item => ({
                            code: item.code || item.id,
                            name: item.name || item.code || ''
                        }))
                } else {
                    siteData.value = []
                }
            }).catch((error) => {
                console.error('获取站点列表失败:', error)
                siteData.value = []
            })
        }

        // 获取产品线列表
        function getProductLineData(keyword = '') {
            productLineLoading.value = true
            saleCalendarApi.getProductLineList(keyword).then((res) => {
                if (res.code == 201) {
                    productLineData.value = res.data.map(item => ({
                        code: item.lineCode,
                        name: item.lineName
                    }))
                } else {
                    productLineData.value = []
                }
                productLineLoading.value = false
            }).catch((error) => {
                console.error('获取产品线列表失败:', error)
                productLineData.value = []
                productLineLoading.value = false
            })
        }

        // 产品线远程搜索
        function remoteProductLineSearch(keyword) {
            if (keyword) {
                getProductLineData(keyword)
            } else {
                // 如果关键字为空，加载所有产品线
                getProductLineData()
            }
        }

        // 获取币种列表
        function getCurrencyData() {
            orderRuleApi.getCurrencyList().then((res) => {
                if (res.code == 201) {
                    currencyList.value = (res.data || []).map(item => ({
                        name: item.name || item.code,
                        id: item.code || item.id
                    }))
                    // 如果没有默认值，设置默认币种（优先 CNY）
                    if (!currency.value) {
                        setDefaultCurrency()
                    }
                } else {
                    currencyList.value = []
                }
            }).catch((error) => {
                console.error('获取币种列表失败:', error)
                currencyList.value = []
            })
        }

        // 平台变化
        function platformChange() {
            shopClear()
            getShopData()
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        function platformClear() {
            platformCode.value = []
            getShopData()
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        // 店铺变化
        function shopChange() {
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        function shopClear() {
            shopName.value = []
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        // 站点变化
        function siteChange() {
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        // 产品线变化
        function productLineChange() {
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        // 产品线清空
        function productLineClear() {
            lineCode.value = []
            currentPage.value = 1
            debouncedHandleSearch(true)
        }

        // 日期变化
        function changedate(dates) {
            dateRange.value = dates
            if (dates && dates.start && dates.end) {
                generateDateColumns(dates.start, dates.end)
                // 选择时间后立即查询，回到第一页（防抖避免频繁请求）
                currentPage.value = 1
                debouncedHandleSearch()
            }
        }

        // 币种变化
        function currencyChange() {
            // 重新加载数据
            debouncedHandleSearch()
        }

        // 生成日期列
        function generateDateColumns(startDate, endDate) {
            const columns = []
            const start = new Date(startDate)
            const end = new Date(endDate)

            let currentDate = new Date(start)
            while (currentDate <= end) {
                const dateStr = formatDate(currentDate)
                const weekDay = weekDays[currentDate.getDay()]

                columns.push({
                    date: dateStr,
                    label: `${dateStr}/${weekDay}`
                })

                currentDate.setDate(currentDate.getDate() + 1)
            }

            dateColumns.value = columns
        }

        // 规范化日期字符串，去掉时分秒，只保留 YYYY-MM-DD
        function normalizeDateStr(value) {
            if (!value) return value
            const str = String(value)
            // 按空格或 T 截断，兼容 "2025-01-01 00:00:00" 和 "2025-01-01T00:00:00"
            return str.split(/[ T]/)[0]
        }

        // 格式化日期
        function formatDate(date) {
            const year = date.getFullYear()
            const month = String(date.getMonth() + 1).padStart(2, '0')
            const day = String(date.getDate()).padStart(2, '0')
            return `${year}-${month}-${day}`
        }

        // 获取日期数据
        function getDateData(row, date, type) {
            if (!row.dateData || !row.dateData[date]) {
                return 0
            }
            return row.dateData[date][type] || 0
        }

        // 格式化数字
        function formatNumber(num) {
            if (num === null || num === undefined) return '0'
            return Number(num).toLocaleString()
        }

        // 生成走势序列
        function buildSeries(row, key = 'count') {
            if (!dateColumns.value.length) return []
            return dateColumns.value.map(col => Number(getDateData(row, col.date, key) || 0))
        }

        // 走势放大弹窗
        const chartDialogVisible = ref(false)
        const chartDialogData = reactive({
            counts: [],
            amounts: []
        })
        const chartDialogTitle = ref('')
        const chartDialogLabels = ref([])
        const chartDialogWidth = ref(760)
        const chartCanvasHeight = ref(420) // echarts 画布高度，留空间给图例/轴
        const chartCanvasWidth = computed(() => Math.max(760, chartDialogWidth.value - 64)) // 数值宽度，避免收缩
        const chartViewMode = ref('trend')
        const datePieMetric = ref('amount')
        const chartDialogLoading = ref(false)
        const chartContentReady = ref(false)

        const datePieSlices = computed(() => {
            const series = datePieMetric.value === 'amount' ? chartDialogData.amounts : chartDialogData.counts
            return (chartDialogLabels.value || []).map((label, index) => {
                const text = String(label || '')
                const datePart = text.split('/')[0] || text
                const weekPart = text.split('/')[1] || ''
                return {
                    name: weekPart ? `${datePart} ${weekPart}` : datePart,
                    fullName: text,
                    value: Number(series[index] || 0)
                }
            }).filter(item => item.value > 0)
        })

        function openChart(row) {
            chartDialogData.counts = buildSeries(row, 'count')
            chartDialogData.amounts = buildSeries(row, 'amount')
            chartDialogTitle.value = `${row.platformName || ''} / ${row.shopAlias || row.shopName || ''} / ${row.site || ''}`
            chartDialogLabels.value = dateColumns.value.map(c => c.label)
            chartViewMode.value = 'trend'
            datePieMetric.value = 'amount'
            chartContentReady.value = false
            chartDialogLoading.value = true
            const vw = (window.innerWidth || 1400) * 0.96 // 预留 4% 视觉安全区
            const expected = Math.max(820, chartDialogLabels.value.length * 64 + 140) // 每列预估 64px
            const computedWidth = Math.min(expected, vw)
            chartDialogWidth.value = computedWidth
            chartDialogVisible.value = true
        }

        function onChartDialogOpened() {
            chartContentReady.value = true
        }

        function onChartDialogClosed() {
            chartContentReady.value = false
            chartDialogLoading.value = false
        }

        function onChartReady() {
            chartDialogLoading.value = false
        }

        watch(chartViewMode, () => {
            if (!chartDialogVisible.value || !chartContentReady.value) return
            chartDialogLoading.value = true
        })

        const shopPieVisible = ref(false)
        const shopPieMetric = ref('amount')

        const shopPieSlices = computed(() => {
            const named = (tableData.value || []).map(row => {
                const shop = row.shopAlias || row.shopName || '未命名店铺'
                const base = row.site ? `${shop} / ${row.site}` : shop
                const value = Number(shopPieMetric.value === 'amount' ? row.totalOrderAmount : row.totalOrderCount) || 0
                return { base, platformName: row.platformName || '', value }
            })
            const nameCount = {}
            named.forEach(item => {
                nameCount[item.base] = (nameCount[item.base] || 0) + 1
            })
            const used = {}
            return named.map(item => {
                let name = nameCount[item.base] > 1 && item.platformName ? `${item.platformName} / ${item.base}` : item.base
                used[name] = (used[name] || 0) + 1
                if (used[name] > 1) name = `${name} (${used[name]})`
                return { name, value: item.value }
            }).filter(item => item.value > 0)
        })

        function openShopPie() {
            if (!tableData.value.length) {
                ElMessage.warning('暂无数据，请先查询')
                return
            }
            shopPieVisible.value = true
        }

        const weekDays = [
            '星期日',
            '星期一',
            '星期二',
            '星期三',
            '星期四',
            '星期五',
            '星期六'
        ]

        // 币种符号映射
        const currencySymbolMap = {
            CNY: '¥',
            USD: '$',
            AUD: 'A$',
            GBP: '£',
            EUR: '€',
            PLN: 'zł',
            SEK: 'kr'
        }

        // 格式化金额
        function formatAmount(amount) {
            if (amount === null || amount === undefined) return '0.00'
            const num = Number(amount)
            if (Number.isNaN(num)) return '0.00'
            const code = (currency.value || '').toUpperCase()
            const currencySymbol = currencySymbolMap[code] || ''
            const formatted = num.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })
            return `${currencySymbol} ${formatted}`
        }

        // 当前币种符号
        const currencySymbol = computed(() => {
            const code = (currency.value || '').toUpperCase()
            return currencySymbolMap[code] || ''
        })

        // 排序变化处理
        function handleSortChange({ column, prop, order }) {
            console.log('排序变化:', { prop, order })
            if (order) {
                sortField.value = prop
                sortOrder.value = order === 'ascending' ? 'asc' : 'desc'
            } else {
                sortField.value = ''
                sortOrder.value = ''
            }
            // 排序变化时重置到第一页并重新查询
            currentPage.value = 1
            // 确保日期范围存在后再查询
            if (dateRange.value && dateRange.value.start && dateRange.value.end) {
                debouncedHandleSearch()
            }
        }

        // 简单防抖工具
        function debounce(fn, delay = 200) {
            let timer = null
            return (...args) => {
                clearTimeout(timer)
                timer = setTimeout(() => {
                    fn(...args)
                }, delay)
            }
        }

        // 查询数据
        function handleSearch(resetPage = false) {
            if (!dateRange.value || !dateRange.value.start || !dateRange.value.end) {
                ElMessage.warning('请选择时间区间')
                return
            }

            // 如果重置分页，则回到第一页
            if (resetPage) {
                currentPage.value = 1
            }

            loading.value = true

            const startTime = normalizeDateStr(dateRange.value.start)
            const endTime = normalizeDateStr(dateRange.value.end)

            const params = {
                platformCodes: platformCode.value.length > 0 ? platformCode.value.map(item => item.includes('AU_HRN') ? item.replace('AU_HRN', 'HRN') : item) : [],
                shopNames: shopName.value.length > 0 ? shopName.value : [],
                sites: site.value.length > 0 ? site.value : [],
                lineCodes: lineCode.value.length > 0 ? lineCode.value : [],
                startTime,
                endTime,
                currency: currency.value,
                currentpage: currentPage.value,
                pagesize: pageSize.value
            }

            // 添加排序参数
            if (sortField.value && sortOrder.value) {
                params.sort = sortField.value
                params.order = sortOrder.value
            }

            // 调用API获取数据
            saleCalendarApi.getOrderItemSaleList(params).then((res) => {
                if (res.code == 201 || res.data) {
                    // 处理返回的数据
                    const data = res.data?.records || []
                    // 转换数据格式
                    tableData.value = processApiData(data)
                    // 设置总数
                    total.value = res.data?.total || 0
                } else {
                    ElMessage.error(res.msg || res.message || '获取数据失败')
                    tableData.value = []
                    total.value = 0
                }
                loading.value = false
                updateTableHeight()
            }).catch((error) => {
                console.error('获取销售日历数据失败:', error)
                ElMessage.error('获取数据失败，请稍后重试')
                tableData.value = []
                total.value = 0
                loading.value = false
                updateTableHeight()
            })
        }

        // 防抖版查询，支持传入 resetPage
        const debouncedHandleSearch = debounce((resetPage = false) => handleSearch(resetPage), 200)

        // 处理API返回的数据
        function processApiData(apiData) {
            if (!apiData || !Array.isArray(apiData)) {
                return []
            }

            return apiData.map(item => {
                // 构建日期数据对象
                const dateData = {}

                // 处理 orderItemSaleList，转换为 dateData 格式
                if (item.orderItemSaleList && Array.isArray(item.orderItemSaleList)) {
                    item.orderItemSaleList.forEach(saleItem => {
                        const date = saleItem.collectDate // 格式: "2025-12-10"
                        if (date) {
                            dateData[date] = {
                                count: saleItem.orderCount || 0,
                                amount: saleItem.orderAmount || 0
                            }
                        }
                    })
                }

                // 返回转换后的数据格式
                return {
                    platformName: item.platformName || item.platformCode || '',
                    shopName: item.shopName || '',
                    shopAlias: item.shopAlias || item.shopName || '',
                    site: item.site || '',
                    lineCode: item.lineCode || '',
                    totalOrderCount: item.totalOrderCount || 0,
                    totalOrderAmount: item.totalOrderAmount || 0.00,
                    dateData: dateData
                }
            })
        }

        // 分页大小变化
        function handleSizeChange(val) {
            pageSize.value = val
            currentPage.value = 1
            handleSearch()
        }

        // 当前页变化
        function handleCurrentChange(val) {
            currentPage.value = val
            handleSearch()
        }

        // 表格汇总方法
        function getSummaries(param) {
            const { columns, data } = param
            const sums = []

            columns.forEach((column, index) => {
                if (index === 0) {
                    sums[index] = '当前页合计'
                    return
                }

                // 固定列：平台、店铺编码、店铺名称、站点不汇总
                if (index <= 2) {
                    sums[index] = ''
                    return
                }

                // 总订单数列
                if (column.property === 'totalOrderCount') {
                    const values = data.map(item => Number(item[column.property] || 0))
                    const sum = values.reduce((prev, curr) => {
                        return prev + curr
                    }, 0)
                    sums[index] = formatNumber(sum)
                    return
                }

                // 总金额列
                if (column.property === 'totalOrderAmount') {
                    const values = data.map(item => Number(item[column.property] || 0))
                    const sum = values.reduce((prev, curr) => {
                        return prev + curr
                    }, 0)
                    sums[index] = formatAmount(sum)
                    return
                }

                // 动态日期列 - 需要根据列索引找到对应的日期
                const dateColIndex = index - 6 // 减去前面6个固定列
                if (dateColIndex >= 0 && dateColIndex < dateColumns.value.length) {
                    const dateCol = dateColumns.value[dateColIndex]
                    const date = dateCol.date

                    // 汇总该日期下的订单数和金额
                    let totalCount = 0
                    let totalAmount = 0

                    data.forEach(item => {
                        const dateData = getDateData(item, date, 'count')
                        const amountData = getDateData(item, date, 'amount')
                        totalCount += Number(dateData || 0)
                        totalAmount += Number(amountData || 0)
                    })

                    // 在汇总行中显示订单数和金额
                    sums[index] = `订单数: ${formatNumber(totalCount)}\n金额: ${formatAmount(totalAmount)}`
                } else {
                    sums[index] = ''
                }
            })

            return sums
        }

        // 重置
        function handleReset() {
            platformCode.value = []
            shopName.value = []
            site.value = []
            lineCode.value = []
            // 重新加载店铺列表，确保清空后选项同步
            getShopData()

            // 重置日期为最近7天
            const end = new Date()
            const start = new Date()
            start.setDate(start.getDate() - 6)
            dateRange.value = {
                start: formatDate(start),
                end: formatDate(end)
            }
            generateDateColumns(dateRange.value.start, dateRange.value.end)
            // 同步日期组件的显示与事件
            datePickerRef.value?.setValue([start, end])

            // 重置币种为第一个币种
            setDefaultCurrency()
            currentPage.value = 1
            pageSize.value = 10

            // 重置排序
            sortField.value = ''
            sortOrder.value = ''

            // 重置后刷新列表
            debouncedHandleSearch(true)
        }

        // 同步今日最新数据
        function syncSale() {
            syncSaleLoading.value = true
            saleCalendarApi.syncSale({}).then((res) => {
                syncSaleLoading.value = false
                ElMessage.success('同步今日最新数据成功')
                debouncedHandleSearch()
            })
                .catch((error) => {
                    console.error('同步今日最新数据失败:', error)
                    syncSaleLoading.value = false
                    ElMessage.error('同步今日最新数据失败')
                })
                .finally(() => {
                    syncSaleLoading.value = false
                })
        }

        // 初始化
        onMounted(() => {
            getPlatformData()
            getShopData()
            getSiteData()
            getCurrencyData()
            getProductLineData()

            // 默认设置最近7天
            const end = new Date()
            const start = new Date()
            start.setDate(start.getDate() - 6)
            dateRange.value = {
                start: formatDate(start),
                end: formatDate(end)
            }
            generateDateColumns(dateRange.value.start, dateRange.value.end)

            // 初始化完成后自动触发查询
            nextTick(() => {
                debouncedHandleSearch()
                updateTableHeight()
            })

            window.addEventListener('resize', updateTableHeight)
        })

        onBeforeUnmount(() => {
            window.removeEventListener('resize', updateTableHeight)
        })

        return {
            platformCode,
            shopName,
            site,
            lineCode,
            currency,
            platformData,
            shopData,
            siteData,
            productLineData,
            productLineLoading,
            currencyList,
            tableData,
            loading,
            dateColumns,
            currentPage,
            pageSize,
            total,
            tableHeight,
            platformChange,
            platformClear,
            shopChange,
            shopClear,
            siteChange,
            productLineChange,
            productLineClear,
            remoteProductLineSearch,
            changedate,
            currencyChange,
            handleSearch,
            handleReset,
            handleSizeChange,
            handleCurrentChange,
            handleSortChange,
            getSummaries,
            getDateData,
            formatNumber,
            formatAmount,
            datePickerRef,
            buildSeries,
            TrendMiniChart,
            TrendFullChart,
            chartDialogVisible,
            chartDialogData,
            chartDialogTitle,
            chartDialogLabels,
            chartDialogWidth,
            chartCanvasWidth,
            chartCanvasHeight,
            chartViewMode,
            datePieMetric,
            datePieSlices,
            chartDialogLoading,
            chartContentReady,
            onChartDialogOpened,
            onChartDialogClosed,
            onChartReady,
            shopPieVisible,
            shopPieMetric,
            shopPieSlices,
            openShopPie,
            openChart,
            tableWrapperRef,
            paginationRef,
            filterBarRef,
            currencySymbol,
            syncSaleLoading,
            syncSale,
            exportSaleLoading,
            exportSale
        }
    }
}
</script>

<style scoped>
.sale-calendar-wrapper {
    /* padding: 20px 0 0 0; */
    background: #f5f7fa;
    min-height: calc(100vh - 70px);
}

.content-card {
    background: #ffffff;
    border-radius: 6px;
    padding: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
    display: flex;
    flex-direction: column;
    min-height: calc(100vh - 90px);
}

.filter-bar {
    padding-bottom: 6px;
    margin-bottom: 6px;
    border-bottom: 1px solid #f0f2f5;
}

.filter-select {
    min-width: 160px;
}

.filter-bar :deep(.el-select .el-input__wrapper) {
    min-height: 32px;
    padding: 0 8px;
}

.filter-bar :deep(.el-input__inner) {
    font-size: 13px;
}

.filter-bar :deep(.el-button) {
    padding: 6px 14px;
}

.filter-datepicker :deep(.el-date-editor) {
    height: 30px;
}

/* 选中标签样式：浅蓝色背景，字体加深，垂直居中 */
.filter-bar :deep(.el-select__tags .el-tag) {
    background-color: #e6f3ff;
    border-color: #b3d9ff;
    color: #333;
    font-weight: 500;
    display: inline-flex;
    align-items: center;
    line-height: 1;
}

.filter-bar :deep(.el-select__tags .el-tag .el-tag__close) {
    color: #666;
}

.filter-bar :deep(.el-select__tags .el-tag .el-tag__close:hover) {
    color: #333;
    background-color: #b3d9ff;
}

.table-wrapper {
    padding-top: 4px;
    overflow-x: auto;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
}

.table-scroll {
    flex: 1;
    min-height: 0;
    overflow: hidden;
}

.table-footer {
    flex-shrink: 0;
    padding-top: 12px;
    border-top: 1px solid #f0f2f5;
    display: flex;
    justify-content: flex-end;
    background: #fff;
}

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

.chart-dialog__body {
    padding: 12px;
    overflow: auto;
    text-align: center;
}

.chart-dialog__canvas {
    position: relative;
    min-height: 420px;
}

.pie-toolbar {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    gap: 12px;
    margin-bottom: 8px;
}

.pie-hint {
    font-size: 12px;
    color: #909399;
}

.chart-dialog :deep(.el-dialog__body) {
    padding: 12px;
}

.trend-mini-chart__empty {
    font-size: 12px;
    color: #909399;
}

.date-cell {
    display: flex;
    flex-direction: column;
    gap: 4px;
    /* padding: 4px 0; */
}

.date-order-count {
    font-size: 12px;
    color: #606266;
}

.date-order-amount {
    font-size: 12px;
    color: #409eff;
    font-weight: 500;
}

:deep(.el-table th) {
    white-space: normal;
    line-height: 1.4;
    padding: 8px 4px;
}

:deep(.el-table .cell) {
    white-space: normal;
    word-break: break-word;
}

:deep(.el-table) {
    min-width: 100%;
}

:deep(.el-table__footer-wrapper) {
    font-weight: 600;
}

:deep(.el-table__footer-wrapper .cell) {
    text-align: center;
    white-space: pre-line;
    line-height: 1.5;
    font-size: 13px;
    /* padding: 4px 4px; */
}
</style>
