<template>
  <div class="icon-select-wrapper">
    <el-icon v-if="selectedIcon" class="icon-selected"><component :is="selectedIcon" /></el-icon>
    <el-select v-model="selectedIcon" popper-class="icon-select" :teleported="false" filterable placeholder="请选择图标" clearable>
      <el-option v-for="(icon,index) in icons" :key="index" :label="icon" :value="icon">
        <el-tooltip :content="icon">
          <component :is="icon" style="width:auto; height: 80%;"/>
        </el-tooltip>
      </el-option>
    </el-select>
  </div>
</template>

<script setup>
import {getCurrentInstance} from 'vue'

const selectedIcon = defineModel();
const { $icons } = getCurrentInstance().appContext.config.globalProperties;
const icons = $icons;
</script>

<style lang="scss" scoped>
.icon-select-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}
.icon-selected {
  font-size: 22px;
  color: var(--el-color-default);
  display: flex;
  align-items: center;
  justify-content: center;
}
:deep(.icon-select) {
  max-width: 500px;
  ul.el-select-dropdown__list{
    display: flex !important;
    flex-wrap: wrap;
    overflow: hidden;
    li.el-select-dropdown__item{
      width: 20%;
      padding: 5px 0;
      text-align: center;
    }
  }
}
</style>