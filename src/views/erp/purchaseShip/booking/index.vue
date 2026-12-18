<template>
  <PageShell title="订舱计划" desc="由订舱执行改名。船务选择头程、尾程或合程，总经理审批后执行。">
    <el-table :data="shipStore.bookings" border>
      <el-table-column label="订舱单号" width="160">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click="openPurchaseShip('bookingDetail', { id: row.id, bizNo: row.bookingNo })">{{ row.bookingNo }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="130">
        <template #default="{ row }"><StatusTag :status="row.status"/></template>
      </el-table-column>
      <el-table-column label="出货单号" prop="shipNo" width="160"/>
      <el-table-column label="规划订单号" min-width="150">
        <template #default="{ row }"><PlanNos :plan-nos="row.planNos"/></template>
      </el-table-column>
      <el-table-column label="货代">
        <template #default="{ row }">{{ row.forwarders.map(item => `${item.segment} ${item.name || ''}`).join('；') || '待选择' }}</template>
      </el-table-column>
      <el-table-column label="目的仓" prop="warehouse"/>
    </el-table>
  </PageShell>
</template>

<script setup>
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import PlanNos from '../components/PlanNos.vue'
import { shipStore } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'
</script>

<script>
export default { name: '订舱计划' }
</script>
