<template>
  <div class="el-white-bg" v-loading="loading">
    <div class="con-header" style="padding:16px 16px 0 16px;">
      <el-row>
        <el-space wrap>
          <el-input v-model="queryParams.contractOrderNo" clearable placeholder="合同单号" style="width: 200px"
                    @keyup.enter="handleQuery"/>
          <el-input v-model="queryParams.sourcePurchasePlanNo" clearable placeholder="规划订单号" style="width: 200px"
                    @keyup.enter="handleQuery"/>
          <el-input v-model="queryParams.buyerName" clearable placeholder="买方" style="width: 200px"
                    @keyup.enter="handleQuery"/>
          <el-button @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="primary" @click="openBatchSame">同选项创建</el-button>
          <el-button type="warning" @click="openBatchDiff">非同选项创建</el-button>
        </el-space>
      </el-row>
    </div>
    <div class="m-b-p-16">
      <el-table
          :data="tableData.records"
          :border="true"
          empty-text="暂无合同"
          @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="48" align="center"/>
        <el-table-column label="合同单号" align="center" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link type="primary" :underline="false" @click="goDetail(row)">{{ row.contractOrderNo || '-' }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="规划订单号" align="center" show-overflow-tooltip>
          <template #default="{ row }">
            <el-link
                v-if="row.sourcePurchasePlanNo"
                type="primary"
                :underline="false"
                @click="goPlanDetail(row)"
            >{{ row.sourcePurchasePlanNo }}</el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="供应商"  align="center" show-overflow-tooltip>
          <template #default="{ row }">{{ row.supplierName || row.sellerNameZn || row.supplierId || '-' }}</template>
        </el-table-column>
        <el-table-column label="买方" prop="buyerName"  align="center" show-overflow-tooltip/>
        <el-table-column label="订金比例" width="100" align="center">
          <template #default="{ row }">{{ formatRatio(row.depositRatio) }}</template>
        </el-table-column>
        <el-table-column label="总金额" width="120" align="center">
          <template #default="{ row }">{{ formatMoney(row.deposit+row.balancePayment) }}</template>
        </el-table-column>
        <el-table-column label="订金比例" width="120" align="center">
          <template #default="{ row }">{{ formatMoney(row.deposit) }}</template>
        </el-table-column>
        <el-table-column label="合同尾款" width="120" align="center">
          <template #default="{ row }">{{ formatMoney(row.balancePayment) }}</template>
        </el-table-column>
        <el-table-column label="创建人" prop="createName" width="120" align="center" show-overflow-tooltip/>
        <el-table-column label="创建时间" width="170" align="center">
          <template #default="{ row }">{{ dateTimesFormat(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="下载合同" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
                type="primary"
                :icon="Download"
                :loading="downloading"
                @click="downloadContract(row)"
            >
              下载合同
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-space :size="6">
              <el-tooltip content="合同详情" placement="top" :show-after="300">
                <el-button size="small" circle @click="goDetail(row)">
                  <bookmark theme="outline" size="14" :strokeWidth="3"/>
                </el-button>
              </el-tooltip>
              <el-tooltip content="创建请款" placement="top" :show-after="300">
                <el-button size="small" circle type="primary" @click="openPaymentRequest(row)">
                  <pay-code-one theme="outline" size="14" :strokeWidth="3"/>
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

    <PaymentRequestDialog
        v-model="paymentDialogVisible"
        :contract="currentContract"
        :contracts="sameContracts"
        @success="onPaymentCreated"
    />
    <BatchDiffPaymentRequestDialog
        v-model="diffDialogVisible"
        :contracts="selectedRows"
        @success="onPaymentCreated"
    />
  </div>
</template>

<script>
export default { name: '合同列表' }
</script>

<script setup>
import {onMounted, reactive, ref} from 'vue'
import { Download } from '@element-plus/icons-vue'
import {Bookmark, PayCodeOne} from '@icon-park/vue-next'
import {ElMessage} from 'element-plus'
import contractOrderApi from '@/api/erp/purchase/contract/contractOrderApi.js'
import {openPurchaseShip} from '@/utils/purchaseShipNav.js'
import {dateTimesFormat} from '@/utils/index.js'
import PaymentRequestDialog from './components/PaymentRequestDialog.vue'
import BatchDiffPaymentRequestDialog from './components/BatchDiffPaymentRequestDialog.vue'

const loading = ref(false)
const downloading = ref(false)
const paymentDialogVisible = ref(false)
const diffDialogVisible = ref(false)
const currentContract = ref(null)
const sameContracts = ref([])
const selectedRows = ref([])
const queryParams = reactive({
  currentpage: 1,
  pagesize: 10,
  contractOrderNo: '',
  sourcePurchasePlanNo: '',
  buyerName: '',
})
const tableData = reactive({records: [], total: 0})

function formatMoney(value){
  if (value === undefined || value === null || value === '') return '-'
  const amount = Number(value)
  return Number.isFinite(amount) ? amount.toFixed(2) : value
}

function formatRatio(value){
  if (value === undefined || value === null || value === '') return '-'
  return value + '%'
}

function loadTable(){
  loading.value = true
  contractOrderApi.list({...queryParams}).then(res => {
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
  queryParams.contractOrderNo = ''
  queryParams.sourcePurchasePlanNo = ''
  queryParams.buyerName = ''
  handleQuery()
}

function onSelectionChange(rows){
  selectedRows.value = rows || []
}

function ensureSelected(){
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选合同')
    return false
  }
  return true
}

async function downloadContract(row){
  const url = String(row.piContractUrl || '').trim()
  if (!url) {
    ElMessage.warning('暂无合同文件可下载')
    return
  }
  const fileName = `${row.contractOrderNo || 'PI'}.xlsx`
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

function goDetail(row){
  openPurchaseShip('contractDetail', {id: row.id, bizNo: row.contractOrderNo || row.id})
}

function goPlanDetail(row){
  const planNo = row.sourcePurchasePlanNo
  if (!planNo) {
    ElMessage.warning('暂无关联规划单号')
    return
  }
  openPurchaseShip('planDetail', {planNo, bizNo: planNo})
}

function openPaymentRequest(row){
  currentContract.value = row
  sameContracts.value = []
  paymentDialogVisible.value = true
}

function openBatchSame(){
  if (!ensureSelected()) return
  currentContract.value = null
  sameContracts.value = [...selectedRows.value]
  paymentDialogVisible.value = true
}

function openBatchDiff(){
  if (!ensureSelected()) return
  diffDialogVisible.value = true
}

function onPaymentCreated(){
  loadTable()
}

onMounted(loadTable)
</script>

<style scoped>
.download-contract-btn {
  font-weight: 500;
  padding: 5px 10px;
  border-radius: 4px;
}
.download-contract-btn:hover {
  background-color: #ecf5ff;
}
</style>
