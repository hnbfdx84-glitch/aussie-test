<template>
  <el-dialog
      :model-value="modelValue"
      title="视频预览"
      width="80%"
      append-to-body
      @update:model-value="handleVisibleChange"
      @close="handleClose"
  >
    <div style="display:flex;justify-content:center;align-items:center;height:400px;max-height:600px;">
      <video
          ref="videoRef"
          :src="currentVideo"
          controls
          style="max-width:100%;max-height:100%;"
          autoplay
      />
    </div>
  </el-dialog>
</template>

<script setup>
import {ref} from 'vue';
import {useRmaVideoPreview} from '@/views/erp/work/order/composables/useRmaWorkOrderForm.js';

/**
 * 工单附件视频预览弹窗。
 *
 * 使用位置：add / edit / copy 三页（details 页的附件区自带预览，不接本组件）。
 *
 * 打开方式兼容两种，且共用同一个 useRmaVideoPreview 实例：
 * - 页面 ref.open(url)：保留改造前 @click="handleVideoClick(url)" 的写法；
 * - v-model（modelValue）：由页面自己控制显隐。
 *
 * handleVisibleChange 只同步 v-model；handleClose 额外调用 handleVideoClose 暂停并清空 src，
 * 避免弹窗关闭后音频继续播放。
 *
 * props：
 * - modelValue：弹窗显隐
 * expose：open(url) —— 设置视频地址并打开弹窗
 */
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue']);

const {currentVideo, videoRef, handleVideoClose} = useRmaVideoPreview();

function handleVisibleChange(visible) {
  emit('update:modelValue', visible);
}

function handleClose() {
  handleVideoClose();
  emit('update:modelValue', false);
}

function open(url) {
  currentVideo.value = url;
  emit('update:modelValue', true);
}

defineExpose({open});
</script>
