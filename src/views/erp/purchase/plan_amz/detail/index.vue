<template>
  <div class="el-white-bg plan-detail-page" v-loading="loading">
    <!-- 顶部操作栏 -->
    <div class="detail-header">
      <div class="header-left">
        <el-button :icon="ArrowLeft" size="small" @click="goBack">返回</el-button>
        <span class="plan-no">{{ planDetail.planNo || '订单详情' }}</span>
        <el-tag v-if="planDetail.planStatus !== undefined && planDetail.planStatus !== null" :type="statusTagType(planDetail.planStatus)">
          {{ statusMap[planDetail.planStatus] }}
        </el-tag>
      </div>
      <div class="header-actions">
        <el-button type="primary" :icon="Download" :loading="downloading" :disabled="!planDetail.id" @click="downloadPlan">
          下载订单信息
        </el-button>
      </div>
    </div>

    <!-- 规划信息 -->
    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Document/></el-icon>
          <span>规划信息</span>
        </div>
      </template>
      <el-descriptions :column="3" border >
        <el-descriptions-item label="订单号">{{ planDetail.planNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="产品线">{{ planDetail.lineName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag v-if="planDetail.planStatus !== undefined && planDetail.planStatus !== null" :type="statusTagType(planDetail.planStatus)">
            {{ statusMap[planDetail.planStatus] }}
          </el-tag>
          <span v-else>-</span>
        </el-descriptions-item>
        <el-descriptions-item label="币种">{{ planDetail.currency || '-' }}</el-descriptions-item>
        <el-descriptions-item label="货柜类型">{{ containerText }}</el-descriptions-item>
        <el-descriptions-item label="总货柜数量">{{ planDetail.totalContainer ?? '-' }}</el-descriptions-item>
        <el-descriptions-item label="出货日期">{{ planDetail.shipmentDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="ETA 到港时间">{{ planDetail.etaDate || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采购">{{ planDetail.purchaseName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="采购助理">{{ planDetail.followOrderName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="运营专员">{{ planDetail.operateNameStr || '-' }}</el-descriptions-item>
        <el-descriptions-item label="审核时间">{{ planDetail.auditTime || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="3">{{ planDetail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- SKU 明细 -->
    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Goods/></el-icon>
          <span>SKU 明细</span>
          <span class="sku-count-tip">共 {{ skuList.length }} 条</span>
        </div>
      </template>
      <el-table :data="skuList" :border="true" show-summary :summary-method="getSummaries" empty-text="暂无SKU明细">
        <el-table-column label="组合SKU">
          <template #default="{ row }">{{ row.mainSku  }}</template>
        </el-table-column>
        <el-table-column label="组合SKU数量">
          <template #default="{ row }">{{ row.mainSkuCount  }}</template>
        </el-table-column>
        <el-table-column label="SKU">
          <template #default="{ row }">{{ row.sku }}</template>
        </el-table-column>
        <el-table-column label="采购价" prop="fobPrice"/>
        <el-table-column label="关联数量">
          <template #default="{ row }">{{ row.mainSkuCount && row.skuCount ? row.skuCount/row.mainSkuCount : '-' }}</template>
        </el-table-column>
        <el-table-column label="仓库SKU数量" prop="skuCount"/>
        <el-table-column label="汇总金额" prop="amount">
          <template #default="{ row }">{{ formatSkuAmount(row) }}</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import {computed, onMounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ArrowLeft, Document, Download, Goods} from '@element-plus/icons-vue'
import planOrderApi from '@/api/erp/purchase/plan/planOrderApi.js'
import {listDictsByCode} from '@/api/sys/admin/dict'
import {planStatusMap, planStatusTag, resolvePlanExtra} from '../planExtra.js'

const route = useRoute()
const router = useRouter()
const planId = route.query.id
const planNo = route.query.planNo

const loading = ref(false)
const downloading = ref(false)
const planDetail = ref({})
const containerOptions = ref([])

const skuList = computed(() => planDetail.value.purchasePlanSkuList || [])
const statusMap = planStatusMap

function statusTagType(status){
  return planStatusTag(status)
}

const containerText = computed(() => {
  const value = planDetail.value.container
  if (value === undefined || value === null || value === '') return '-'
  const found = containerOptions.value.find(item => String(item.value) === String(value) || item.name === value)
  return found ? found.name : value
})

function applyExtra(record){
  const extra = resolvePlanExtra(record.id || planId, record)
  const remote = Array.isArray(record.purchasePlanSkuList) ? record.purchasePlanSkuList : []
  if (!remote.length && extra.skus && extra.skus.length) {
    record.purchasePlanSkuList = extra.skus.map(item => ({
      sku: item.mainSku || item.sku,
      mainSku: item.mainSku || item.sku,
      fobPrice: item.price,
      skuCount: item.qty,
    }))
  }
}

onMounted(() => {
  listDictsByCode('CONTAINER_TYPE').then(res => {
    containerOptions.value = res.data || []
  }).catch(() => {})
  if (!planNo && !planId) {
    return
  }
  loading.value = true
  planOrderApi.list({
    currentpage: 1,
    pagesize: 50,
    planNo: planNo,
    productLineIdList: [],
    purchaserIds: []
  }).then(res => {
    let records = (res.data && res.data.records) || []
    planDetail.value = records.find(item => String(item.id) === String(planId)) || records[0] || {id: planId, planNo}
    applyExtra(planDetail.value)
  }).catch(() => {
    planDetail.value = {id: planId, planNo}
    applyExtra(planDetail.value)
  }).finally(() => {
    loading.value = false
  })
})

function goBack(){
  router.back()
}

// 行金额：采购价 * 仓库SKU数量
function calcSkuAmount(row){
  const price = Number(row && row.fobPrice)
  const qty = Number(row && row.skuCount)
  if (!Number.isFinite(price) || !Number.isFinite(qty)) return null
  return Math.round(price * qty * 100) / 100
}

function formatSkuAmount(row){
  const amount = calcSkuAmount(row)
  return amount === null ? '-' : amount
}

// 合计行：第一列显示 Total，数量列/金额列求和，其余列显示 -
function getSummaries(param){
  const {columns, data} = param
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = 'Total'
      return
    }
    if (column.property === 'skuCount') {
      sums[index] = data.reduce((prev, item) => prev + (Number(item.skuCount) || 0), 0)
    } else if (column.property === 'amount') {
      const total = data.reduce((prev, item) => prev + (calcSkuAmount(item) || 0), 0)
      sums[index] = Math.round(total * 100) / 100
    } else {
      sums[index] = '-'
    }
  })
  return sums
}

// 下载订单信息（后端生成Excel，blob下载）
function downloadPlan(){
  downloading.value = true
  planOrderApi.exportPlanData({id: planDetail.value.id, planNo: planDetail.value.planNo}).finally(() => {
    downloading.value = false
  })
}
</script>

<style scoped>
.plan-detail-page{
  padding: 16px;
}
.detail-header{
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.header-left,
.header-actions{
  display: flex;
  align-items: center;
  gap: 12px;
}
.plan-no{
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}
.form-section-card{
  margin-bottom: 16px;
}
.section-header{
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #303133;
}
.section-header .el-icon{
  margin-right: 8px;
  color: var(--el-color-primary);
}
.sku-count-tip{
  margin-left: 8px;
  font-size: 12px;
  font-weight: 400;
  color: #909399;
}
</style>
