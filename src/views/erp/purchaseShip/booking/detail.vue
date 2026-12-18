<template>
  <PageShell v-if="row" :title="row.bookingNo" desc="本页不展示采购 SKU 明细，也不展示 SKU 已付订金与预计尾款。">
    <template #actions>
      <el-button @click="openPurchaseShip('booking')">返回列表</el-button>
      <el-button v-if="editable" :disabled="!can('shipping')" @click="adopt('合程')">采纳合程推荐</el-button>
      <el-button v-if="editable" :disabled="!can('shipping')" @click="adoptParts">采纳头程和尾程</el-button>
      <el-button v-if="editable" type="primary" :disabled="!can('shipping')" @click="save">保存</el-button>
      <el-button v-if="editable" type="primary" :disabled="!can('shipping')" @click="submit">提交总经理</el-button>
      <el-button v-if="row.status === '待总经理审批'" type="primary" :disabled="!can('gm')" @click="pass">审批通过</el-button>
      <el-button v-if="row.status === '待总经理审批'" :disabled="!can('gm')" @click="reject">驳回</el-button>
      <el-button v-if="row.status === '待执行'" type="primary" :disabled="!can('shipping')" @click="execute">执行订舱</el-button>
    </template>

    <el-alert v-if="row.rejectReason" class="ps-card" type="error" :closable="false" :title="`驳回理由：${row.rejectReason}`"/>

    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">订舱资料</span></template>
      <el-descriptions :column="3" border>
        <el-descriptions-item label="出货单号">{{ row.shipNo }}</el-descriptions-item>
        <el-descriptions-item label="状态"><StatusTag :status="row.status"/></el-descriptions-item>
        <el-descriptions-item label="规划订单号"><PlanNos :plan-nos="row.planNos"/></el-descriptions-item>
        <el-descriptions-item label="产品线">{{ row.lineName }}</el-descriptions-item>
        <el-descriptions-item label="国家 / 仓库">{{ row.country }} / {{ row.warehouse }}</el-descriptions-item>
        <el-descriptions-item label="时效">{{ row.speed }}</el-descriptions-item>
      </el-descriptions>
      <el-form class="m-t-8" :inline="true" label-width="72px">
        <el-form-item label="起运港"><el-input v-model="row.port" :disabled="!editable"/></el-form-item>
        <el-form-item label="目的港"><el-input v-model="row.destination" :disabled="!editable"/></el-form-item>
        <el-form-item label="船名"><el-input v-model="row.shipName" :disabled="!editable"/></el-form-item>
        <el-form-item label="航次"><el-input v-model="row.voyage" :disabled="!editable"/></el-form-item>
        <el-form-item label="ETD"><el-date-picker v-model="row.etd" value-format="YYYY-MM-DD" :disabled="!editable"/></el-form-item>
        <el-form-item label="联系人"><el-input v-model="row.contact" :disabled="!editable"/></el-form-item>
      </el-form>
    </el-card>

    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">推荐货代</span></template>
      <div class="flow-grid">
        <div v-for="item in recommends" :key="item.segment" class="flow-card" style="cursor: default">
          <b>{{ item.segment }} · {{ item.name }}</b>
          <span class="font-extraSmall">{{ item.reason }}</span>
        </div>
      </div>
    </el-card>

    <el-card shadow="never">
      <template #header>
        <div class="ps-head-right" style="justify-content: space-between">
          <span class="section-title">货代信息</span>
          <el-button v-if="editable" @click="addRow">添加货代</el-button>
        </div>
      </template>
      <el-table :data="row.forwarders" border empty-text="请采纳推荐或手工添加">
        <el-table-column label="类型" width="140">
          <template #default="{ row: line }">
            <el-select v-model="line.segment" :disabled="!editable" @change="line.forwarderId = ''">
              <el-option label="头程" value="头程"/>
              <el-option label="尾程" value="尾程"/>
              <el-option label="合程" value="合程"/>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="货代" min-width="180">
          <template #default="{ row: line }">
            <el-select v-model="line.forwarderId" :disabled="!editable" style="width: 100%" @change="syncName(line)">
              <el-option v-for="item in options(line.segment)" :key="item.id" :label="item.name" :value="item.id"/>
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="备注">
          <template #default="{ row: line }"><el-input v-model="line.remark" :disabled="!editable" placeholder="可空，会带入订舱邮件"/></template>
        </el-table-column>
        <el-table-column v-if="editable" width="70">
          <template #default="{ $index }"><el-button link type="danger" @click="row.forwarders.splice($index, 1)">删除</el-button></template>
        </el-table-column>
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
import { FORWARDERS, auditBooking, can, executeBooking, recommendForwarders, saveBooking, shipStore, submitBooking } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const route = useRoute()
const row = computed(() => shipStore.bookings.find(item => item.id === route.query.id))
const editable = computed(() => row.value && ['待完善', '已驳回'].includes(row.value.status))
const recommends = computed(() => row.value ? recommendForwarders(row.value) : [])

function options(segment) {
  return FORWARDERS.filter(item => !segment || item.segments.includes(segment))
}
function syncName(line) {
  const found = FORWARDERS.find(item => item.id === line.forwarderId)
  line.name = found ? found.name : ''
}
function addRow() {
  row.value.forwarders.push({ segment: '头程', forwarderId: '', name: '', remark: '', recommended: false })
}
function adopt(segment) {
  const recommend = recommends.value.find(item => item.segment === segment)
  row.value.forwarders = [{ ...recommend, remark: '' }]
}
function adoptParts() {
  row.value.forwarders = recommends.value.filter(item => item.segment !== '合程').map(item => ({ ...item, remark: '' }))
}
function save() {
  const result = saveBooking(row.value.id, row.value)
  result.error ? ElMessage.error(result.error) : ElMessage.success('订舱资料已保存')
}
function submit() {
  const saved = saveBooking(row.value.id, row.value)
  if (saved.error) return ElMessage.error(saved.error)
  const result = submitBooking(row.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('已提交总经理')
}
function pass() {
  const result = auditBooking(row.value.id, true)
  result.error ? ElMessage.error(result.error) : ElMessage.success('审批通过，可以执行订舱')
}
function reject() {
  ElMessageBox.prompt('请填写驳回理由', '驳回订舱', { inputPattern: /\S+/, inputErrorMessage: '请填写驳回理由' }).then(({ value }) => {
    const result = auditBooking(row.value.id, false, value)
    result.error ? ElMessage.error(result.error) : ElMessage.success('已驳回')
  }).catch(() => {})
}
function execute() {
  const result = executeBooking(row.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('订舱已执行，出货单进入装柜补料')
}
</script>

<script>
export default { name: '订舱计划详情' }
</script>
