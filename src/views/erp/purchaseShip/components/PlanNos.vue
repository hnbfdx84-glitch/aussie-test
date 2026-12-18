<template>
  <el-link
    v-for="planNo in list"
    :key="planNo"
    class="plan-link"
    type="primary"
    :underline="false"
    @click="openPlan(planNo)"
  >{{ planNo }}</el-link>
</template>

<script setup>
import { computed } from 'vue'
import { shipStore } from '../mock.js'
import { openPurchaseShip } from '@/utils/purchaseShipNav.js'

const props = defineProps({
  planNos: { type: [Array, String], default: () => [] },
})

const list = computed(() => Array.isArray(props.planNos) ? props.planNos : String(props.planNos || '').split('、').filter(Boolean))

function openPlan(planNo) {
  const plan = shipStore.plans.find(item => item.planNo === planNo)
  if (!plan) return
  openPurchaseShip('planDetail', { id: plan.id, planNo: plan.planNo, bizNo: plan.planNo })
}
</script>
