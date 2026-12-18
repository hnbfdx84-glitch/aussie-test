<template>
  <el-tag :type="tagType" size="small">{{ status || '-' }}</el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: '' },
})

const tagType = computed(() => {
  const status = props.status || ''
  if (status.includes('驳回') || status === '已取消' || status === '已作废') return 'danger'
  if (status.includes('待') || status.includes('审批') || status.includes('审核')) return 'warning'
  if (['已付款', '订金已支付', '无需支付', '已订舱', '已通过', '出货完成', '已出货完成', '已审批', '生产中'].includes(status)) return 'success'
  return 'info'
})
</script>
