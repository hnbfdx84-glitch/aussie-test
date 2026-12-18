<template>
  <div class="main-sty purchase-ship">
    <div class="gird-line-head">
      <div>
        <h3>{{ title }}</h3>
        <div v-if="desc" class="font-extraSmall">{{ desc }}</div>
      </div>
      <div class="ps-head-right">
        <el-select v-model="shipStore.role" size="small" style="width: 128px">
          <el-option v-for="item in ROLES" :key="item" :label="item" :value="item"/>
        </el-select>
        <slot name="actions"/>
      </div>
    </div>
    <div class="ps-body">
      <slot/>
    </div>
  </div>
</template>

<script setup>
import { ROLES, shipStore } from '../mock.js'

defineProps({
  title: { type: String, default: '' },
  desc: { type: String, default: '' },
})
</script>

<script>
export default { name: 'PurchaseShipPage' }
</script>
