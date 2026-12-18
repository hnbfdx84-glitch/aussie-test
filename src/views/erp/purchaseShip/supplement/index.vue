<template>
  <PageShell title="补料差异申请" desc="采购新增 SKU 或配件。配件不计价。规划剩余数量只在申请单中对照，不能直接改成出货量。">
    <el-table :data="shipStore.supplements" border empty-text="还没有补料差异申请">
      <el-table-column label="申请单号" width="160">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click="openPurchaseShip('supplementDetail', { id: row.id, bizNo: row.applyNo })">{{ row.applyNo }}</el-link>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template #default="{ row }"><StatusTag :status="row.status"/></template>
      </el-table-column>
      <el-table-column label="出货单号" prop="shipNo" width="160"/>
      <el-table-column label="新增行数" width="100">
        <template #default="{ row }">{{ row.lines.length }}</template>
      </el-table-column>
      <el-table-column label="价格差异">
        <template #default="{ row }">{{ row.priceMismatch ? '需总监同时审核价格' : '与价单一致' }}</template>
      </el-table-column>
    </el-table>
  </PageShell>
</template>

<script setup>
import PageShell from '../components/PageShell.vue'
import StatusTag from '../components/StatusTag.vue'
import { shipStore } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'
</script>

<script>
export default { name: '补料差异申请' }
</script>
