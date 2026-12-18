<template>
  <div class="main-sty">
    <!-- 左侧平台列表 -->
    <div class="platform-list" :class="{ collapsed: isCollapsed }">
      <!-- 折叠按钮 -->
      <div class="collapse-btn" @click="toggleCollapse">
        <el-icon :class="{ rotated: isCollapsed }">
          <ArrowLeft />
        </el-icon>
      </div>

      <div class="search-box" v-show="!isCollapsed">
        <el-button 
          class="sort-btn" 
          :icon="MoreFilled" 
          circle
          size="small" 
          @click="showSortDialog = true"
          title="平台自定义排序"
        />
        <el-input v-model="searchText" placeholder="搜索平台" :prefix-icon="Search" clearable size="small" />
      </div>
      <div class="platforms">
        <div v-for="item in platformList" :key="item.platformCode" class="platform-item"
             :class="{ active: selectedPlatform === item.platformCode, disabled: tableLoading }"
             @click="handlePlatformSelect(item)" :title="isCollapsed ? item.platformName : ''">
          <img :src="item.icon" :alt="item.platformName" class="platform-icon">
          <span class="platform-name" v-show="!isCollapsed">{{ item.platformName }}</span>
        </div>
      </div>
    </div>
    <!-- 右侧内容区 -->
    <div  ref="pageContainer"  style="overflow-y: auto;" >
      <Table
          ref="tableRef"
          :platform-code="selectedPlatform"
          :route-order-id="routeOrderId"
          :pending-order-item-id="pendingOrderItemId"
          @update:loading="handleTableLoading"
      />
    </div>
    
    <!-- 平台排序弹窗 -->
    <PlatformSortDialog 
      v-model="showSortDialog" 
      :platform-list="platformList"
      @confirm="handleSortConfirm"
    />
  </div>
</template>

<script>
export default { name: "订单列表" };
</script>

<script setup>
import {ref, watch, reactive, onMounted, onUnmounted, nextTick, computed} from 'vue'
import {Search, ArrowLeft, Bottom, Top, MoreFilled} from '@element-plus/icons-vue'
import {useRoute} from 'vue-router'
import Table from "./components/table.vue";
import PlatformSortDialog from "./components/platform_sort.vue";
import { ElMessage } from 'element-plus'
import orderListApi from '@/api/amazon/order/orderListApi'
import { useDark } from '@vueuse/core';

// 黑夜模式状态
const isDark = useDark();
const route = useRoute();
const routeOrderId = computed(() => {
  const value = route.query.wOrderId
  if (value)
    selectedPlatform.value = 'ALL'
  return Array.isArray(value) ? value[0] : (value || '')
})

const pendingOrderItemId = computed(() => {
  const value = route.query.pendingOrderItemId
  if (value)
    selectedPlatform.value = 'ALL'
  return Array.isArray(value) ? value[0] : (value || '')
})

let pageContainer = ref(null)
const showBackTop = ref(false)
const showBackBottom = ref(false)

// 检查滚动位置
const checkScrollPosition = () => {
  const container = pageContainer.value
  if (!container) return

  const scrollTop = container.scrollTop
  const clientHeight = container.clientHeight
  const scrollHeight = container.scrollHeight

  // 显示/隐藏回到顶部按钮（距离顶部超过200px时显示）
  showBackTop.value = scrollTop > 200

  // 显示/隐藏回到底部按钮（距离底部超过200px时显示）
  showBackBottom.value = scrollHeight - (scrollTop + clientHeight) > 200
}

// 平滑滚动到顶部
const scrollToTop = () => {
  pageContainer.value?.scrollTo({
    top: 200,
    behavior: 'smooth'
  })
}

// 平滑滚动到底部
const scrollToBottom = () => {
  pageContainer.value?.scrollTo({
    top: 1000,
    behavior: 'smooth'
  })
}

// 平台搜索关键词
const searchText = ref('')
// 当前选中的平台。从库存页带着订单号进来时，先切到 ALL，避免子组件首次挂载时平台还是空的
const selectedPlatform = ref('')
if (route.query.pendingOrderItemId || route.query.wOrderId) {
  selectedPlatform.value = 'ALL'
}
// 平台列表数据
const platformList = reactive([])
// 表格组件引用
const tableRef = ref()
// 表格加载状态
const tableLoading = ref(false)
// 折叠状态
const isCollapsed = ref(false)
// 排序弹窗显示状态
const showSortDialog = ref(false)

// 获取平台名称的首字母（支持中文拼音首字母）
const getFirstLetter = (name) => {
  if (!name) return '#'

  // 如果是ALL，直接返回A
  if (name.toUpperCase() === 'ALL') return 'A'

  const firstChar = name.charAt(0)

  // 如果是英文字母
  if (/[A-Za-z]/.test(firstChar)) {
    return firstChar.toUpperCase()
  }

  // 如果是中文字符，转换为拼音首字母
  if (/[\u4e00-\u9fa5]/.test(firstChar)) {
    return getChineseFirstLetter(firstChar)
  }

  // 其他字符返回#
  return '#'
}

// 获取中文字符的拼音首字母
const getChineseFirstLetter = (char) => {
  const unicode = char.charCodeAt(0)

  // 常见汉字拼音首字母映射（简化版，实际项目中可以使用完整的拼音库）
  if (unicode >= 19968 && unicode <= 40869) {
    // 常用汉字范围，这里使用简化的拼音首字母映射
    // 实际项目中建议使用 pinyin 库：npm install pinyin
    const pinyinMap = {
      '阿': 'A', '八': 'B', '擦': 'C', '搭': 'D', '鹅': 'E',
      '发': 'F', '嘎': 'G', '哈': 'H', '击': 'J', '喀': 'K',
      '垃': 'L', '妈': 'M', '拿': 'N', '哦': 'O', '啪': 'P',
      '七': 'Q', '然': 'R', '撒': 'S', '他': 'T', '挖': 'W',
      '西': 'X', '压': 'Y', '杂': 'Z'
    }

    // 简化处理：只处理部分常见汉字，实际项目建议使用完整拼音库
    for (let key in pinyinMap) {
      if (char === key) {
        return pinyinMap[key]
      }
    }

    // 默认返回第一个字符（实际项目中应该使用拼音库）
    return char
  }

  return '#'
}

// 按首字母排序平台列表
const sortPlatformList = (list) => {
  return list.sort((a, b) => {
    const letterA = getFirstLetter(a.platformName)
    const letterB = getFirstLetter(b.platformName)

    // 确保ALL始终排在第一位
    if (a.platformCode === 'ALL') return -1
    if (b.platformCode === 'ALL') return 1

    // 按首字母排序
    if (letterA < letterB) return -1
    if (letterA > letterB) return 1

    // 首字母相同则按平台名称排序
    return a.platformName.localeCompare(b.platformName)
  })
}

// 切换折叠状态
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// 获取平台列表
const getPlatformList = async () => {
  try {
    const res = await orderListApi.getUserPlatformSortList()
    platformList.length = 0 // 清空数组

    // 添加ALL平台
    const allPlatform = { platformCode: 'ALL', platformName: 'ALL', icon: "/platform-logo/allPlatform.ico", sort: 0 }
    platformList.push(allPlatform)
    platformList.push(...res.data || [])

    // 对返回的数据进行排序
    // const sortedList = sortPlatformList([allPlatform, ...(res.data || [])])

    // platformList.push(...sortedList)

    // 只在首次加载时设置默认平台
    if (res.data.length > 0 && !selectedPlatform.value) {
      selectedPlatform.value = platformList.find(item => item.platformCode === 'ALL').platformCode
    }
  } catch (error) {
    console.error('获取平台列表失败:', error)
    ElMessage.error('获取平台列表失败')
  }
}

// 监听搜索关键词变化
watch(searchText, (newVal) => {
  if (!newVal) {
    getPlatformList() // 搜索框清空时重新获取全部数据
    return
  }
  // 本地搜索过滤
  const filteredList = platformList.filter(item =>
      item.platformName.toLowerCase().includes(newVal.toLowerCase())
  )
  platformList.length = 0
  platformList.push(...filteredList)
})

// 处理表格加载状态
const handleTableLoading = (loading) => {
  tableLoading.value = loading
}

// 平台选择处理
const handlePlatformSelect = (platform) => {
  if (tableLoading.value) return // 如果表格正在加载，不允许切换平台
  selectedPlatform.value = platform.platformCode
  routeOrderId.value = ''
}

// 处理排序确认
const handleSortConfirm = (sortedList) => {
  // 更新平台列表顺序
  platformList.length = 0
  platformList.push(...sortedList)
  ElMessage.success('平台排序已更新')
}

// 页面加载时获取平台列表。从库存页跳入时，等左侧列表请求结束后再拉头部下拉，避免相同接口互相取消
onMounted(async () => {
  await getPlatformList()
  if (route.query.pendingOrderItemId) {
    tableRef.value?.reloadHeaderOptions()
  }
  nextTick(()=>{
    pageContainer.value?.addEventListener('scroll', checkScrollPosition)
    // 初始检查一次
    checkScrollPosition()
  })
})

onUnmounted(() => {
  pageContainer.value?.removeEventListener('scroll', checkScrollPosition)
})
</script>

<style scoped>
/* 原有的样式保持不变 */
.page-container {
  height: 100vh;
  overflow-y: auto;
  position: relative;
}

.content {
  padding: 20px;
}

.content-item {
  padding: 20px;
  margin: 10px 0;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.scroll-buttons {
  position: fixed;
  right: 40px;
  bottom: 40px;
  display: flex;
  flex-direction: column;
  gap: 15px;
  z-index: 2000;
}

.scroll-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.scroll-button:hover {
  transform: scale(1.1);
}

.scroll-button.top {
  background-color: var(--el-color-primary);
}

.scroll-button.bottom {
  background-color: var(--el-color-success);
}
.main-sty {
  display: flex;
  height: 100%;
  /* 关键：撑满父级 */
  background-color: var(--el-fill-color-lighter);
  padding: 0 0 20px 0;
  gap: 5px;
  margin: 0px;
}

.platform-list {
  width: 190px;
  background: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);
  display: flex;
  flex-direction: column;
  min-height: 100%;
  position: relative;
  transition: width 0.3s ease;
}

.platform-list.collapsed {
  width: 60px;
}

.collapse-btn {
  position: absolute;
  top: 10px;
  right: -12px;
  width: 24px;
  height: 24px;
  background: var(--el-color-primary);
  border-radius: 50%;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s ease;
  border: 2px solid var(--el-bg-color);
}

.collapse-btn:hover {
  background: var(--el-color-primary-dark-2);
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.6);
  transform: scale(1.1);
}

.collapse-btn .el-icon {
  font-size: 14px;
  color: #fff;
  font-weight: bold;
  transition: transform 0.3s ease;
}

.collapse-btn .el-icon.rotated {
  transform: rotate(180deg);
}

.search-box {
  padding: 16px 16px 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-btn {
  flex-shrink: 0;
}

.search-box :deep(.el-input__wrapper) {
  background-color: var(--el-fill-color-lighter);
  box-shadow: 0 0 0 1px var(--el-border-color);
}

.search-box :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px var(--el-color-primary);
}

.platforms {
  flex: 1;
  overflow-y: auto;
  padding: 0 8px 8px;
}

.platforms::-webkit-scrollbar {
  width: 4px;
}

.platforms::-webkit-scrollbar-thumb {
  background: var(--el-border-color);
  border-radius: 2px;
}

.platforms::-webkit-scrollbar-track {
  background: transparent;
}

.platform-item {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  cursor: pointer;
  border-radius: 4px;
  margin-bottom: 1px;
  transition: all 0.2s ease;
  height: 40px;
}

.collapsed .platform-item {
  padding: 10px 8px;
  justify-content: center;
}

.platform-item:hover {
  background-color: var(--el-fill-color-light);
}

.platform-item.active {
  background-color: var(--el-color-primary-light-9);
  color: var(--el-color-primary);
  border: 1px solid var(--el-color-primary-light-7);
}

/* 折叠状态下的选中平台增强视觉效果 */
.collapsed .platform-item.active {
  background-color: var(--el-color-primary-light-8);
  border: 2px solid var(--el-color-primary);
  box-shadow: 0 0 8px var(--el-color-primary-light-7);
  transform: scale(1.05);
}

/* 折叠状态下选中平台的图标高亮效果 */
.collapsed .platform-item.active .platform-icon {
  filter: brightness(1.2) drop-shadow(0 0 3px var(--el-color-primary));
}

.platform-item.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.platform-icon {
  width: 32px;
  height: 29px;
  margin-right: 10px;
  object-fit: contain;
  flex-shrink: 0;
  border-radius: 8px;
}

.collapsed .platform-icon {
  margin-right: 0;
}

.platform-name {
  font-size: 14px;
  color: var(--el-text-color-regular);
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.platform-item.active .platform-name {
  color: var(--el-color-primary);
  font-weight: 500;
}

.content {
  flex: 1;
  background: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);
  padding: 16px;
  height: 100%;
  /* 关键：撑满父级 */
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.content :deep(.el-table) {
  flex: 1;
  margin-bottom: 16px;
  /* 添加底部间距 */
}

.content :deep(.el-table__inner-wrapper) {
  height: 100%;
}

/* 分页器样式 */
.content :deep(.el-pagination) {
  padding: 16px 0 0;
  justify-content: flex-end;
  border-top: 1px solid var(--el-border-color-lighter);
  margin-top: auto;
  /* 将分页推到底部 */
}

/* 表格内容区域样式 */
.content :deep(.el-table__body-wrapper) {
  overflow-y: auto;
  height: calc(100% - 40px);
  /* 减去表头高度 */
}
</style>