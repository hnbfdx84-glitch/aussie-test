<template>
  <PageShell title="CI 合同" desc="补料确认后生成。采购总监审批通过后，才能生成尾款请款单。">
    <el-table :data="shipStore.cis" border empty-text="还没有 CI 合同">
      <el-table-column label="CI 编号" width="160">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click="openPurchaseShip('ciDetail', { id: row.id, bizNo: row.ciNo })">{{ row.ciNo }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="{ row }"><StatusTag :status="row.status"/></template>
      </el-table-column>
      <el-table-column label="出货单号" prop="shipNo" width="160"/>
      <el-table-column label="供应商" prop="supplier" min-width="180"/>
      <el-table-column label="规划订单号" min-width="150">
        <template #default="{ row }"><PlanNos :plan-nos="row.planNos"/></template>
      </el-table-column>
      <el-table-column label="本次请款" width="130">
        <template #default="{ row }">{{ money(row.requestAmount, row.currency) }}</template>
      </el-table-column>
    </el-table>
  </PageShell>
</template>

<script setup>
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import PlanNos from '../components/PlanNos.vue'
import { money, shipStore } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'
</script>

<script>
export default { name: 'CI合同' }
</script>
