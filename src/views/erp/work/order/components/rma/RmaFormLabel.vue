<template>
  <span>{{ label }}</span>
  <el-tooltip :content="tip" placement="top" effect="dark">
    <el-icon style="margin-left: 4px; cursor: help;">
      <question-filled/>
    </el-icon>
  </el-tooltip>
</template>

<script setup>
import {QuestionFilled} from '@element-plus/icons-vue';

/**
 * 带气泡说明的表单项标签，用于替换各页 el-form-item 的 #label 插槽内容。
 *
 * 使用位置：add / edit / copy 页（rma_dialog 的多数标签没有气泡说明，只有仓库等处用到）。
 * 放在 #label 插槽里使用：
 * <template #label><rma-form-label label="仓库SKU" tip="选择出现客诉问题的SKU，可多选"/></template>
 *
 * 注意：没有 v-if 判断，tip 为空时仍会渲染一个空的气泡图标；
 * 不需要气泡的场景请直接用 <span>，不要传空 tip。
 *
 * props：
 * - label：标签文案
 * - tip：气泡内容
 */
defineProps({
  label: {
    type: String,
    required: true,
  },
  tip: {
    type: String,
    default: '',
  },
});
</script>
