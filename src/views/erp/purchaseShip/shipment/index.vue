<template>
  <PageShell title="出货计划" desc="勾选规划后，只汇总未使用批次。选定批次再填 SKU 数量。不展示可用数量和剩余数量。">
    <template #actions>
      <el-button type="primary" class="im-but-one" :disabled="!can('buy')" @click="openSplit">按件拆分出货</el-button>
    </template>
    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">可出货规划</span></template>
      <el-table :data="shippablePlans()" border @selection-change="selected = $event">
        <el-table-column type="selection" width="48"/>
        <el-table-column label="规划订单号">
          <template #default="{ row }"><PlanNos :plan-nos="[row.planNo]"/></template>
        </el-table-column>
        <el-table-column label="供应商" prop="supplier"/>
        <el-table-column label="仓库" prop="warehouse"/>
        <el-table-column label="币种" prop="currency" width="80"/>
        <el-table-column label="未使用批次">
          <template #default="{ row }">{{ unusedBatches([row.id]).map(item => item.batchNo).join('、') }}</template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-table :data="shipStore.shipments" border>
      <el-table-column label="出货单号" width="160">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click="openPurchaseShip('shipmentDetail', { id: row.id, bizNo: row.shipNo })">{{ row.shipNo }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="{ row }"><StatusTag :status="row.status"/></template>
      </el-table-column>
      <el-table-column label="批次号" prop="batchNo" width="120"/>
      <el-table-column label="规划订单号" min-width="150">
        <template #default="{ row }"><PlanNos :plan-nos="row.planNos"/></template>
      </el-table-column>
      <el-table-column label="扣除订金" width="130">
        <template #default="{ row }">{{ money(row.depositDeducted, row.currency) }}</template>
      </el-table-column>
      <el-table-column label="供应商" prop="supplier" min-width="180"/>
    </el-table>

    <el-dialog v-model="visible" title="按件拆分出货" width="860px">
      <el-form label-width="88px">
        <el-form-item label="批次号">
          <el-select v-model="batchKey" placeholder="选择未使用批次" style="width: 360px" @change="fillLines">
            <el-option v-for="item in batchOptions" :key="item.key" :label="`${item.batchNo} / ${item.planNo}`" :value="item.key"/>
          </el-select>
        </el-form-item>
      </el-form>
      <el-table :data="lines" border empty-text="请先选择批次号">
        <el-table-column label="规划订单号" prop="planNo" width="150"/>
        <el-table-column label="批次号" prop="batchNo" width="120"/>
        <el-table-column label="SKU" prop="sku" width="140"/>
        <el-table-column label="产品" prop="name"/>
        <el-table-column label="本次出货数量" width="160">
          <template #default="{ row }"><el-input-number v-model="row.qty" :min="0" :step="1" controls-position="right"/></template>
        </el-table-column>
      </el-table>
      <div class="ps-actions m-t-8">
        <el-upload :auto-upload="false" :show-file-list="false" accept=".csv,.txt" :on-change="importFile">
          <el-button>导入批次号</el-button>
        </el-upload>
        <span class="font-extraSmall">模板列：规划订单号、批次号、SKU、数量。校验失败不会部分导入。</span>
      </div>
      <template #footer>
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="confirmSplit">确认出货</el-button>
      </template>
    </el-dialog>
  </PageShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import PlanNos from '../components/PlanNos.vue'
import { can, createShipment, money, parseBatchImport, shippablePlans, shipStore, skuChoices, unusedBatches } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const selected = ref([])
const visible = ref(false)
const batchKey = ref('')
const lines = ref([])
const planIds = computed(() => selected.value.map(item => item.id))
const batchOptions = computed(() => unusedBatches(planIds.value).map(item => ({ ...item, key: `${item.planId}|${item.batchNo}` })))

function openSplit() {
  const ids = planIds.value
  if (!ids.length) return ElMessage.warning('请先勾选采购规划')
  const first = selected.value[0]
  if (selected.value.some(item => item.supplier !== first.supplier || item.currency !== first.currency || item.warehouse !== first.warehouse)) {
    return ElMessage.error('合并出货必须为同供应商、同币种、同仓库')
  }
  batchKey.value = ''
  lines.value = []
  visible.value = true
}

function fillLines() {
  const batch = batchOptions.value.find(item => item.key === batchKey.value)
  if (!batch) return
  lines.value = skuChoices(batch.planId).map(item => ({
    planId: item.planId, planNo: item.planNo, batchNo: batch.batchNo, sku: item.sku, name: item.name, price: item.price, qty: 0,
  }))
}

function importFile(uploadFile) {
  const reader = new FileReader()
  reader.onload = () => {
    const result = parseBatchImport(reader.result, planIds.value)
    if (result.error) return ElMessage.error(result.error)
    const keys = new Set(result.lines.map(item => `${item.planId}|${item.batchNo}`))
    if (keys.size !== 1) return ElMessage.error('一次导入只能包含一个未使用批次')
    batchKey.value = [...keys][0]
    lines.value = result.lines
    ElMessage.success('导入校验通过')
  }
  reader.readAsText(uploadFile.raw)
}

function confirmSplit() {
  const result = createShipment(planIds.value, lines.value)
  if (result.error) return ElMessage.error(result.error)
  visible.value = false
  ElMessage.success('出货单已生成，批次订金已整笔扣除')
  openPurchaseShip('shipmentDetail', { id: result.shipment.id, bizNo: result.shipment.shipNo })
}
</script>

<script>
export default { name: '出货计划' }
</script>
