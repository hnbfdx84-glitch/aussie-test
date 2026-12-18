<template>
  <PageShell title="采购船务工作台" desc="从采购规划到 CI 请款。右上角切换角色后，各页面按钮按角色开放。当前数据只在浏览器里演示，不请求后端。">
    <div class="stat-row">
      <div class="stat-card"><span class="font-extraSmall">进行中规划</span><strong>{{ plansAlive }}</strong></div>
      <div class="stat-card"><span class="font-extraSmall">待处理审批</span><strong>{{ pendingAudit }}</strong></div>
      <div class="stat-card"><span class="font-extraSmall">待出货规划</span><strong>{{ shippable }}</strong></div>
      <div class="stat-card"><span class="font-extraSmall">待财务审核</span><strong>{{ financePending }}</strong></div>
    </div>
    <div class="flow-grid">
      <button v-for="item in flows" :key="item.key" class="flow-card" type="button" @click="openPurchaseShip(item.key)">
        <b>{{ item.step }} {{ item.title }}</b>
        <span class="font-extraSmall">{{ item.desc }}</span>
      </button>
    </div>
  </PageShell>
</template>

<script setup>
import { computed } from 'vue'
import PageShell from '../components/PageShell.vue'
import { shippablePlans, shipStore } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'
import '../purchaseShip.css'

const plansAlive = computed(() => shipStore.plans.filter(item => !['已取消', '已出货完成'].includes(item.status)).length)
const pendingAudit = computed(() => shipStore.plans.filter(item => item.status === '待总监审批').length
  + shipStore.shipments.filter(item => item.status === '待审批').length
  + shipStore.bookings.filter(item => item.status === '待总经理审批').length
  + shipStore.cis.filter(item => item.status === '待总监审批').length
  + shipStore.supplements.filter(item => item.status === '待总监审批').length)
const shippable = computed(() => shippablePlans().length)
const financePending = computed(() => shipStore.payments.filter(item => item.status === '待财务审核').length)

const flows = [
  { step: '1', key: 'plan', title: '采购规划', desc: '附加费用、总监审批，批次在生成 PI 时回写' },
  { step: '2', key: 'pi', title: 'PI 合同', desc: '合并规划，订金按批次平均分摊并生成请款' },
  { step: '3', key: 'payment', title: '合同请款', desc: 'PI 订金与 CI 尾款，财务审核付款' },
  { step: '4', key: 'shipment', title: '出货计划', desc: '按未使用批次拆件，不展示可用数量和剩余数量' },
  { step: '5', key: 'booking', title: '订舱计划', desc: '推荐头程、尾程或合程，详情不含 SKU 与订金' },
  { step: '6', key: 'supplement', title: '补料差异', desc: '新增 SKU 和配件，并对照规划剩余数量' },
  { step: '7', key: 'ci', title: 'CI 合同', desc: '采购总监审批通过后才能请款' },
]
</script>

<script>
export default { name: '采购船务工作台' }
</script>
