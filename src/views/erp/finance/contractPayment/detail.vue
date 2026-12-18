<template>
  <div class="el-white-bg payment-detail-page" v-loading="loading">
    <div class="detail-header">
      <div class="header-left">
        <el-button :icon="ArrowLeft" size="small" @click="goBack">返回</el-button>
        <span class="plan-no">{{ detail.paymentNo || '请款单详情' }}</span>
        <el-tag :type="statusTagType(detail.status)" size="small">{{ statusText(detail.status) }}</el-tag>
      </div>
      <div class="header-right">
        <el-button
            :disabled="!attachmentFiles.length"
            @click="openPreview()"
        >预览附件</el-button>
        <el-button
            type="primary"
            :icon="Download"
            :loading="downloading"
            :disabled="!attachmentFiles.length"
            @click="downloadAttachment"
        >下载附件</el-button>
      </div>
    </div>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Document/></el-icon>
          <span>请款信息</span>
        </div>
      </template>
      <el-descriptions :column="3" border align="center" label-align="center">
        <el-descriptions-item label="请款单号">{{ detail.paymentNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="请款类型">{{ detail.paymentType || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="statusTagType(detail.status)" size="small">{{ statusText(detail.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="请款金额">{{ formatMoney(detail.requestAmount, detail.currency) }}</el-descriptions-item>
        <el-descriptions-item label="订金比例">{{ formatRatio(detail.depositRatio) }}</el-descriptions-item>
        <el-descriptions-item label="是否需要订金">{{ yesNoText(detail.needDepositFlag) }}</el-descriptions-item>
        <el-descriptions-item label="创建人">{{ detail.createName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ dateTimesFormat(detail.createTime) }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Checked/></el-icon>
          <span>请款确认项</span>
        </div>
      </template>
      <el-descriptions :column="4" border align="center" label-align="center">
        <el-descriptions-item label="是否涉及新SKU">{{ yesNoText(detail.involveNewSku) }}</el-descriptions-item>
        <el-descriptions-item label="SKU价格的变更">{{ yesNoText(detail.skuPriceChange) }}</el-descriptions-item>
        <el-descriptions-item label="是否涉及支付条款变更">{{ yesNoText(detail.paymentTermChange) }}</el-descriptions-item>
        <el-descriptions-item label="是否需要我司盖章回传">{{ yesNoText(detail.needCompanySeal) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="4">{{ detail.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><OfficeBuilding/></el-icon>
          <span>来源合同</span>
        </div>
      </template>
      <el-descriptions :column="3" border align="center" label-align="center">
        <el-descriptions-item label="合同单号">
          <el-link
              v-if="detail.contractOrderId"
              type="primary"
              :underline="false"
              @click="goContract"
          >{{ detail.contractOrderNo || '-' }}</el-link>
          <span v-else>{{ detail.contractOrderNo || '-' }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="规划订单号">{{ detail.sourcePurchasePlanNo || '-' }}</el-descriptions-item>
        <el-descriptions-item label="产品线">{{ detail.lineName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="供应商">{{ detail.supplierName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="买方" :span="2">{{ detail.buyerName || '-' }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="form-section-card" shadow="never">
      <template #header>
        <div class="section-header">
          <el-icon><Paperclip/></el-icon>
          <span>附件</span>
          <span class="sku-count-tip">共 {{ attachmentFiles.length }} 个</span>
        </div>
      </template>
      <el-table :data="attachmentFiles" :border="true" empty-text="暂无附件">
        <el-table-column label="来源" width="100" align="center">
          <template #default="{ row }">{{ row.category || '-' }}</template>
        </el-table-column>
        <el-table-column label="文件名" min-width="260" show-overflow-tooltip>
          <template #default="{ row }">{{ row.name }}</template>
        </el-table-column>
        <el-table-column label="类型" width="100" align="center">
          <template #default="{ row }">{{ (getExt(row.name || row.url) || '-').toUpperCase() }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openPreview([row])">预览</el-button>
            <el-button link type="primary" @click="downloadFile(row)">下载</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <AttachmentPreviewDialog
        v-model="previewVisible"
        :files="previewFiles"
        :title="`附件预览 - ${detail.paymentNo || ''}`"
        @deleted="onAttachmentDeleted"
    />
  </div>
</template>

<script>
export default { name: '财务请款单详情' }
</script>

<script setup>
import {computed, onMounted, ref} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {ArrowLeft, Checked, Document, Download, OfficeBuilding, Paperclip} from '@element-plus/icons-vue'
import {ElMessage} from 'element-plus'
import contractPaymentApi from '@/api/erp/purchase/contract/contractPaymentApi.js'
import {openPurchaseShip} from '@/utils/purchaseShipNav.js'
import {dateTimesFormat} from '@/utils/index.js'
import AttachmentPreviewDialog from './components/AttachmentPreviewDialog.vue'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const downloading = ref(false)
const previewVisible = ref(false)
const previewFiles = ref([])
const detail = ref({})

const statusMap = {
  0: '待提交',
  1: '待财务审核',
  2: '已驳回',
  3: '待付款',
  4: '已付款',
  5: '已作废',
}

const attachmentFiles = computed(() => {
  const files = []
  const purchaseList = Array.isArray(detail.value.purchaseAttachments) ? detail.value.purchaseAttachments : []
  purchaseList.forEach((item, index) => {
    if (!item?.url) return
    files.push({
      id: item.id,
      category: '采购',
      name: item.fileName || item.name || `采购附件${index + 1}`,
      url: item.url,
      fileExt: item.fileExt,
    })
  })
  const financeList = Array.isArray(detail.value.financeAttachments) ? detail.value.financeAttachments : []
  financeList.forEach((item, index) => {
    if (!item?.url) return
    files.push({
      id: item.id,
      category: '财务',
      name: item.fileName || item.name || `财务附件${index + 1}`,
      url: item.url,
      fileExt: item.fileExt,
    })
  })
  return files
})

function statusText(status){
  if (status === undefined || status === null || status === '') return '-'
  return statusMap[status] !== undefined ? statusMap[status] : status
}

function statusTagType(status){
  if (status === 2 || status === 5) return 'danger'
  if (status === 0 || status === 1 || status === 3) return 'warning'
  if (status === 4) return 'success'
  return 'info'
}

function yesNoText(value){
  if (value === 1 || value === true) return '是'
  if (value === 0 || value === false) return '否'
  return '-'
}

function formatRatio(value){
  if (value === undefined || value === null || value === '') return '-'
  return value + '%'
}

function formatMoney(value, currency){
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  const text = Number.isFinite(amount) ? amount.toFixed(2) : value
  const unit = currency || ''
  if (!unit) return text
  if (unit === 'USD' || unit === '$') return `$${text}`
  if (unit === 'CNY' || unit === 'RMB' || unit === '¥') return `¥${text}`
  return `${unit} ${text}`
}

function getExt(value){
  const text = String(value || '').split('?')[0].split('#')[0]
  const idx = text.lastIndexOf('.')
  if (idx < 0) return ''
  return text.slice(idx + 1).toLowerCase()
}

function goBack(){
  router.push({
    path: '/finance/contractPayment',
    query: {
      title: '合同请款',
      path: '/finance/contractPayment',
    },
  })
}

function goContract(){
  if (!detail.value.contractOrderId) return
  openPurchaseShip('contractDetail', {
    id: detail.value.contractOrderId,
    bizNo: detail.value.contractOrderNo || detail.value.contractOrderId,
  })
}

function openPreview(files){
  previewFiles.value = files && files.length ? files : attachmentFiles.value
  previewVisible.value = true
}

function loadDetail(){
  if (!route.query.id) {
    ElMessage.error('未找到请款单')
    return Promise.resolve()
  }
  loading.value = true
  return contractPaymentApi.detail({id: route.query.id}).then(res => {
    detail.value = (res && res.data) || {}
    previewFiles.value = attachmentFiles.value
  }).finally(() => {
    loading.value = false
  })
}

function onAttachmentDeleted(){
  loadDetail()
}

async function downloadFile(file){
  const url = String(file?.url || '').trim()
  if (!url) {
    ElMessage.warning('暂无附件可下载')
    return
  }
  downloading.value = true
  try {
    const response = await fetch(url)
    if (!response.ok) throw new Error(`download failed: ${response.status}`)
    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = objectUrl
    link.download = file.name || 'attachment'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(objectUrl)
  } catch (e) {
    window.open(url, '_blank')
  } finally {
    downloading.value = false
  }
}

function downloadAttachment(){
  if (!attachmentFiles.value.length) {
    ElMessage.warning('暂无附件可下载')
    return
  }
  downloadFile(attachmentFiles.value[0])
}

onMounted(() => {
  loadDetail()
})
</script>

<style scoped>
.payment-detail-page{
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
</style>
