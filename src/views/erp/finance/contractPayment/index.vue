<template>
  <div class="el-white-bg" v-loading="loading">
    <div class="con-header" style="padding:16px 16px 0 16px;">
      <el-row>
        <el-space wrap>
          <el-button type="warning" @click="openBulkUpload('finance')">财务批量上传附件</el-button>
          <el-radio-group v-model="queryParams.paymentType" @change="handleQuery">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="PI订金">PI订金</el-radio-button>
            <el-radio-button label="CI尾款">CI尾款</el-radio-button>
          </el-radio-group>
          <el-input
              v-model="queryParams.paymentNo"
              clearable
              placeholder="请款单号"
              style="width: 180px"
              @keyup.enter="handleQuery"
          />
          <el-input
              v-model="queryParams.contractOrderNo"
              clearable
              placeholder="来源合同"
              style="width: 180px"
              @keyup.enter="handleQuery"
          />
          <el-input
              v-model="queryParams.sourcePurchasePlanNo"
              clearable
              placeholder="规划订单号"
              style="width: 180px"
              @keyup.enter="handleQuery"
          />
          <el-button @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="success" v-if="hasPermission('purchase:contract:payment:pay')"  @click="openCompletePayment">完成付款</el-button>
          <el-button type="primary" @click="openUploadSeal">上传回盖文件</el-button>
        </el-space>
      </el-row>
    </div>

    <div class="m-b-p-16">
      <el-table
          :data="tableData.records"
          :border="true"
          empty-text="暂无请款单"
          @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="48" align="center"/>
        <el-table-column label="请款单号" min-width="160" align="center" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link type="primary" :underline="false" @click="goDetail(row)">{{ row.paymentNo || '-' }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="类型" prop="paymentType" width="100" align="center"/>
        <el-table-column label="状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="回盖状态" width="120" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.needCompanySeal" :type="needCompanySealType(row.needCompanySeal)" size="small">{{ needCompanySealText(row.needCompanySeal) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="供应商" min-width="180" align="center" show-overflow-tooltip>
          <template #default="{ row }">{{ row.supplierName || '-' }}</template>
        </el-table-column>
        <el-table-column label="产品线" prop="lineName" width="120" align="center" show-overflow-tooltip/>
        <el-table-column label="来源合同" min-width="150" align="center" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link
                v-if="row.contractOrderId"
                type="primary"
                :underline="false"
                @click="goContract(row)"
            >{{ row.contractOrderNo || '-' }}</el-link>
            <span v-else>{{ row.contractOrderNo || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="规划订单号" prop="sourcePurchasePlanNo" min-width="150" align="center" show-overflow-tooltip/>
        <el-table-column label="请款金额" width="140" align="center">
          <template #default="{ row }">{{ formatMoney(row.requestAmount, row.currency) }}</template>
        </el-table-column>
        <el-table-column label="创建人" prop="createName" width="110" align="center" show-overflow-tooltip/>
        <el-table-column label="创建时间" width="170" align="center">
          <template #default="{ row }">{{ dateTimesFormat(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center" fixed="right">
          <template #default="{ row }">
            <el-space :size="6">
              <el-tooltip content="请款详情" placement="top" :show-after="300">
                <el-button size="small" circle @click="goDetail(row)">
                  <bookmark theme="outline" size="14" :strokeWidth="3"/>
                </el-button>
              </el-tooltip>
              <el-tooltip content="预览采购附件" placement="top" :show-after="300">
                <el-button size="small" circle type="primary" @click="openPreview(row, 'purchase')">
                  <preview-open theme="outline" size="14" :strokeWidth="3"/>
                </el-button>
              </el-tooltip>
              <el-tooltip content="预览财务附件" placement="top" :show-after="300">
                <el-button size="small" circle type="warning" @click="openPreview(row, 'finance')">
                  <folder-open theme="outline" size="14" :strokeWidth="3"/>
                </el-button>
              </el-tooltip>
            </el-space>
          </template>
        </el-table-column>
      </el-table>

      <div style="margin: 5px auto;">
        <el-pagination
            v-model:current-page="queryParams.currentpage"
            v-model:page-size="queryParams.pagesize"
            :page-sizes="[10, 20, 50, 100]"
            :background="true"
            layout="total, sizes, prev, pager, next, jumper"
            :total="tableData.total"
            @size-change="handleQuery"
            @current-change="loadTable"
        />
      </div>
    </div>

    <AttachmentPreviewDialog
        v-model="previewVisible"
        :files="previewFiles"
        :title="previewTitle"
        @deleted="onAttachmentDeleted"
    />
    <BulkUploadDialog
        v-model="purchaseUploadVisible"
        type="purchase"
        :payment-ids="selectedIds"
        :payment-nos="selectedNos"
        @success="loadTable"
    />
    <BulkUploadDialog
        v-model="financeUploadVisible"
        type="finance"
        :payment-ids="selectedIds"
        :payment-nos="selectedNos"
        @success="loadTable"
    />
    <CompletePaymentDialog
        v-model="completePaymentVisible"
        :payment-ids="selectedIds"
        :payment-nos="selectedNos"
        @success="loadTable"
    />
    <UploadSealDialog
        v-model="uploadSealVisible"
        :payment-id="sealPaymentId"
        :payment-no="sealPaymentNo"
        @success="loadTable"
    />
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref} from 'vue'
import {useRouter} from 'vue-router'
import {Bookmark, FolderOpen, PreviewOpen} from '@icon-park/vue-next'
import {ElMessage} from 'element-plus'
import contractPaymentApi from '@/api/erp/purchase/contract/contractPaymentApi.js'
import {openPurchaseShip} from '@/utils/purchaseShipNav.js'
import {dateTimesFormat} from '@/utils/index.js'
import AttachmentPreviewDialog from './components/AttachmentPreviewDialog.vue'
import BulkUploadDialog from './components/BulkUploadDialog.vue'
import CompletePaymentDialog from './components/CompletePaymentDialog.vue'
import UploadSealDialog from './components/UploadSealDialog.vue'
import {hasPermission} from "@/utils/permission.js";

const router = useRouter()
const loading = ref(false)
const previewVisible = ref(false)
const previewFiles = ref([])
const previewTitle = ref('附件预览')
const purchaseUploadVisible = ref(false)
const financeUploadVisible = ref(false)
const completePaymentVisible = ref(false)
const uploadSealVisible = ref(false)
const selectedRows = ref([])
const sealPaymentId = computed(() => selectedRows.value.length === 1 ? selectedRows.value[0].id : null)
const sealPaymentNo = computed(() => selectedRows.value.length === 1 ? (selectedRows.value[0].paymentNo || '') : '')
const queryParams = reactive({
  currentpage: 1,
  pagesize: 10,
  paymentType: '',
  paymentNo: '',
  contractOrderNo: '',
  sourcePurchasePlanNo: '',
})
const tableData = reactive({records: [], total: 0})

const selectedIds = ref([])
const selectedNos = ref([])

const statusMap = {
  0: '待提交',
  1: '待财务盖章',
  2: '待财务付款',
  3: '已驳回',
  4: '已付款',
  5: '已作废',
}

const needCompanySealMap = {
  1: '待回盖',
  2: '已回盖'
}

function needCompanySealType(status){
  if (status === 1) return 'warning'
  if (status === 2) return 'success'
  return ''
}

function needCompanySealText(status){
  if (status === undefined || status === null || status === '') return '-'
  return needCompanySealMap[status]  ? needCompanySealMap[status] : ''
}

function statusText(status){
  if (status === undefined || status === null || status === '') return '-'
  return statusMap[status] !== undefined ? statusMap[status] : status
}

function statusTagType(status){
  if (status === 2) return 'warning'
  if (status === 5) return 'danger'
  if (status === 0 || status === 1) return 'info'
  if (status === 4) return 'success'
  return 'info'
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

function mapAttachmentFiles(list, prefix){
  if (!Array.isArray(list)) return []
  return list
      .filter(item => item && item.url)
      .map((item, index) => ({
        id: item.id,
        name: item.fileName || item.name || `${prefix}${index + 1}`,
        url: item.url,
        fileExt: item.fileExt,
      }))
}

function onAttachmentDeleted(file){
  const deletedId = file?.id
  if (deletedId) {
    previewFiles.value = previewFiles.value.filter(item => item.id !== deletedId)
  }
  loadTable()
}

function loadTable(){
  loading.value = true
  const payload = {
    ...queryParams,
    paymentType: queryParams.paymentType || undefined,
    businessType: 'finance',
  }
  contractPaymentApi.list(payload).then(res => {
    const page = (res && res.data) || {}
    tableData.records = page.records || []
    tableData.total = Number(page.total) || 0
  }).finally(() => {
    loading.value = false
  })
}

function handleQuery(){
  queryParams.currentpage = 1
  loadTable()
}

function resetQuery(){
  queryParams.paymentType = ''
  queryParams.paymentNo = ''
  queryParams.contractOrderNo = ''
  queryParams.sourcePurchasePlanNo = ''
  handleQuery()
}

function onSelectionChange(rows){
  selectedRows.value = rows || []
  selectedIds.value = selectedRows.value.map(item => item.id).filter(Boolean)
  selectedNos.value = selectedRows.value.map(item => item.paymentNo).filter(Boolean)
}

function openBulkUpload(type){
  if (!selectedIds.value.length) {
    ElMessage.warning('请先勾选要上传附件的请款单')
    return
  }
  if (type === 'finance') {
    financeUploadVisible.value = true
  } else {
    purchaseUploadVisible.value = true
  }
}

/** 完成付款：仅待财务付款(2)可操作，弹框选择通过/驳回 */
function openCompletePayment(){
  if (!selectedIds.value.length) {
    ElMessage.warning('请先勾选要完成付款的请款单')
    return
  }
  const invalidRows = selectedRows.value.filter(row => row.status !== 2)
  if (invalidRows.length) {
    const nos = invalidRows.map(row => row.paymentNo || row.id).join('、')
    ElMessage.warning(`仅待财务付款状态可完成付款，以下单据不可操作：${nos}`)
    return
  }
  completePaymentVisible.value = true
}

/** 上传回盖文件：仅可选一条，且 needCompanySeal=1（待回盖） */
function openUploadSeal(){
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要上传回盖文件的请款单')
    return
  }
  if (selectedRows.value.length !== 1) {
    ElMessage.warning('上传回盖文件仅支持勾选一条请款单')
    return
  }
  const row = selectedRows.value[0]
  if (row.needCompanySeal !== 1) {
    ElMessage.warning('仅待回盖状态的请款单可上传回盖文件')
    return
  }
  uploadSealVisible.value = true
}

function goContract(row){
  openPurchaseShip('contractDetail', {
    id: row.contractOrderId,
    bizNo: row.contractOrderNo || row.contractOrderId,
  })
}

function goDetail(row){
  router.push({
    path: '/f/c/p/d',
    query: {
      id: row.id,
      title: `请款单详情 ${row.paymentNo || row.id}`,
      path: '/f/c/p/d',
    },
  })
}

function openPreview(row, type = 'purchase'){
  const files = []
  if (type === 'finance') {
    files.push(...mapAttachmentFiles(row.financeAttachments, '财务附件'))
    if (!files.length) {
      ElMessage.warning('暂无财务附件可预览')
      return
    }
    previewTitle.value = `财务附件预览 - ${row.paymentNo || ''}`
  } else {
    files.push(...mapAttachmentFiles(row.purchaseAttachments, '采购附件'))
    if (!files.length) {
      ElMessage.warning('暂无采购附件可预览')
      return
    }
    previewTitle.value = `采购附件预览 - ${row.paymentNo || ''}`
  }
  previewFiles.value = files
  previewVisible.value = true
}

onMounted(loadTable)
</script>

<script>
export default { name: '财务合同请款' }
</script>
