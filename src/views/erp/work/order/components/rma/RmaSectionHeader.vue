<template>
  <div class="section-header">
    <el-icon v-if="icon">
      <component :is="icon"/>
    </el-icon>
    <span>{{ title }}</span>
    <slot name="extra"/>
  </div>
</template>

<script setup>
/**
 * RMA 工单各区块的标题（el-card 的 #header 内容）。
 *
 * 使用位置：add / edit / copy / details / rma_dialog 五个页面，以及 RmaClaimCards。
 *
 * 只替换 header 里的 div，卡片本身仍留在页面里：
 * 这样卡片的 v-if、class 和闭合位置完全不变，避免区块显隐与时序被改动；
 * 页面 scoped 样式里的 `.form-section-card > :deep(.el-card__header)` 后代选择器也仍然生效
 * （el-card 一旦被封装进组件，这个选择器就失效了）。
 *
 * 插槽：
 * - extra：右侧附加内容，不套包裹节点，放进来的按钮/徽标仍是 .section-header 的直接子元素，
 *   页面原有的 margin-left:auto（详情页编辑按钮）与 margin-left:8px（「配」徽标）继续生效。
 *
 * props：
 * - title：标题文案
 * - icon：Element Plus 图标组件，不传时整个图标位不渲染
 */
defineProps({
  title: {
    type: String,
    default: '',
  },
  icon: {
    type: [Object, Function, String],
    default: null,
  },
});
</script>

<style scoped>
.section-header {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #303133;
}

.section-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}
</style>
