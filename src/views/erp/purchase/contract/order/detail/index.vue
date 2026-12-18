<template>
  <div class="el-white-bg contract-detail-page" v-loading="loading">
    <div class="detail-header">
      <div class="header-left">
        <el-button :icon="ArrowLeft" size="small" @click="goBack">返回</el-button>
        <span class="plan-no">{{ detail.contractOrderNo || '合同详情' }}</span>
      </div>
      <div class="header-right">
        <el-button
            type="primary"
            :icon="Download"
            :loading="downloading"
            :disabled="!detail.piContractUrl"
            @click="downloadContract"
        >
          下载合同
        </el-button>
      </div>
    </div>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Document/></el-icon>
          <span>合同信息</span>
        </div>
      </template>
      <el-descriptions :column="3" border align="center" label-align="center">
        <el-descriptions-item label="合同单号">{{ detail.contractOrderNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="规划订单号">{{ detail.sourcePurchasePlanNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="Invoice No.">{{ detail.invoiceNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ detail.supplierName || detail.sellerNameZn || detail.supplierId || '-' }}</el-descriptions-item>
        <el-descriptions-item label="订金比例">{{ formatRatio(detail.depositRatio) }}</el-descriptions-item>
        <el-descriptions-item label="订金">{{ formatMoney(detail.deposit) }}</el-descriptions-item>
        <el-descriptions-item label="合同尾款">{{ formatMoney(detail.balancePayment) }}</el-descriptions-item>
        <el-descriptions-item label="合同总额">{{ contractTotal }}</el-descriptions-item>
        <el-descriptions-item label="FOB币种">{{ detail.fobCurrency || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ detail.createName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ dateTimesFormat(detail.createTime) }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><User/></el-icon>
          <span>买方信息</span>
        </div>
      </template>
      <el-descriptions :column="3" border align="center" label-align="center">
        <el-descriptions-item label="买方">{{ detail.buyerName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ detail.buyerAddr || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detail.buyerContact || '-' }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ detail.buyerContactPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱" :span="2">{{ detail.buyerContactEmail || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><OfficeBuilding/></el-icon>
          <span>供应商银行收款信息</span>
        </div>
      </template>
      <el-descriptions :column="3" border align="center" label-align="center">
        <el-descriptions-item label="卖方名称">{{ detail.sellerNameZn || detail.sellerNameEn || detail.supplierName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="卖方英文名">{{ detail.sellerNameEn || '-' }}</el-descriptions-item>
        <el-descriptions-item label="币种">{{ detail.sellerCurrency || '-' }}</el-descriptions-item>
        <el-descriptions-item label="收款人">{{ detail.sellerReceiver || '-' }}</el-descriptions-item>
        <el-descriptions-item label="收款账号">{{ detail.sellerReceivePaymentNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="SWIFT代码">{{ detail.sellerSwiftCode || '-' }}</el-descriptions-item>
        <el-descriptions-item label="银行名称">{{ detail.sellerBankName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="银行地址" :span="2">{{ detail.sellerBankAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="收款人地址" :span="3">{{ detail.sellerReceiverAddress || '-' }}</el-descriptions-item>
        <el-descriptions-item label="卖方地址" :span="3">{{ detail.sellerAddr || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ detail.sellerContactNameZn || detail.sellerContactNameEn || '-' }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ detail.sellerContactPhone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ detail.sellerContactEmail || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Goods/></el-icon>
          <span>SKU 明细</span>
          <span class="sku-count-tip">共 {{ skuList.length }} 条</span>
        </div>
      </template>
      <el-table :data="skuList" :border="true" show-summary :summary-method="getSummaries" empty-text="暂无SKU明细">
        <el-table-column label="组合SKU" prop="mainSku" min-width="140" align="center" show-overflow-tooltip/>
        <el-table-column label="组合SKU数量" prop="mainSkuCount" width="120" align="center"/>
        <el-table-column label="仓库SKU" prop="sku" min-width="140" align="center" show-overflow-tooltip/>
        <el-table-column label="型号" prop="model" min-width="120" align="center" show-overflow-tooltip/>
        <el-table-column label="颜色" prop="color" width="100" align="center" show-overflow-tooltip/>
        <el-table-column label="配置" prop="skuConfig" min-width="120" align="center" show-overflow-tooltip/>
        <el-table-column label="采购价" min-width="110" align="center">
          <template #default="{ row }">{{ formatMoney(row.purchasePrice) }}</template>
        </el-table-column>
        <el-table-column label="币别" prop="purchaseCurrency" width="80" align="center"/>
        <el-table-column label="关联数量" width="100" align="center">
          <template #default="{ row }">{{ row.relationCount != null ? row.relationCount : '-' }}</template>
        </el-table-column>
        <el-table-column label="仓库SKU数量" prop="skuCount" width="120" align="center"/>
        <el-table-column label="已用/可用" width="110" align="center">
          <template #default="{ row }">{{ (row.usedQty ?? 0) + ' / ' + (row.availableQty ?? 0) }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Coin/></el-icon>
          <span>附加费用</span>
        </div>
      </template>
      <el-table :data="feeRows" :border="true" empty-text="暂无附加费用">
        <el-table-column label="事项" prop="name" align="center"/>
        <el-table-column label="方向" width="100" align="center">
          <template #default="{ row }">{{ row.direction === 'minus' ? '减项' : '加项' }}</template>
        </el-table-column>
        <el-table-column label="金额" width="160" align="center">
          <template #default="{ row }">{{ formatMoney(row.amount) }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Tickets/></el-icon>
          <span>批次与订金</span>
        </div>
      </template>
      <el-table :data="batchList" :border="true" empty-text="暂无批次">
        <el-table-column label="批次号" prop="batchNo" min-width="180" align="center"/>
        <el-table-column label="订单号" prop="orderNo" min-width="180" align="center"/>
        <el-table-column label="分摊订金" min-width="140" align="center">
          <template #default="{ row }">{{ formatMoney(row.deposit) }}</template>
        </el-table-column>
        <el-table-column label="尾款" min-width="140" align="center">
          <template #default="{ row }">{{ formatMoney(row.balancePayment) }}</template>
        </el-table-column>
        <el-table-column label="使用状态" width="120" align="center">
          <template #default="{ row }">{{ row.useFlag === 1 || row.useFlag === true ? '已使用' : '未使用' }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Notebook/></el-icon>
          <span>合同条款</span>
          <span class="sku-count-tip">共 {{ contractTermsList.length }} 条</span>
        </div>
      </template>
      <div v-if="contractTermsList.length" class="contract-terms-list">
        <div v-for="(item, index) in contractTermsList" :key="index" class="contract-terms-item">
          <span class="contract-terms-index">{{ index + 1 }}</span>
          <span class="contract-terms-content">{{ item }}</span>
        </div>
      </div>
      <el-empty v-else description="暂无合同条款" :image-size="60"/>
    </el-card>
  </div>
</template>

<script>
export default { name: '合同详情' }
</script>

<script setup>
import {computed, onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import {ArrowLeft, Coin, Document, Download, Goods, Notebook, OfficeBuilding, Tickets, User} from '@element-plus/icons-vue'
import {ElMessage} from 'element-plus'
import contractOrderApi from '@/api/erp/purchase/contract/contractOrderApi.js'
import {FEE_ITEMS} from '@/views/erp/purchase/plan_amz/planExtra.js'
import {dateTimesFormat} from '@/utils/index.js'
import {openPurchaseShip} from '@/utils/purchaseShipNav.js'

const route = useRoute()
const loading = ref(false)
const downloading = ref(false)
const detail = ref({})

const statusMap = {0: '草稿', 1: '已生成'}

const batchList = computed(() => Array.isArray(detail.value.batchList) ? detail.value.batchList : [])
const skuList = computed(() => Array.isArray(detail.value.skuList) ? detail.value.skuList : [])
const contractTermsList = computed(() => {
  const terms = detail.value.contractTerms
  if (!Array.isArray(terms)) return []
  return terms.map(item => String(item || '').trim()).filter(Boolean)
})

const feeRows = computed(() => {
  const feeList = Array.isArray(detail.value.feeList) ? detail.value.feeList : []
  if (feeList.length) {
    return feeList
        .filter(item => item && (item.checked === true || item.checked === 1 || item.amount))
        .map(item => ({
          name: item.name || item.code || '-',
          direction: item.direction || 'add',
          amount: item.amount,
        }))
  }
  return FEE_ITEMS.map(item => ({
    name: item.name,
    direction: item.direction,
    amount: detail.value[item.code],
  })).filter(item => item.amount !== undefined && item.amount !== null && item.amount !== '')
})

const contractTotal = computed(() => {
  const deposit = Number(detail.value.deposit)
  const balance = Number(detail.value.balancePayment)
  if (!Number.isFinite(deposit) || !Number.isFinite(balance)) return '-'
  return (Math.round((deposit + balance) * 100) / 100).toFixed(2)
})

function statusText(status){
  if (status === undefined || status === null || status === '') return '-'
  return statusMap[status] !== undefined ? statusMap[status] : status
}

function formatMoney(value){
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  return Number.isFinite(amount) ? amount.toFixed(2) : value
}

function formatRatio(value){
  if (value === undefined || value === null || value === '') return '-'
  return value + '%'
}

function getSummaries({columns, data}){
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (column.property === 'skuCount' || column.property === 'mainSkuCount') {
      sums[index] = data.reduce((prev, item) => prev + (Number(item[column.property]) || 0), 0)
      return
    }
    sums[index] = ''
  })
  return sums
}

function goBack(){
  openPurchaseShip('contract')
}

async function downloadContract(){
  const url = String(detail.value.piContractUrl || '').trim()
  if (!url) {
    ElMessage.warning('暂无合同文件可下载')
    return
  }
  const fileName = `${detail.value.contractOrderNo || 'PI'}.xlsx`
  downloading.value = true
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`download failed: ${response.status}`)
    }
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = fileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(objectUrl)
  } catch (e) {
    // OSS 跨域或直链失败时，回退到新窗口打开
    window.open(url, '_blank')
  } finally {
    downloading.value = false
  }
}

onMounted(() => {
  if (!route.query.id) {
    ElMessage.error('未找到合同')
    return
  }
  loading.value = true
  contractOrderApi.detail({id: route.query.id}).then(res => {
    detail.value = (res && res.data) || {}
  }).finally(() => {
    loading.value = false
  })
})
</script>

<style scoped>
.contract-detail-page{
  padding: 16px;
}
.detail-header{
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}
.header-left{
  display: flex;
  align-items: center;
  gap: 12px;
}
.header-right{
  display: flex;
  align-items: center;
  gap: 8px;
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
  margin-left: 10px;
  font-size: 12px;
  font-weight: 400;
  color: #909399;
}
.contract-terms-list{
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.contract-terms-item{
  display: flex;
  gap: 10px;
  align-items: flex-start;
  line-height: 1.6;
  color: #303133;
}
.contract-terms-index{
  flex: none;
  min-width: 22px;
  height: 22px;
  border-radius: 11px;
  background: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
}
.contract-terms-content{
  flex: 1;
  word-break: break-word;
  white-space: pre-wrap;
}
</style>
