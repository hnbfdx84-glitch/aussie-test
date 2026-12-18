<template>
  <el-container class="app-container" :class="{ 'excel-popup': isPopup }">
    <el-container>
      <!-- 顶部菜单栏 -->
      <el-header height="48px" class="main-header">
        <AsideMenu ref="leftMenu"/>
      </el-header>

      <!-- 面包屑导航 -->
      <el-header height="48px" class="breadcrumb-header">
        <div class="top-nav">
          <div class="left-section">
            <HeaderTab ref="headerTab" @clear="clearCache"/>
          </div>
          <div class="right-section">
            <HeaderAvatar @changeSKin="changeSKin"/>
          </div>
        </div>
      </el-header>

      <!-- 主内容区 -->
      <el-main>
        <router-view v-slot="{ Component }">
          <keep-alive ref="keepAlive" :exclude="excludes">
            <component :is="wrap($route.query.title, Component)"
                       v-if="$route.meta.keepAlive"
                       :key="$route.query.title"/>
          </keep-alive>
          <component :is="wrap($route.query.title, Component)"
                     v-if="!$route.meta.keepAlive"
                     :key="$route.query.title"/>
        </router-view>
        <el-backtop :right="50" :bottom="50"/>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>

/* import HeaderNavbtn from "./components/Header/HeaderNavbtn"; */
import {ref, reactive, computed, onMounted, inject, getCurrentInstance, h, nextTick} from 'vue'
import HeaderTab from "./components/Header/HeaderTab.vue";
import HeaderAvatar from "./components/Header/HeaderAvatar.vue";
import AsideMenu from "./components/Aside/AsideMenu.vue";
import {useRoute, useRouter} from 'vue-router';

const emitter = inject("emitter"); // Inject `emitter`
const route = useRoute();
const isPopup = computed(() => route.query.popup === '1');
const headerTab = ref(HeaderTab);
const keepAlive = ref();
const leftMenu = ref();
const excludes = ref([]);
let router = useRouter();

function clearCache(activeName) {
  excludeCache(activeName);
  router.replace({
    'path': "/blank",
    'query': {"refresh": new Date(), "title": "blank"},
  });
  setTimeout(function () {
    headerTab.value.showTab(activeName);
  }, 500)
}

router.afterEach((to, from) => {
  excludes.value = [];
})

function excludeCache(activeName) {
  if (!activeName) {
    return;
  }
  if (!excludes.value.includes(activeName)) {
    excludes.value.push(activeName);
  }
  wrapperMap.delete(activeName);
}

function destroyCache(activeName) {
  excludeCache(activeName);
  nextTick(() => {
    excludes.value = excludes.value.filter((name) => name !== activeName);
  });
}

function changeSKin() {
  leftMenu.value.goHome()
}

emitter.on("removeCache", (value) => { // 监听事件
  destroyCache(value);
});
// 自定义name的壳的集合
const wrapperMap = new Map()

function wrap(title, component) {
  let wrapper
  // 重点就是这里，这个组件的名字是完全可控的，
  // 只要自己写好逻辑，每次能找到对应的外壳组件就行，完全可以写成任何自己想要的名字
  // 这就能配合 keep-alive 的 include 属性可控地操作缓存
  if (component) {
    const wrapperName = title;
    if (wrapperMap.has(wrapperName)) {
      wrapper = wrapperMap.get(wrapperName)
    } else {
      wrapper = {
        name: wrapperName,
        render() {
          return h("div", {className: "vaf-page-wrapper"}, component)
        },
      }
      wrapperMap.set(wrapperName, wrapper)
    }
    return h(wrapper)
  }
}
</script>
<style>
/* 应用容器 */
.app-container {
  height: 100vh;
  background-color: var(--el-bg-color-page);
}

/* 头部样式 */
.main-header {
  padding: 0 !important;
  height: 48px !important;
  border-bottom: 1px solid var(--el-border-color-light);
  background-color: var(--el-bg-color);
}

/* 面包屑导航 */
.breadcrumb-header {
  padding: 0 !important;
  height: 48px !important;
  background-color: var(--el-bg-color);
}

/* 导航栏 */
.top-nav {
  position: fixed;
  top: 48px;
  right: 0;
  left: 0;
  z-index: 998;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background-color: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-light);
  /* 右侧下载/提醒角标可向上露出 */
  overflow: visible;
}

/* 左侧标签页区域 */
.left-section {
  flex: 1;
  min-width: 0; /* 防止flex子项溢出 */
  display: flex;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  margin-right: 16px;
}

/* 隐藏滚动条但保持可滚动 */
.left-section::-webkit-scrollbar {
  display: none;
}

/* 标签页样式优化 */
:deep(.el-tabs) {
  flex: 1;
  height: 48px;
}

:deep(.el-tabs__header) {
  margin: 0;
  height: 48px;
  border: none;
}

:deep(.el-tabs__nav-wrap) {
  height: 48px;
  padding: 0 8px;
}

:deep(.el-tabs__nav) {
  border: none !important;
  height: 48px;
}

:deep(.el-tabs__item) {
  height: 48px;
  line-height: 48px;
  padding: 0 16px !important;
  border: none !important;
  background: transparent;
  transition: all 0.3s;
}

:deep(.el-tabs__item:not(.is-active):hover) {
  color: var(--el-color-primary);
}

:deep(.el-tabs__item.is-active) {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-radius: 4px;
}

/* 右侧操作区域 */
.right-section {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px;
  /* 允许提醒/下载角标向上溢出，避免被顶栏裁切 */
  overflow: visible;
}

/* 响应式调整 */
@media screen and (max-width: 1440px) {
  .top-nav {
    height: 44px;
  }

  :deep(.el-tabs),
  :deep(.el-tabs__header),
  :deep(.el-tabs__nav-wrap),
  :deep(.el-tabs__nav),
  :deep(.el-tabs__item) {
    height: 44px;
  }

  :deep(.el-tabs__item) {
    line-height: 44px;
    padding: 0 12px !important;
  }
}

/* 标签页滚动按钮样式 */
:deep(.el-tabs__nav-prev),
:deep(.el-tabs__nav-next) {
  line-height: 48px;
  font-size: 16px;
  color: var(--el-text-color-secondary);
}

:deep(.el-tabs__nav-prev:hover),
:deep(.el-tabs__nav-next:hover) {
  color: var(--el-color-primary);
}

/* 标签页关闭按钮样式 */
:deep(.el-tabs__item .el-icon-close) {
  font-size: 12px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  margin-left: 4px;
}

:deep(.el-tabs__item .el-icon-close:hover) {
  background-color: var(--el-color-danger-light-5);
  color: var(--el-color-danger);
}

/* 暗色主题适配 */
.dark :deep(.el-tabs__item.is-active) {
  background: var(--el-color-primary-light-9);
}

/* 主内容区 */
.app-container.excel-popup .main-header,
.app-container.excel-popup .breadcrumb-header {
  display: none !important;
}
.app-container.excel-popup .el-main {
  height: 100vh !important;
  padding: 0 !important;
  overflow: hidden;
}

.el-main {
  padding: 5px 7px !important;
  background-color: var(--el-bg-color-page);
  height: calc(100vh - 96px) !important;
  overflow-x: auto; /* 允许横向滚动 */
  overflow-y: auto;
  min-width: auto !important; /* 移除最小宽度限制 */
}

/* 阴影效果 */
.top-nav::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -8px;
  height: 8px;
  background: linear-gradient(180deg,
  rgba(0, 0, 0, 0.05) 0%,
  rgba(0, 0, 0, 0) 100%);
  pointer-events: none;
}

/* 返回顶部按钮 */
.el-backtop {
  --el-backtop-bg-color: var(--el-color-primary);
  --el-backtop-hover-bg-color: var(--el-color-primary-light-3);
  --el-backtop-color: #fff;
}

/* 暗色主题适配 */
.dark .main-header,
.dark .breadcrumb-header,
.dark .top-nav {
  background-color: var(--el-bg-color);
  border-color: var(--el-border-color-extra-light);
}

.dark .top-nav::after {
  background: linear-gradient(180deg,
  rgba(0, 0, 0, 0.2) 0%,
  rgba(0, 0, 0, 0) 100%);
}

/* 工具类 */
.el-aside {
  display: none !important;
}

#menubar {
  position: static;
}

#menubar .el-overlay {
  left: 64px !important;
}

#menubar .el-drawer {
  min-width: 176px;
}

.horizontal-menu {
  flex: 1;
  margin-right: 16px;
}

/* 页面包装器 */
.vaf-page-wrapper {
  height: 100%;
  min-width: 800px; /* 设置最小内容宽度 */
  padding-bottom: 16px;
}

/* 表格容器自适应 */
.el-table {
  width: 100% !important;
  height: 100%;
}

/* 表格列自适应 */
.el-table__body {
  width: 100% !important;
}

.el-table__header {
  width: 100% !important;
}

/* 表格单元格样式优化 */
.el-table .cell {
  white-space: nowrap; /* 防止文字换行 */
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 表格响应式布局 */
@media screen and (max-width: 1440px) {
  .el-main {
    padding: 12px 20px !important;
  }

  .vaf-page-wrapper {
    min-width: 700px;
  }
}

/* 表格滚动条样式优化 */
.el-main::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.el-main::-webkit-scrollbar-thumb {
  background: var(--el-scrollbar-bg-color);
  border-radius: 3px;
}

.el-main::-webkit-scrollbar-track {
  background: transparent;
}

/* 表格hover效果优化 */
.el-table__body tr:hover > td {
  background-color: var(--el-table-row-hover-bg-color) !important;
}

/* 表格边框和分割线 */
.el-table--border::after,
.el-table--border::before,
.el-table__inner-wrapper::after {
  background-color: var(--el-table-border-color);
}

/* 表格头部样式 */
.el-table__header th {
  background-color: var(--el-table-header-bg-color);
  color: var(--el-table-header-text-color);
  font-weight: 600;
  height: 40px;
  padding: 8px 0;
}

/* 表格行高度 */
.el-table__body td {
  height: 44px;
  padding: 8px 0;
}

/* 暗色主题适配 */
.dark .el-table {
  --el-table-header-bg-color: var(--el-bg-color-overlay);
  --el-table-header-text-color: var(--el-text-color-primary);
  --el-table-row-hover-bg-color: var(--el-color-primary-light-9);
  --el-table-border-color: var(--el-border-color-extra-light);
}
</style>
