<template>
  <PageShell :title="current ? current.applyNo : '新建补料差异'" desc="左侧对照规划剩余数量，右侧填写本次要增加的 SKU 或配件。驳回不会改装柜明细。">
    <template #actions>
      <el-button @click="openPurchaseShip('supplement')">返回列表</el-button>
      <el-button v-if="!current" type="primary" :disabled="!can('buy')" @click="save">保存申请</el-button>
      <el-button v-if="current && ['草稿', '已驳回'].includes(current.status)" type="primary" :disabled="!can('buy')" @click="submit">提交总监</el-button>
      <el-button v-if="current && current.status === '待总监审批'" type="primary" :disabled="!can('director')" @click="pass">审批通过</el-button>
      <el-button v-if="current && current.status === '待总监审批'" :disabled="!can('director')" @click="reject">驳回</el-button>
    </template>

    <el-alert v-if="current && current.rejectReason" class="ps-card" type="error" :closable="false" :title="`驳回理由：${current.rejectReason}`"/>
    <el-alert v-if="priceWarn" class="ps-card" type="warning" :closable="false" title="存在与价单不一致的单价，采购总监将在本单同时审核价格。"/>

    <el-row :gutter="16">
      <el-col :span="10">
        <el-card shadow="never">
          <template #header><span class="section-title">规划剩余 SKU</span></template>
          <el-table :data="remains" border size="small">
            <el-table-column label="规划订单号" prop="planNo" width="140"/>
            <el-table-column label="SKU" prop="sku"/>
            <el-table-column label="剩余数量" prop="remainQty" width="90"/>
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="14">
        <el-card shadow="never">
          <template #header>
            <div class="ps-head-right" style="justify-content: space-between">
              <span class="section-title">本次补料</span>
              <el-button v-if="!current" @click="addLine('正品')">加 SKU</el-button>
              <el-button v-if="!current" @click="addLine('配件')">加配件</el-button>
            </div>
          </template>
          <el-table :data="lines" border size="small">
            <el-table-column label="类型" width="90">
              <template #default="{ row }">{{ row.kind }}</template>
            </el-table-column>
            <el-table-column label="SKU" width="160">
              <template #default="{ row }">
                <el-select v-if="!current" v-model="row.sku" @change="fill(row)">
                  <el-option v-for="item in choices(row.kind)" :key="item.sku" :label="item.sku" :value="item.sku"/>
                </el-select>
                <span v-else>{{ row.sku }}</span>
              </template>
            </el-table-column>
            <el-table-column label="品名" prop="name"/>
            <el-table-column label="数量" width="120">
              <template #default="{ row }">
                <el-input-number v-if="!current" v-model="row.qty" :min="1" controls-position="right"/>
                <span v-else>{{ row.qty }}</span>
              </template>
            </el-table-column>
            <el-table-column label="单价" width="120">
              <template #default="{ row }">
                <el-input-number v-if="!current && row.kind !== '配件'" v-model="row.price" :min="0" :precision="2" controls-position="right"/>
                <span v-else>{{ row.kind === '配件' ? '-' : row.price }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </PageShell>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import PageShell from '../components/PageShell.vue'
import { PRODUCTS, auditSupplement, can, createSupplement, remainRows, shipStore, submitSupplement } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const route = useRoute()
const lines = ref([])
const current = computed(() => shipStore.supplements.find(item => item.id === route.query.id))
const shipment = computed(() => {
  if (current.value) return shipStore.shipments.find(item => item.id === current.value.shipmentId)
  return shipStore.shipments.find(item => item.id === route.query.shipmentId)
})
const remains = computed(() => current.value ? current.value.remains : remainRows(shipment.value ? shipment.value.planIds : []))
const priceWarn = computed(() => {
  if (current.value) return current.value.priceMismatch
  return lines.value.some(line => {
    const master = PRODUCTS.find(item => item.sku === line.sku)
    return line.kind !== '配件' && master && Number(master.price) !== Number(line.price)
  })
})

watch(current, (value) => {
  if (value) lines.value = value.lines
}, { immediate: true })

function choices(kind) {
  return PRODUCTS.filter(item => item.kind === kind)
}
function addLine(kind) {
  lines.value.push({ sku: '', name: '', qty: 1, price: kind === '配件' ? null : 0, kind })
}
function fill(row) {
  const product = PRODUCTS.find(item => item.sku === row.sku)
  if (!product) return
  row.name = product.name
  row.price = product.price
  row.kind = product.kind
}
function save() {
  const result = createSupplement(route.query.shipmentId, lines.value)
  if (result.error) return ElMessage.error(result.error)
  ElMessage.success('申请已保存')
  openPurchaseShip('supplementDetail', { id: result.supplement.id, bizNo: result.supplement.applyNo })
}
function submit() {
  const result = submitSupplement(current.value.id)
  result.error ? ElMessage.error(result.error) : ElMessage.success('已提交采购总监')
}
function pass() {
  const result = auditSupplement(current.value.id, true)
  result.error ? ElMessage.error(result.error) : ElMessage.success('已写入装柜明细，新增 SKU 订金为 0')
}
function reject() {
  ElMessageBox.prompt('请填写驳回理由', '驳回补料', { inputPattern: /\S+/, inputErrorMessage: '请填写驳回理由' }).then(({ value }) => {
    const result = auditSupplement(current.value.id, false, value)
    result.error ? ElMessage.error(result.error) : ElMessage.success('已驳回，装柜明细未改')
  }).catch(() => {})
}
</script>

<script>
export default { name: '补料差异详情' }
</script>
