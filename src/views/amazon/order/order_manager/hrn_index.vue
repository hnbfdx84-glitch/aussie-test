<template>
  <div class="main-sty">
    <LogisticsMaintain></LogisticsMaintain>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const activeName = ref('maintain')
</script>

<style scoped>
.logistics-tabs {
  background: #fff;
}

.logistics-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
  padding: 0 20px;
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
}

.logistics-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}
</style>
