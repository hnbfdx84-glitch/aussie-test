<template>
  <el-dialog
    v-model="visible"
    title="平台自定义排序"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="sort-container">
      <div class="sort-tips">
        <el-icon><InfoFilled /></el-icon>
        <span>拖拽平台项可调整排序，ALL 平台始终位于首位</span>
      </div>
      <draggable
        v-model="sortList"
        class="draggable-list"
        :animation="300"
        handle=".drag-handle"
        :filter="'.no-drag'"
        @start="dragStart"
        @end="dragEnd"
      >
        <template #item="{ element, index }">
          <div class="sort-item" :class="{ 'is-all': element.platformCode === 'ALL', 'no-drag': element.platformCode === 'ALL' }">
            <Drag 
              v-if="element.platformCode !== 'ALL'"
              class="drag-handle" 
              theme="outline" 
              size="18" 
              fill="#9a9a9a" 
              :strokeWidth="2" 
            />
            <span v-else class="drag-placeholder"></span>
            <img :src="element.icon" :alt="element.platformName" class="platform-icon" />
            <span class="platform-name">{{ element.platformName }}</span>
            <span class="sort-index">{{ index + 1 }}</span>
          </div>
        </template>
      </draggable>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="saving">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { InfoFilled } from '@element-plus/icons-vue'
import { Drag } from '@icon-park/vue-next'
import draggable from 'vuedraggable'
import orderListApi from '@/api/amazon/order/orderListApi'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  platformList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const visible = ref(false)
const sortList = ref([])
const saving = ref(false)

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    // 打开弹窗时，初始化排序列表（排除 ALL 平台，因为它始终在第一位）
    const allPlatform = props.platformList.find(item => item.platformCode === 'ALL')
    const otherPlatforms = props.platformList.filter(item => item.platformCode !== 'ALL')
    
    sortList.value = allPlatform 
      ? [allPlatform, ...otherPlatforms]
      : [...otherPlatforms]
  }
})

// 监听 visible 变化，同步到 modelValue
watch(visible, (val) => {
  emit('update:modelValue', val)
})

const dragStart = () => {
  // 拖拽开始
}

const dragEnd = () => {
  // 拖拽结束，确保 ALL 平台始终在第一位
  const allIndex = sortList.value.findIndex(item => item.platformCode === 'ALL')
  if (allIndex > 0) {
    const allPlatform = sortList.value[allIndex]
    sortList.value.splice(allIndex, 1)
    sortList.value.unshift(allPlatform)
  }
}

const handleClose = () => {
  visible.value = false
}

const handleConfirm = async () => {
  try {
    saving.value = true
    
    // 构建排序数据，排除 ALL 平台（因为它始终在第一位）
    const platformsToSort = sortList.value.filter(item => item.platformCode !== 'ALL')
    const sortData = platformsToSort.map((item, index) => ({
      platformId: item.platformId,
      platformCode: item.platformCode,
      platformName: item.platformName,
      icon: item.icon,
      sort: index + 1 // 从 1 开始，因为 ALL 是 0
    }))
    
    // 调用 API 保存排序
    await orderListApi.savePlatformSort(sortData)
    
    ElMessage.success('排序保存成功')
    emit('confirm', [...sortList.value])
    visible.value = false
  } catch (error) {
    console.error('保存排序失败:', error)
    ElMessage.error('保存排序失败')
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.sort-container {
  padding: 5px 0;
}

.sort-tips {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  margin-bottom: 16px;
  background-color: var(--el-color-info-light-9);
  border-radius: 4px;
  color: var(--el-color-info);
  font-size: 13px;
}

.sort-tips .el-icon {
  font-size: 16px;
}

.draggable-list {
  max-height: 400px;
  overflow-y: auto;
}

.draggable-list::-webkit-scrollbar {
  width: 6px;
}

.draggable-list::-webkit-scrollbar-thumb {
  background: var(--el-border-color);
  border-radius: 3px;
}

.draggable-list::-webkit-scrollbar-track {
  background: transparent;
}

.sort-item {
  display: flex;
  align-items: center;
  padding: 6px 20px;
  margin-bottom: 8px;
  background-color: var(--el-bg-color);
  border: 1px solid var(--el-border-color-light);
  border-radius: 6px;
  cursor: move;
  transition: all 0.3s;
}

.sort-item:hover {
  background-color: var(--el-fill-color-light);
  border-color: var(--el-color-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.sort-item.is-all {
  background-color: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary-light-7);
}

.sort-item.is-all {
  cursor: default;
}

.sort-item.is-all .platform-name {
  color: var(--el-color-primary);
  font-weight: 500;
}

.drag-placeholder {
  width: 18px;
  margin-right: 12px;
  flex-shrink: 0;
}

.drag-handle {
  margin-right: 12px;
  cursor: grab;
  transition: all 0.3s;
  flex-shrink: 0;
}

.drag-handle:active {
  cursor: grabbing;
}

.sort-item:hover .drag-handle {
  fill: var(--el-color-primary);
}

.platform-icon {
  width: 32px;
  height: 29px;
  margin-right: 12px;
  object-fit: contain;
  border-radius: 4px;
}

.platform-name {
  flex: 1;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.sort-index {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  font-weight: 500;
  min-width: 30px;
  text-align: right;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
