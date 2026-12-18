<template>
  <div class="fee-grid">
    <div class="fee-col">
      <div v-for="fee in addFees" :key="fee.code || fee.name" class="fee-row">
        <el-checkbox v-model="fee.checked" :disabled="disabled" @change="onCheck(fee)">
          + {{ fee.name }}
        </el-checkbox>
        <el-input-number
          v-if="fee.checked"
          v-model="fee.amount"
          :min="0"
          :precision="2"
          :disabled="disabled"
          controls-position="right"
          style="width: 140px"
        />
      </div>
    </div>
    <div class="fee-col">
      <div v-for="fee in minusFees" :key="fee.code || fee.name" class="fee-row">
        <el-checkbox v-model="fee.checked" :disabled="disabled" @change="onCheck(fee)">
          − {{ fee.name }}
        </el-checkbox>
        <el-input-number
          v-if="fee.checked"
          v-model="fee.amount"
          :min="0"
          :precision="2"
          :disabled="disabled"
          controls-position="right"
          style="width: 140px"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const ADD_ORDER = ['fumigationFee', 'certificationFee', 'historyOrderFee', 'otherFeeA']
const MINUS_ORDER = ['afterSaleFee', 'reworkFee', 'refundSampleFee', 'otherFeeB']

const props = defineProps({
  fees: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
})

const addFees = computed(() => orderFees(props.fees, ADD_ORDER, 'add'))
const minusFees = computed(() => orderFees(props.fees, MINUS_ORDER, 'minus'))

function orderFees(fees, codes, direction) {
  const rows = Array.isArray(fees) ? fees : []
  const ordered = codes.map(code => rows.find(item => item && item.code === code)).filter(Boolean)
  const rest = rows.filter(item => item && item.direction === direction && !codes.includes(item.code))
  return ordered.concat(rest)
}

function onCheck(fee) {
  if (!fee.checked) fee.amount = 0
}
</script>

<style scoped>
.fee-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}
.fee-col {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 16px;
}
.fee-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
  min-height: 32px;
}
</style>
