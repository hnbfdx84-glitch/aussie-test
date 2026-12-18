<template>
  <PageShell title="PI 合同" desc="勾选同供应商、同币种、同仓库且已审批的规划，生成一份 PI。订金按批次平均分摊。">
    <template #actions>
      <el-button type="primary" class="im-but-one" :disabled="!can('buy') || selected.length < 1" @click="create">生成 PI 合同</el-button>
    </template>
    <el-card class="ps-card" shadow="never">
      <template #header><span class="section-title">可生成合同的规划</span></template>
      <el-table :data="readyPlans" border @selection-change="selected = $event">
        <el-table-column type="selection" width="48"/>
        <el-table-column label="规划订单号" min-width="150">
          <template #default="{ row }"><PlanNos :plan-nos="[row.planNo]"/></template>
        </el-table-column>
        <el-table-column label="供应商" prop="supplier" min-width="180"/>
        <el-table-column label="产品线" prop="lineName" width="110"/>
        <el-table-column label="币种" prop="currency" width="70"/>
        <el-table-column label="仓库" prop="warehouse" width="130"/>
        <el-table-column label="总货值" width="120">
          <template #default="{ row }">{{ money(goodsAmount(row.skus), row.currency) }}</template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-table :data="shipStore.pis" border>
      <el-table-column label="PI 编号" min-width="150">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click="openPurchaseShip('piEdit', { id: row.id, bizNo: row.piNo })">{{ row.piNo }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="140">
        <template #default="{ row }"><StatusTag :status="row.status"/></template>
      </el-table-column>
      <el-table-column label="供应商" prop="supplier" min-width="180"/>
      <el-table-column label="规划订单号" min-width="160">
        <template #default="{ row }"><PlanNos :plan-nos="row.planNos"/></template>
      </el-table-column>
      <el-table-column label="合同总额" width="130">
        <template #default="{ row }">{{ money(row.total, row.currency) }}</template>
      </el-table-column>
      <el-table-column label="订金" width="120">
        <template #default="{ row }">{{ money(row.deposit, row.currency) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button link type="primary" @click="openPurchaseShip('paymentDetail', { id: row.paymentId, bizNo: row.piNo })">请款单</el-button>
        </template>
      </el-table-column>
    </el-table>
  </PageShell>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import PlanNos from '../components/PlanNos.vue'
import { can, goodsAmount, money, shipStore } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const selected = ref([])
const readyPlans = computed(() => shipStore.plans.filter(item => item.status === '待生成PI' && !item.piId))

function create() {
  const ids = selected.value.map(item => item.id)
  const first = selected.value[0]
  if (selected.value.some(item => item.supplier !== first.supplier || item.currency !== first.currency || item.warehouse !== first.warehouse)) {
    ElMessage.error('同一 PI 须为同供应商、同币种、同仓库')
    return
  }
  openPurchaseShip('piEdit', { planIds: ids.join(','), bizNo: '新建' })
}
</script>

<script>
export default { name: 'PI合同' }
</script>
