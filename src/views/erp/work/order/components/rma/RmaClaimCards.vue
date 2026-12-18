<template>
  <el-card v-if="claimStatus" class="form-section-card">
    <template #header>
      <rma-section-header title="仓库索赔" :icon="icon"/>
    </template>
    <slot name="claim"/>
  </el-card>

  <el-card v-if="azClaimStatus" class="form-section-card">
    <template #header>
      <rma-section-header title="A-Z仓库索赔" :icon="icon"/>
    </template>
    <slot name="azClaim"/>
  </el-card>
</template>

<script setup>
import {Edit} from '@element-plus/icons-vue';
import RmaSectionHeader from './RmaSectionHeader.vue';

/**
 * 两张索赔卡片的外壳（仓库索赔 / A-Z 仓库索赔）。
 *
 * 使用位置：add / edit / copy / rma_dialog（details 页的索赔信息是只读表格，未接入）。
 *
 * claim-info / az-claim-info 通过插槽从页面放入，页面仍持有自己的 ref，
 * 因此 saveOrder 与 handleClaimStatusChange 里读子组件 state 的写法完全不变；
 * 卡片的 v-if 条件也保持原样（渲染/卸载时机不变，ref 不会提前变成 null）。
 *
 * props：
 * - claimStatus：是否显示「仓库索赔」卡
 * - azClaimStatus：是否显示「A-Z仓库索赔」卡
 * - icon：两张卡共用的标题图标
 *
 * slots：
 * - claim：仓库索赔卡正文（放 claim-info）
 * - azClaim：A-Z 索赔卡正文（放 az-claim-info）
 */
defineProps({
  claimStatus: {
    type: Boolean,
    default: false,
  },
  azClaimStatus: {
    type: Boolean,
    default: false,
  },
  icon: {
    type: [Object, Function, String],
    default: Edit,
  },
});
</script>
