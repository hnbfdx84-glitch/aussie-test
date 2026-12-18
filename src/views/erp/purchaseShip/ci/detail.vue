<template>
  <PageShell v-if="row" :title="row.ciNo" desc="总监未通过时不能请款。财务驳回只退请款单；要改货值需撤回后重新审批。">
    <template #actions>
      <el-button @click="openPurchaseShip('ci')">返回列表</el-button>
      <el-button v-if="['待提交', '已驳回'].includes(row.status)" type="primary" :disabled="!can('buy')" @click="submit">提交采购总监</el-button>
      <el-button v-if="row.status === '待总监审批'" type="primary" :disabled="!can('director')" @click="pass">审批通过</el-button>
      <el-button v-if="row.status === '待总监审批'" :disabled="!can('director')" @click="reject">驳回</el-button>
      <el-button v-if="row.status === '已审批'" type="primary" :disabled="!can('buy')" @click="makePay">生成请款单</el-button>
      <el-button v-if="row.paymentId" @click="openPurchaseShip('paymentDetail', { id: row.paymentId, bizNo: row.ciNo })">查看请款单</el-button>
      <el-button v-if="canWithdraw" :disabled="!can('buy')" @click="withdraw">撤回请款</el-button>
    </template>

    <el-alert v-if="row.rejectReason" class="ps-card" type="error" :closable="false" :title="`驳回理由：${row.rejectReason}`"/>
    <el-alert v-if="row.status !== '已审批' && row.status !== '已请款'" class="ps-card" type="info" :closable="false" title="采购总监审批通过前，生成请款单按钮不会出现。"/>

    <div class="amount-bar ps-card">
      <div><span>实装货值 </span><b>{{ money(row.goods, row.currency) }}</b></div>
      <div><span>附加费用 </span><b>{{ money(row.fee, row.currency) }}</b></div>
      <div><span>PI 订金 / 比例 </span><b>{{ money(row.deposit, row.currency) }} / {{ row.ratio }}%</b></div>
      <div><span>本单扣除订金 </span><b>{{ money(row.depositDeducted, row.currency) }}</b></div>
      <div><span>本次请款 </span><b>{{ money(row.requestAmount, row.currency) }}</b></div>
    </div>

    <el-descriptions class="ps-card" :column="3" border>
      <el-descriptions-item label="状态"><StatusTag :status="row.status"/></el-descriptions-item>
      <el-descriptions-item label="供应商">{{ row.supplier }}</el-descriptions-item>
      <el-descriptions-item label="产品线">{{ row.lineName }}</el-descriptions-item>
      <el-descriptions-item label="价单">{{ row.priceListNo }}</el-descriptions-item>
      <el-descriptions-item label="采购员">{{ row.purchaser }}</el-descriptions-item>
      <el-descriptions-item label="出货单号">{{ row.shipNo }}</el-descriptions-item>
      <el-descriptions-item label="规划订单号"><PlanNos :plan-nos="row.planNos"/></el-descriptions-item>
    </el-descriptions>

    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">装柜明细</span></template>
      <el-table :data="row.lines" border>
        <el-table-column label="SKU" prop="sku"/>
        <el-table-column label="产品" prop="name"/>
        <el-table-column label="类型" prop="kind" width="80"/>
        <el-table-column label="数量" prop="qty" width="90"/>
        <el-table-column label="单价" width="100">
          <template #default="{ row: line }">{{ line.kind === '配件' ? '不计价' : line.price }}</template>
        </el-table-column>
        <el-table-column label="已付订金" width="110">
          <template #default="{ row: line }">{{ line.fromSupplement ? '0.00' : '-' }}</template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card shadow="never">
      <template #header><span class="section-title">CI 附件</span></template>
      <el-upload :auto-upload="false" :show-file-list="false" accept=".pdf,.jpg,.jpeg,.png" :disabled="!['待提交', '已驳回'].includes(row.status)" :on-change="onFile">
        <el-button :disabled="!['待提交', '已驳回'].includes(row.status)">上传 CI 或附件</el-button>
      </el-upload>
      <el-table class="m-t-8" :data="row.attachments" border empty-text="尚未上传">
        <el-table-column label="文件名" prop="name"/>
      </el-table>
    </el-card>
  </PageShell>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import PlanNos from '../components/PlanNos.vue'
import { auditCi, can, createCiPayment, money, saveCiFile, shipStore, submitCi, withdrawCiPayment } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const route = useRoute()
const row = computed(() => shipStore.cis.find(item => item.id === route.query.id))
const canWithdraw = computed(() => {
  if (!row.value || !row.value.paymentId) return false
  const payment = shipStore.payments.find(item => item.id === row.value.paymentId)
  return payment && ['待提交', '已驳回'].includes(payment.status)
})

function onFile(uploadFile) {
  const result = saveCiFile(row.value.id, uploadFile.raw)
  result.error ? ElMessage.error(result.error) : ElMessage.success('附件已加入')
}
function submit() {
  const result = submitCi(row.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('已提交采购总监')
}
function pass() {
  const result = auditCi(row.value.id, true)
  result.error ? ElMessage.error(result.error) : ElMessage.success('审批通过，可以生成请款单')
}
function reject() {
  ElMessageBox.prompt('请填写驳回理由', '驳回 CI', { inputPattern: /\S+/, inputErrorMessage: '请填写驳回理由' }).then(({ value }) => {
    const result = auditCi(row.value.id, false, value)
    result.error ? ElMessage.error(result.error) : ElMessage.success('已驳回')
  }).catch(() => {})
}
function makePay() {
  const result = createCiPayment(row.value.id)
  if (result.error) return ElMessage.error(result.error)
  ElMessage.success('CI 请款单已生成')
  openPurchaseShip('paymentDetail', { id: result.payment.id, bizNo: result.payment.number })
}
function withdraw() {
  const result = withdrawCiPayment(row.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('请款已撤回，需重新提交总监')
}
</script>

<script>
export default { name: 'CI合同详情' }
</script>
