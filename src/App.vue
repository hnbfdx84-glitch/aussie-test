<template>
  <el-config-provider :locale="locale">
    <router-view/>
  </el-config-provider>
</template>

<script setup>
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
const locale = zhCn
</script>

<style>
/* 全局自适应布局样式 */
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: var(--el-font-family);
}

/* 基础布局容器 */
.page-container {
  width: 100%;
  height: 100%;
  min-width: 800px;
  padding: 16px;
  box-sizing: border-box;
}

/* 弹性布局容器 */
.flex-container {
  display: flex;
  width: 100%;
  gap: 16px;
  flex-wrap: wrap;
}

/* 弹性列 */
.flex-col {
  flex: 1;
  min-width: 300px; /* 设置最小宽度，防止过度挤压 */
}

/* 卡片容器 */
.card-container {
  margin-bottom: 16px;
  background: var(--el-bg-color);
  border-radius: var(--el-border-radius-base);
  border: 1px solid var(--el-border-color-light);
  overflow: hidden;
}

/* 表单布局 */
.form-container {
  max-width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  align-items: start;
}

/* 表单项自适应 */
.el-form-item {
  margin-bottom: 18px;
}

/* 搜索表单自适应 */
.search-form {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
}

.search-form .el-form-item {
  margin-bottom: 0;
  flex: 0 0 auto;
}

/* 表格自适应 */
.table-container {
  width: 100%;
  overflow-x: auto;
}

/* 弹窗内容自适应 */
.el-dialog__body {
  max-height: calc(90vh - 150px);
  overflow-y: auto;
}

/* 图表容器自适应 */
.chart-container {
  width: 100%;
  height: 100%;
  min-height: 300px;
}

/* 响应式布局调整 */
@media screen and (max-width: 1440px) {
  .page-container {
    padding: 12px;
  }
  
  .flex-container {
    gap: 12px;
  }
  
  .form-container {
    gap: 16px;
  }
  
  .el-form-item {
    margin-bottom: 16px;
  }
}

/* 移动端适配 */
@media screen and (max-width: 768px) {
  .page-container {
    min-width: auto;
    padding: 8px;
  }
  
  .flex-col {
    min-width: 100%;
  }
  
  .form-container {
    grid-template-columns: 1fr;
  }
  
  .search-form {
    gap: 8px;
  }
}

/* 滚动条美化 */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-thumb {
  background: var(--el-scrollbar-bg-color);
  border-radius: 3px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

/* 工具类 */
.full-width {
  width: 100% !important;
}

.full-height {
  height: 100% !important;
}

.overflow-hidden {
  overflow: hidden !important;
}

.text-ellipsis {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 暗色主题适配 */
.dark {
  color-scheme: dark;
}

.dark .card-container {
  border-color: var(--el-border-color-extra-light);
  background-color: var(--el-bg-color-overlay);
}
</style>