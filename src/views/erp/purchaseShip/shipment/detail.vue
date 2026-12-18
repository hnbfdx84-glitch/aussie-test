<template>
  <PageShell v-if="row" :title="row.shipNo" desc="批次在保存时占用。驳回或作废会释放批次，并把订金退回规划。">
    <template #actions>
      <el-button @click="openPurchaseShip('shipment')">返回列表</el-button>
      <el-button v-if="['草稿', '已驳回'].includes(row.status)" type="primary" :disabled="!can('buy')" @click="submit">提交审批</el-button>
      <el-button v-if="row.status === '待审批'" type="primary" :disabled="!can('director')" @click="pass">审核通过</el-button>
      <el-button v-if="row.status === '待审批'" :disabled="!can('director')" @click="reject">驳回</el-button>
      <el-button v-if="['草稿', '已驳回', '待审批'].includes(row.status)" :disabled="!can('buy')" @click="cancel">作废</el-button>
      <el-button v-if="row.status === '待订舱'" type="primary" :disabled="!can('shipping')" @click="booking">创建订舱计划</el-button>
      <el-button v-if="row.status === '待补料'" :disabled="!can('buy')" @click="openPurchaseShip('supplementDetail', { shipmentId: row.id, bizNo: '新建' })">新建补料差异</el-button>
      <el-button v-if="row.status === '待补料'" type="primary" :disabled="!can('buy')" @click="confirmBox">确认装柜</el-button>
      <el-button v-if="row.status === '待生成CI'" type="primary" :disabled="!can('buy')" @click="makeCi">生成 CI</el-button>
    </template>
    <el-alert v-if="row.rejectReason" class="ps-card" type="error" :closable="false" :title="`驳回理由：${row.rejectReason}`"/>
    <el-descriptions class="ps-card" :column="3" border>
      <el-descriptions-item label="出货单号">{{ row.shipNo }}</el-descriptions-item>
      <el-descriptions-item label="状态"><StatusTag :status="row.status"/></el-descriptions-item>
      <el-descriptions-item label="批次号">{{ row.batchNo }}</el-descriptions-item>
      <el-descriptions-item label="供应商">{{ row.supplier }}</el-descriptions-item>
      <el-descriptions-item label="仓库">{{ row.warehouse }}</el-descriptions-item>
      <el-descriptions-item label="扣除订金">{{ money(row.depositDeducted, row.currency) }}</el-descriptions-item>
      <el-descriptions-item label="规划订单号"><PlanNos :plan-nos="row.planNos"/></el-descriptions-item>
    </el-descriptions>
    <el-table :data="row.lines" border>
      <el-table-column label="规划订单号" prop="planNo"/>
      <el-table-column label="批次号" prop="batchNo"/>
      <el-table-column label="SKU" prop="sku"/>
      <el-table-column label="产品" prop="name"/>
      <el-table-column label="类型" prop="kind" width="80"/>
      <el-table-column label="数量" prop="qty" width="90"/>
      <el-table-column label="单价" width="100">
        <template #default="{ row: line }">{{ line.kind === '配件' ? '-' : line.price }}</template>
      </el-table-column>
    </el-table>
  </PageShell>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import PlanNos from '../components/PlanNos.vue'
import { auditShipment, can, confirmStuffing, createBooking, createCi, money, shipStore, submitShipment, voidShipment } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const route = useRoute()
const row = computed(() => shipStore.shipments.find(item => item.id === route.query.id))

function submit() {
  const result = submitShipment(row.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('已提交审批')
}
function pass() {
  const result = auditShipment(row.value.id, true)
  result.error ? ElMessage.error(result.error) : ElMessage.success('已移交订舱')
}
function reject() {
  ElMessageBox.prompt('请填写驳回理由', '驳回出货', { inputPattern: /\S+/, inputErrorMessage: '请填写驳回理由' }).then(({ value }) => {
    const result = auditShipment(row.value.id, false, value)
    result.error ? ElMessage.error(result.error) : ElMessage.success('已驳回并释放批次')
  }).catch(() => {})
}
function cancel() {
  ElMessageBox.confirm('作废后释放批次和订金', '作废出货单', { type: 'warning' }).then(() => {
    const result = voidShipment(row.value.id)
    result.error ? ElMessage.error(result.error) : ElMessage.success('已作废')
  }).catch(() => {})
}
function booking() {
  const result = createBooking(row.value.id)
  if (result.error) return ElMessage.error(result.error)
  openPurchaseShip('bookingDetail', { id: result.booking.id, bizNo: result.booking.bookingNo })
}
function confirmBox() {
  const result = confirmStuffing(row.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('装柜已确认，可以生成 CI')
}
function makeCi() {
  const result = createCi(row.value.id)
  if (result.error) return ElMessage.error(result.error)
  openPurchaseShip('ciDetail', { id: result.ci.id, bizNo: result.ci.ciNo })
}
</script>

<script>
export default { name: '出货单详情' }
</script>
