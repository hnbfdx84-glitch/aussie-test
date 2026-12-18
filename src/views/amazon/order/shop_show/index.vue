<template>
  <div class="shop-show-wrapper">
    <div class="content-card">
      <div class="filter-bar" ref="filterBarRef">
        <el-space wrap :size="8" alignment="center">
          <el-select v-model="shopName" style="width: 220px" placeholder="店铺账号" clearable
                     filterable>
            <el-option v-for="item in shopData" :key="item.value" :label="item.label" :value="item.value"/>
          </el-select>

          <Datepicker class="filter-datepicker" ref="datePickerRef" @changedate="changedate"/>

          <el-select v-model="regionList" style="width: 180px" placeholder="站点" clearable
                     filterable multiple collapse-tags collapse-tags-tooltip>
            <el-option v-for="item in regionOptions" :key="item.value" :label="item.label"
                       :value="item.value"/>
          </el-select>

          <el-select v-model="currencyCode" style="width: 180px" placeholder="站点币种" clearable>
            <el-option v-for="item in currencyList" :key="item.id" :label="item.name" :value="item.id"/>
          </el-select>

          <el-button type="primary" :loading="searchLoading" @click="() => handleSearch(true)">
            <el-icon>
              <Search/>
            </el-icon>
            查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon>
              <Refresh/>
            </el-icon>
            重置
          </el-button>

          <el-button v-hasPerm="'erp:shop:show:export'" type="primary" :loading="exportLoading" @click="handleExport">
            <el-icon>
              <Download/>
            </el-icon>
            导出
          </el-button>

          <el-button @click="openColumnDialog">
            <el-icon>
              <Setting/>
            </el-icon>
            列配置
          </el-button>
        </el-space>
      </div>

      <div class="table-wrapper" ref="tableWrapperRef">
        <div class="table-scroll">
          <el-table :data="tableData" v-loading="loading" border stripe style="width: 100%" :max-height="tableHeight"
                    :header-cell-style="{ background: '#f5f7fa', color: '#606266', textAlign: 'center' }"
                    :cell-style="{ textAlign: 'center' }" :show-summary="true" :summary-method="getSummaries"
                    @sort-change="handleSortChange" @selection-change="handleSelectionChange">
            <el-table-column type="selection" width="55" align="center"/>

            <el-table-column prop="sellerName" label="站点/账号" min-width="240" fixed="left">
              <template #default="{ row }">
                <el-space>
                  <span class="flag-emoji">{{ getCountryFlag(row.region) }}</span>
                  <span>{{ row.sellerName }}</span>
                </el-space>
              </template>
            </el-table-column>

            <!--                        <el-table-column prop="currencyCode" label="币种" min-width="100">-->
            <!--                            <template #default="{ row }">-->
            <!--                                {{ row.currencyCode }}-->
            <!--                            </template>-->
            <!--                        </el-table-column>-->

            <el-table-column v-if="isColumnVisible('salesCount')" prop="salesCount" label="销量" min-width="100"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.salesCount) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('salesAmount')" prop="salesAmount" label="销售额" min-width="140"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatCurrency(row.salesAmount, row.currencyCode) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('claimsAmount')" prop="claimsAmount" label="索赔金额" min-width="140"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatCurrency(row.claimsAmount, row.currencyCode) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('unitsRefunded')" prop="unitsRefunded" label="退款量" min-width="120"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.unitsRefunded) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('refundRate')" prop="refundRate" label="退款率" min-width="100"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatPercent(row.refundRate) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('returnsCount')" prop="returnsCount" label="退货量" min-width="120"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.returnsCount) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('returnRate')" prop="returnRate" label="退货率" min-width="100"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatPercent(row.returnRate) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('sessions')" prop="sessions" label="买家访问次数" min-width="140"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.sessions) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('pageViews')" prop="pageViews" label="页面浏览量" min-width="130"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.pageViews) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('conversionRate')" prop="conversionRate" label="转化率"
                             min-width="100" sortable="custom">
              <template #default="{ row }">
                {{ formatPercent(row.conversionRate) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('adCvr')" prop="adCvr" label="广告CVR" min-width="140"
                             sortable="custom">
              <template #header>
                                <span class="header-label">
                                    广告CVR
                                    <el-tooltip content="广告销量占广告点击比例" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatPercent(row.adCvr) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('impressions')" prop="impressions" label="曝光量" min-width="120"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.impressions) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('clicks')" prop="clicks" label="点击量" min-width="120"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatNumber(row.clicks) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('ctr')" prop="ctr" label="CTR" min-width="120" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    CTR
                                    <el-tooltip content="点击量占曝光比例" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatPercent(row.ctr) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('cpc')" prop="cpc" label="CPC" min-width="140" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    CPC
                                    <el-tooltip content="平均每次点击成本" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatCurrency(row.cpc, row.currencyCode) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('adCost')" prop="adCost" min-width="140" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    花费
                                    <el-tooltip content="广告花费总额" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatCurrency(row.adCost, row.currencyCode) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('acos')" prop="acos" min-width="120" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    ACOS
                                    <el-tooltip content="广告花费占广告销售额比例" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatPercent(row.acos) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('acots')" prop="acots" min-width="120" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    ACoTS
                                    <el-tooltip content="广告花费占总销售额比例" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatPercent(row.acots) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('asots')" prop="asots" min-width="120" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    ASoTS
                                    <el-tooltip content="广告销售额占总销售额比例" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatPercent(row.asots) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('adUnits')" prop="adUnits" min-width="140" sortable="custom">
              <template #header>
                                <span class="header-label">
                                    广告销量
                                    <el-tooltip content="通过广告带来的销量" placement="top">
                                        <span class="header-help">?</span>
                                    </el-tooltip>
                                </span>
              </template>
              <template #default="{ row }">
                {{ formatNumber(row.adUnits) }}
              </template>
            </el-table-column>

            <el-table-column v-if="isColumnVisible('adSales')" prop="adSales" label="广告销售额" min-width="150"
                             sortable="custom">
              <template #default="{ row }">
                {{ formatCurrency(row.adSales, row.currencyCode) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </div>

    <!-- 自定义列对话框 -->
    <el-dialog v-model="columnDialogVisible" title="自定义列表展示字段" width="650px" :close-on-click-modal="false">
      <div class="column-settings">
        <div class="settings-toolbar">
          <el-space>
            <el-button size="small" @click="selectAllColumns">全选</el-button>
            <el-button size="small" @click="deselectAllColumns">全不选</el-button>
            <el-button size="small" @click="resetToDefault">恢复默认</el-button>
          </el-space>
        </div>

        <div class="settings-content">
          <div v-for="(group, groupIndex) in columnGroups" :key="groupIndex" class="setting-section">
            <div class="section-title">{{ group.title }}</div>
            <div class="section-items">
              <el-checkbox-group v-model="tempSelectedColumns">
                <el-checkbox
                    v-for="col in group.columns.filter(c => !c.alwaysVisible)"
                    :key="col.prop"
                    :label="col.prop">
                  {{ col.label }}
                </el-checkbox>
              </el-checkbox-group>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
                <span class="dialog-footer">
                    <el-button @click="columnDialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="confirmColumnSelection">确定</el-button>
                </span>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {nextTick, onBeforeUnmount, onMounted, ref} from 'vue'
import {ElMessage} from 'element-plus'
import {Check, Close, Refresh, RefreshRight, Search, Setting} from '@element-plus/icons-vue'
import Datepicker from '@/components/header/datepicker.vue'
import shopShowApi from '@/api/amazon/order/shopShowApi.js'
import {userSelectList} from '@/api/amazon/shop/shop.js'
import orderRuleApi from '@/api/erp/order/orderRuleApi.js'
import {formatFloat, getCurrencyMark} from '@/utils/index.js'
import downloadFile from '@/utils/download-handler'
import {
  columnGroups,
  defaultColumns,
  getAllOptionalColumnProps,
  isColumnVisible as checkColumnVisible
} from '@/api/amazon/order/shopShowColumConfig.js'

export default {
  name: 'ShopShow',
  components: {
    Datepicker,
    Search,
    Refresh,
    Setting,
    Check,
    Close,
    RefreshRight
  },
  setup() {
    // 搜索条件
    const platformCode = ref('AMAZON')
    const regionList = ref([])
    const shopName = ref('')
    const dateRange = ref(null)
    const datePickerRef = ref(null)
    const currencyCode = ref('')

    // 下拉选项数据
    const regionOptions = ref([
      {label: 'UK', value: 'UK'},
      {label: 'DE', value: 'DE'},
      {label: 'FR', value: 'FR'},
      {label: 'IT', value: 'IT'},
      {label: 'ES', value: 'ES'},
      {label: 'US', value: 'US'},
      {label: 'CA', value: 'CA'},
      {label: 'JP', value: 'JP'},
      {label: 'AU', value: 'AU'},
      {label: 'MX', value: 'MX'},
      {label: 'SE', value: 'SE'},
      {label: 'NL', value: 'NL'},
      {label: 'IE', value: 'IE'},
      {label: 'BE', value: 'BE'},
      {label: 'PL', value: 'PL'},
      {label: 'NZ', value: 'NZ'},
      {label: 'CZ', value: 'CZ'}
    ])

    const shopData = ref([])
    const currencyList = ref([])

    // 获取店铺列表
    function getShopData() {
      const params = {}
      params.platformCode = platformCode.value || 'AMAZON'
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

    // 获取币种列表
    function getCurrencyData() {
      orderRuleApi.getCurrencyList().then((res) => {
        if (res.code == 201) {
          currencyList.value = (res.data || []).map(item => ({
            name: item.name || item.code,
            id: item.code || item.id
          }))
        } else {
          currencyList.value = []
        }
      }).catch((error) => {
        console.error('获取币种列表失败:', error)
        currencyList.value = []
      })
    }

    // 表格数据
    const tableData = ref([])
    const rawTableData = ref([])
    const summaryData = ref(null)
    const selectedRows = ref([])
    const loading = ref(false)
    const searchLoading = ref(false)
    const exportLoading = ref(false)
    const isResettingDate = ref(false)

    // 排序数据（前端排序）
    const sortField = ref('')
    const sortOrder = ref('')

    // 表格可视高度
    const tableHeight = ref(520)
    const tableWrapperRef = ref(null)
    const filterBarRef = ref(null)

    // 自定义列配置
    const columnDialogVisible = ref(false)
    const selectedColumns = ref([])
    const tempSelectedColumns = ref([]) // 临时存储对话框中的选择

    // 使用导入的配置
    const allColumnGroups = ref(columnGroups)

    // 获取当前可见的列配置
    function getVisibleColumns() {
      const allColumns = []
      allColumnGroups.value.forEach(group => {
        group.columns.forEach(col => {
          if (col.alwaysVisible || selectedColumns.value.includes(col.prop)) {
            allColumns.push({
              ...col,
              visible: true
            })
          }
        })
      })
      return allColumns
    }

    // 打开列配置对话框
    function openColumnDialog() {
      // 将当前已显示的列（排除固定列）复制到临时变量
      tempSelectedColumns.value = [...selectedColumns.value]
      columnDialogVisible.value = true
    }

    // 全选
    function selectAllColumns() {
      tempSelectedColumns.value = getAllOptionalColumnProps()
    }

    // 取消全选
    function deselectAllColumns() {
      tempSelectedColumns.value = []
    }

    // 恢复默认
    function resetToDefault() {
      tempSelectedColumns.value = [...defaultColumns]
          .filter(prop => !['sellerName', 'currencyCode'].includes(prop))
    }

    // 列选择变化（只改变临时变量）
    function handleColumnChange() {
      // 不实时更新，等待用户点击确定
    }

    // 确认列选择
    function confirmColumnSelection() {
      // 将临时选择应用到实际变量
      selectedColumns.value = [...tempSelectedColumns.value]
      columnDialogVisible.value = false
      ElMessage.success('列配置已更新')
    }

    // 检查列是否应该显示（包装函数）
    function isColumnVisible(prop) {
      return checkColumnVisible(prop, selectedColumns.value)
    }

    function updateTableHeight() {
      nextTick(() => {
        const wrapperRect = tableWrapperRef.value?.getBoundingClientRect()
        if (!wrapperRect) return
        const reserveGap = 32
        const available = window.innerHeight - wrapperRect.top - reserveGap
        tableHeight.value = Math.max(available, 320)
      })
    }

    // 日期变化
    function changedate(dates) {
      dateRange.value = dates
      if (isResettingDate.value) {
        isResettingDate.value = false
        return
      }
      if (dates && dates.start && dates.end) {
        handleSearch(true)
      }
    }

    // 格式化数字
    function formatNumber(num) {
      if (num === null || num === undefined) return '0'
      return Number(num).toLocaleString()
    }

    // 格式化金额
    function formatCurrency(amount, currency) {
      if (!amount && amount !== 0) return '-'
      const symbol = getCurrencyMark(currency) || currency || ''
      const num = Number(amount)
      if (Number.isNaN(num)) return '-'
      const formattedAmount = num.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
      return `${symbol} ${formattedAmount}`
    }

    // 格式化百分比
    function formatPercent(value) {
      if (!value && value !== 0) return '-'
      return `${formatFloat(parseFloat(value) * 100, 2)}%`
    }

    // 获取国旗图标
    function getCountryFlag(region) {
      const flagMap = {
        UK: '🇬🇧',
        GB: '🇬🇧',
        DE: '🇩🇪',
        FR: '🇫🇷',
        IT: '🇮🇹',
        ES: '🇪🇸',
        US: '🇺🇸',
        CA: '🇨🇦',
        JP: '🇯🇵',
        AU: '🇦🇺',
        MX: '🇲🇽',
        SE: '🇸🇪',
        NL: '🇳🇱',
        IE: '🇮🇪',
        BE: '🇧🇪',
        PL: '🇵🇱',
        NZ: '🇳🇿',
        CZ: '🇨🇿'
      }
      return flagMap[region] || '🌐'
    }

    // 排序变化处理
    function handleSortChange({column, prop, order}) {
      if (order) {
        sortField.value = prop
        sortOrder.value = order === 'ascending' ? 'asc' : 'desc'
      } else {
        sortField.value = ''
        sortOrder.value = ''
      }

      // 仅前端排序，不重新请求接口
      if (!sortField.value || !sortOrder.value) {
        tableData.value = [...rawTableData.value]
        return
      }

      const direction = sortOrder.value === 'asc' ? 1 : -1
      tableData.value = [...rawTableData.value].sort((a, b) => {
        const av = a?.[sortField.value]
        const bv = b?.[sortField.value]

        // 空值统一放后面
        const aEmpty = av === null || av === undefined || av === ''
        const bEmpty = bv === null || bv === undefined || bv === ''
        if (aEmpty && bEmpty) return 0
        if (aEmpty) return 1
        if (bEmpty) return -1

        // 数值优先按数值比较
        const na = Number(av)
        const nb = Number(bv)
        const bothNumeric = !Number.isNaN(na) && !Number.isNaN(nb)
        if (bothNumeric) {
          return (na - nb) * direction
        }

        // 兜底按字符串比较
        return String(av).localeCompare(String(bv)) * direction
      })
    }

    function buildQueryParams() {
      const params = {
        platformCode: platformCode.value || 'AMAZON'
      }
      if (regionList.value.length > 0) {
        params.regionList = regionList.value
      }
      if (shopName.value) {
        params.shopName = shopName.value
      }
      if (dateRange.value?.start) {
        params.startDate = toDateOnlyText(dateRange.value.start)
      }
      if (dateRange.value?.end) {
        params.endDate = toDateOnlyText(dateRange.value.end)
      }
      // 币种默认不传，仅在用户选择后带上
      if (currencyCode.value) {
        params.currencyCode = currencyCode.value
      }
      return params
    }

    function toDateOnlyText(value) {
      if (!value) return ''
      return String(value).split(' ')[0]
    }

    function getExportFileName(params) {
      const start = toDateOnlyText(params.startDate)
      const end = toDateOnlyText(params.endDate)
      if (start && end) {
        return `店铺表现_${start}_${end}.xlsx`
      }
      return '店铺表现.xlsx'
    }

    // 查询数据
    function handleSearch() {
      if (loading.value || searchLoading.value) return

      loading.value = true
      searchLoading.value = true
      selectedRows.value = []

      const params = buildQueryParams()

      console.log('请求参数:', params)

      shopShowApi.getShowListByPage(params).then((res) => {
        console.log('API响应:', res)

        if (res.data && Array.isArray(res.data)) {
          // 查找 sellerName === '合计' 的行作为合计数据
          const summaryRow = res.data.find(item => item.sellerName === '合计')

          if (summaryRow) {
            summaryData.value = summaryRow
            console.log('找到合计行:', summaryData.value)

            // 过滤掉合计行，只保留数据行
            const dataList = res.data.filter(item => item.sellerName !== '合计')
            rawTableData.value = dataList
            tableData.value = [...dataList]
          } else {
            // 没有合计行
            summaryData.value = null
            rawTableData.value = res.data
            tableData.value = [...res.data]
          }

          if (tableData.value.length > 0) {
            console.log('第一条数据:', tableData.value[0])
          }
        } else {
          rawTableData.value = []
          summaryData.value = null
          tableData.value = []
        }

        loading.value = false
        searchLoading.value = false
        updateTableHeight()
      }).catch((error) => {
        console.error('获取数据失败:', error)
        ElMessage.error('获取数据失败，请稍后重试')
        rawTableData.value = []
        summaryData.value = null
        tableData.value = []
        loading.value = false
        searchLoading.value = false
        updateTableHeight()
      })
    }

    // 导出 Excel
    function handleExport() {
      const params = buildQueryParams()

      // 添加自定义列配置到导出参数（必传）
      // 获取当前显示的所有列（包括固定列和可选列）
      const visibleColumns = []

      // 检查固定列是否应该导出（根据isColumnVisible的结果）
      if (isColumnVisible('sellerName')) {
        visibleColumns.push('sellerName')
      }
      if (isColumnVisible('currencyCode')) {
        visibleColumns.push('currencyCode')
      }

      // 添加用户选择的可选列
      selectedColumns.value.forEach(prop => {
        visibleColumns.push(prop)
      })

      // startDate、endDate、sellerName 必须在 visibleColumns 中（必传）
      const requiredColumns = ['startDate', 'endDate', 'sellerName']
      requiredColumns.forEach(col => {
        if (!visibleColumns.includes(col)) {
          visibleColumns.unshift(col)
        }
      })

      // visibleColumns 必传，至少包含当前显示的列和必填列
      params.visibleColumns = visibleColumns

      if (selectedRows.value.length > 0) {
        const indexCoverList = selectedRows.value
            .map(item => item?.indexCover)
            .filter(item => item)
        if (indexCoverList.length > 0) {
          params.indexCoverList = [...new Set(indexCoverList)]
        }
      }

      const filename = getExportFileName(params)
      exportLoading.value = true
      shopShowApi.exportShopShow(params).then((res) => {
        downloadFile.downloadError(res.data, filename)
        ElMessage.success('导出成功')
      }).catch((error) => {
        console.error('导出失败:', error)
        downloadFile.downloadFail(error, filename)
      }).finally(() => {
        exportLoading.value = false
      })
    }

    function handleSelectionChange(selection) {
      selectedRows.value = selection || []
    }

    // 表格汇总方法
    function getSummaries(param) {
      const {columns, data} = param
      const sums = []

      columns.forEach((column, index) => {
        if (index === 1) {
          sums[index] = '合计'
          return
        }

        // 站点/账号列不汇总
        if (column.property === 'sellerName') {
          sums[index] = ''
          return
        }

        // 使用接口返回的合计数据
        if (summaryData.value) {
          const summaryValue = summaryData.value[column.property]

          if (summaryValue === null || summaryValue === undefined) {
            sums[index] = ''
            return
          }

          // 金额字段格式化 - 使用合计行自己的 currencyCode
          if (['salesAmount', 'adCost', 'adSales', 'claimsAmount', 'cpc'].includes(column.property)) {
            const currency = summaryData.value.currencyCode || (data.length > 0 ? data[0].currencyCode : '')
            sums[index] = formatCurrency(summaryValue, currency)
            return
          }

          // 整型字段格式化
          if (['salesCount', 'adUnits', 'unitsRefunded', 'returnsCount', 'sessions', 'pageViews', 'impressions', 'clicks'].includes(column.property)) {
            sums[index] = formatNumber(summaryValue)
            return
          }

          // 百分比字段格式化
          if (['acos', 'acots', 'asots', 'returnRate', 'refundRate', 'conversionRate', 'adCvr', 'ctr'].includes(column.property)) {
            sums[index] = formatPercent(summaryValue)
            return
          }

          sums[index] = ''
          return
        }

        // 没有合计数据时显示空值
        sums[index] = ''
      })

      return sums
    }

    // 重置
    function handleReset() {
      platformCode.value = 'AMAZON'
      regionList.value = []
      shopName.value = ''

      // 重新加载店铺列表
      getShopData()

      // 重置币种为空（默认不传）
      currencyCode.value = ''

      // 重置日期为最近7天
      const end = new Date()
      const start = new Date()
      start.setDate(start.getDate() - 6)
      dateRange.value = {
        start: formatDate(start),
        end: formatDate(end)
      }

      // 同步日期组件
      isResettingDate.value = true
      datePickerRef.value?.setValue([start, end])

      sortField.value = ''
      sortOrder.value = ''

      handleSearch()
    }

    // 格式化日期
    function formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
    }

    // 初始化
    onMounted(() => {
      // 获取下拉数据
      getShopData()
      getCurrencyData()

      // 初始化默认显示的列（排除固定列）
      selectedColumns.value = [...defaultColumns]
          .filter(prop => !['sellerName', 'currencyCode'].includes(prop))

      // 默认设置最近7天（包含今天）
      const end = new Date()
      const start = new Date()
      start.setDate(start.getDate() - 6)

      dateRange.value = {
        start: formatDate(start),
        end: formatDate(end)
      }

      console.log('默认日期范围:', dateRange.value)

      nextTick(() => {
        updateTableHeight()
      })

      window.addEventListener('resize', updateTableHeight)
    })

    onBeforeUnmount(() => {
      window.removeEventListener('resize', updateTableHeight)
    })

    return {
      platformCode,
      regionList,
      shopName,
      currencyCode,
      regionOptions,
      shopData,
      currencyList,
      tableData,
      loading,
      searchLoading,
      exportLoading,
      tableHeight,
      datePickerRef,
      tableWrapperRef,
      filterBarRef,
      changedate,
      handleSearch,
      handleExport,
      handleSelectionChange,
      handleReset,
      handleSortChange,
      getSummaries,
      formatNumber,
      formatCurrency,
      formatPercent,
      getCountryFlag,
      columnDialogVisible,
      selectedColumns,
      tempSelectedColumns,
      columnGroups: allColumnGroups,
      openColumnDialog,
      selectAllColumns,
      deselectAllColumns,
      resetToDefault,
      handleColumnChange,
      confirmColumnSelection,
      isColumnVisible
    }
  }
}
</script>

<style scoped>
.shop-show-wrapper {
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

.filter-bar :deep(.el-select .el-select__wrapper),
.filter-bar :deep(.el-date-editor .el-input__wrapper),
.filter-bar :deep(.el-date-editor.el-input__wrapper) {
  min-height: 32px;
  height: 32px;
}

.filter-bar :deep(.el-button) {
  height: 32px;
  padding: 0 14px;
}

.filter-datepicker :deep(.el-date-editor),
.filter-datepicker :deep(.el-range-editor) {
  height: 32px;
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
  overflow: auto;
}

.table-footer {
  flex-shrink: 0;
  padding-top: 12px;
  border-top: 1px solid #f0f2f5;
  display: flex;
  justify-content: flex-end;
  background: #fff;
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

:deep(.el-table__footer-wrapper) {
  font-weight: 600;
}

:deep(.el-table__footer-wrapper td) {
  text-align: center !important;
}

:deep(.el-table__footer-wrapper .cell) {
  text-align: center !important;
}

.flag-emoji {
  font-size: 16px;
  line-height: 1;
}

.header-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.header-help {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 15px;
  height: 15px;
  border: 1px solid #d6d9df;
  border-radius: 50%;
  color: #a8adb7;
  font-size: 11px;
  font-weight: 600;
  background: #fff;
  line-height: 1;
  cursor: help;
  box-sizing: border-box;
  transition: all 0.2s ease;
}

.header-help:hover {
  color: #7f8591;
  border-color: #bcc2cc;
  background: #f7f8fa;
}

.column-settings {
  min-height: 300px;
}

.settings-toolbar {
  padding: 8px 0;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 8px;
}

.settings-content {
  max-height: 400px;
  overflow-y: auto;
}

.setting-section {
  margin-bottom: 15px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid #409eff;
}

.section-items {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.section-items .el-checkbox {
  margin-right: 0;
  width: calc(33.33% - 8px);
  min-width: 140px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>