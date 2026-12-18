<template>
  <el-popover
    ref="popoverRef"
    placement="bottom"
    :width="400"
    trigger="click"
    :show-after="0"
    popper-class="tracking-popover"
    @show="handlePopoverShow"
  >
    <template #reference>
      <slot>
        <span>{{ trackingNumber }}</span>
      </slot>
    </template>

    <div class="tracking-popover-wrapper">
      <!-- 固定的标题栏 -->
      <div class="tracking-fixed-header">
        <div v-if="trackingData && trackingData.length > 0" class="tracking-header">
          <span class="tracking-number">运单号: {{ trackingNumber }}</span>
          <div class="header-actions">
            <!-- 签收状态显示 -->
            <div class="sign-status" :class="{ 'signed': signFlag === 1, 'unsigned': signFlag !== 1 }">
              <el-icon v-if="signFlag === 1"><Check /></el-icon>
              <span>{{ signFlag === 1 ? '已签收' : '未签收' }}</span>
            </div>
            <el-icon 
              class="close-icon" 
              @click="closePopover"
            >
              <Close />
            </el-icon>
          </div>
        </div>
      </div>

      <!-- 可滚动的内容区域 -->
      <div 
        v-loading="loading" 
        class="tracking-scroll-content"
      >
        <div v-if="error" class="error-message">
          <el-icon><WarningFilled /></el-icon>
          <span>{{ error }}</span>
        </div>

        <div v-else-if="trackingData && trackingData.length > 0" class="tracking-content">
          <el-timeline class="tracking-timeline">
            <el-timeline-item
              v-for="(item, index) in trackingData"
              :key="index"
              :timestamp="formatTime(item.time)"
              :color="'#409EFF'"
              size="large"
            >
              <div class="timeline-content">
                <div class="status-text"><el-icon><timer /></el-icon> {{ formatTime(item.opTime) }} <span style="color: rgb(95, 201, 172);margin-left: 10px">[ {{item.shipStatus}} ]</span></div>
                <div class="status-text"><el-icon><Location /></el-icon> {{ item.trackDesc }} </div>
              </div>
            </el-timeline-item>
          </el-timeline>

          <!-- 查看更多按钮 -->
          <div v-if="!showAllData" class="load-more-container">
            <el-button 
              link 
              type="primary" 
              size="small"
              @click="loadMoreTracking"
              :loading="loadingMore"
            >
              <el-icon><ArrowDown /></el-icon>
              查看更多
            </el-button>
          </div>
        </div>

        <div v-else class="no-data">
          <el-empty description="暂无物流信息" :image-size="80" />
        </div>
      </div>
    </div>
  </el-popover>
</template>

<script setup>
import { ref, onUnmounted, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {WarningFilled, Refresh, Location, Timer, ArrowDown, Close, Check} from '@element-plus/icons-vue'
import orderListApi from '@/api/amazon/order/orderListApi.js'

const props = defineProps({
  trackingNumber: {
    type: String,
    default: ''
  },
  orderItemId: {
    type: String,
    default: ''
  },
  // 是否自动加载物流信息
  autoLoad: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['load-success', 'load-error'])

const popoverRef = ref(null)
const contentRef = ref(null)
const loading = ref(false)
const loadingMore = ref(false)
const trackingData = ref([])
const error = ref('')
const showAllData = ref(false) // 标记是否显示全部数据
const signFlag = ref(0) // 签收标识，1表示已签收

// 拖拽相关状态
const isDragging = ref(false)
const dragOffset = ref({ x: 0, y: 0 })
const popoverElement = ref(null)

// popover显示时触发
function handlePopoverShow() {
  // 每次显示都请求数据
  if (props.orderItemId) {
    fetchTrackingInfo()
    showAllData.value = false // 重置显示全部标记
  }
}

// 获取物流追踪信息
async function fetchTrackingInfo() {
  if (!props.orderItemId) {
    return
  }
  loading.value = true
  error.value = ''
  try {
    const res = await orderListApi.getTrackingInfo(props.orderItemId,props.trackingNumber)
    // 如果后端有提供物流追踪接口，使用以下方式：
    if (res.code === '200' || res.code === '201') {
      trackingData.value = res.data || []
      // 从响应中获取signFlag，如果没有则默认为0
      if (trackingData.value.length > 0 ){
        signFlag.value = trackingData.value[0].signFlag  ? 1 : 0
      }
      emit('load-success', res.data)
    } else {
      error.value = res.msg || '获取物流信息失败'
      emit('load-error', res.msg)
    }
    
    // 暂时显示提示信息
    // error.value = '物流追踪功能待接入API'
    
  } catch (err) {
    console.error('获取物流信息失败:', err)
    error.value = '获取物流信息失败，请稍后重试'
    emit('load-error', err)
  } finally {
    loading.value = false
  }
}

// 刷新物流信息
function refreshTracking() {
  showAllData.value = false // 重置显示全部标记
  fetchTrackingInfo()
}

// 加载更多物流信息
async function loadMoreTracking() {
  if (!props.orderItemId || loadingMore.value) {
    return
  }
  loadingMore.value = true
  try {
    // 调用后端API获取全部数据
    const res = await orderListApi.queryTrack718ByTrackingNo(props.orderItemId)
    
    if (res.code === '200' || res.code === '201') {
      // 显示全部数据
      trackingData.value = res.data || []
      // 从响应中获取signFlag，如果没有则默认为0
      if (trackingData.value.length > 0 ){
        signFlag.value = trackingData.value[0].signFlag  ? 1 : 0
      }
      showAllData.value = true // 标记为已显示全部
      emit('load-success', res.data)
    } else {
      ElMessage.warning(res.msg || '获取更多物流信息失败')
      emit('load-error', res.msg)
    }
  } catch (err) {
    console.error('获取更多物流信息失败:', err)
    ElMessage.error('获取更多物流信息失败，请稍后重试')
    emit('load-error', err)
  } finally {
    loadingMore.value = false
  }
}

// 格式化时间
function formatTime(time) {
  if (!time) return ''
  
  // 如果已经是格式化好的字符串，直接返回
  if (typeof time === 'string' && time.includes('-')) {
    return time
  }
  
  // 如果是时间戳，进行格式化
  const date = new Date(time)
  if (isNaN(date.getTime())) {
    return time
  }
  
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

// 关闭popover
function closePopover() {
  if (popoverRef.value) {
    popoverRef.value.hide()
  }
}

// 暴露方法供父组件调用
defineExpose({
  fetchTrackingInfo,
  refreshTracking,
  loadMoreTracking,
  closePopover
})
</script>

<style scoped>
/* 物流单号链接样式 */
.tracking-number-link {
  color: var(--el-color-primary);
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  display: inline-block;
}

.tracking-number-link:hover {
  color: var(--el-color-primary-light-3);
  text-decoration: underline;
  transform: translateY(-1px);
}

.tracking-number-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background-color: var(--el-color-primary);
  transition: width 0.3s ease;
}

.tracking-number-link:hover::after {
  width: 100%;
}

.tracking-popover-wrapper {
  display: flex;
  flex-direction: column;
  max-height: 500px;
}

/* 固定的标题栏 */
.tracking-fixed-header {
  flex-shrink: 0;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  z-index: 1;
}

/* 可滚动的内容区域 */
.tracking-scroll-content {
  flex: 1;
  overflow-y: auto;
  min-height: 0; /* 重要：允许flex子元素缩小 */
  padding-top: 12px; /* 增加顶部间距，防止内容太贴近顶部 */
}

/* 自定义滚动条样式 */
.tracking-scroll-content::-webkit-scrollbar {
  width: 6px;
}

.tracking-scroll-content::-webkit-scrollbar-thumb {
  background-color: var(--el-border-color);
  border-radius: 3px;
}

.tracking-scroll-content::-webkit-scrollbar-track {
  background-color: transparent;
}

.tracking-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 签收状态样式 */
.sign-status {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.sign-status.signed {
  color: var(--el-color-success);
  background-color: var(--el-color-success-light-9);
}

.sign-status.unsigned {
  color: var(--el-text-color-secondary);
  background-color: var(--el-fill-color-lighter);
}

.sign-status .el-icon {
  font-size: 14px;
}

.close-icon {
  font-size: 18px;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  transition: color 0.3s;
  
  &:hover {
    color: var(--el-color-danger);
  }
}

.tracking-number {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.tracking-timeline {
  padding-left: 8px;
}

/* 调整时间轴项的间距 */
.tracking-timeline :deep(.el-timeline-item) {
  padding-bottom: 8px;
}

.tracking-timeline :deep(.el-timeline-item__wrapper) {
  padding-left: 20px;
}

.timeline-content {
  padding: 2px 0;
}

.status-text {
  font-size: 14px;
  color: var(--el-text-color-primary);
  line-height: 1.6;
  margin-bottom: 4px;
}

.location-text {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  color: var(--el-color-danger);
  font-size: 13px;
}

.no-data {
  padding: 20px 0;
}

/* 加载更多按钮容器 */
.load-more-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 12px 0 8px 0;
  border-top: 1px solid var(--el-border-color-lighter);
  margin-top: 8px;
}
</style>

<style>
/* 全局样式，用于popover */
.tracking-popover {
  padding: 16px !important;
}
</style>
