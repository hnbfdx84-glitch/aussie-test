<template>
 <div  class="block">
<!--	 <el-button  size="large" @click="showPanel = true"  circle  type="primary" plain>-->
<!--		  <el-icon style="vertical-align: middle;font-size:18px;">-->
<!--              <laptop-computer />-->
<!--          </el-icon>-->
<!--	  </el-button>-->

    <!-- 固定面板 -->
    <transition name="slide-fade">
      <div v-if="showPanel" class="platform-panel">
        <div class="panel-header">
          <h4>平台选择</h4>
          <el-button type="text" @click="showPanel = false">
            <el-icon><close /></el-icon>
          </el-button>
        </div>
        <div class="panel-body">
          <el-scrollbar>
            <div class="panel-content">
              <el-row :gutter="20">
                <el-col :span="8" v-for="p in plant" :key="p.plantid">
                  <div class="platform">
                    <div class="addAuthorization" v-show='p.imgsty!==""'>
                      <el-icon style="font-size:18px"><plus /></el-icon>
                      <span>添加授权</span>
                    </div>
                    <el-image :class='p.imgsty' :src="$require(p.url)"></el-image>
                  </div>
                </el-col>
              </el-row>
            </div>
          </el-scrollbar>
        </div>
      </div>
    </transition>

    <!-- 遮罩层 -->
    <div v-if="showPanel" class="panel-overlay" @click="showPanel = false"></div>
	</div>
</template>

<script >
import { h, resolveComponent,ref } from 'vue'
import { ElDivider } from 'element-plus'
import {Plus, Close} from '@element-plus/icons-vue';
import {LaptopComputer} from '@icon-park/vue-next';
export default {
        name: "HeaderPlatform",
        components:{
			LaptopComputer,Plus, Close
		},
	setup() {
		const menuList = ref([
			{ name: '计算器', path: '/calculator', active: false },
			{ name: '产品', path: '/product', active: false },
			{ name: '销售', path: '/sales', active: false },
			// ... 其他菜单项
		])

		const handleClick = (item) => {
			menuList.value.forEach(menu => menu.active = false)
			item.active = true
			// 处理导航逻辑
		}

		//数据
	   let plant=[
			   {plantid:'amazon',url:'plantlogo/unauthorized-amz.png',imgsty:''},
			   {plantid:'amazon',url:'plantlogo/unauthorized-spee.png',imgsty:'img-gray' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-wish.png',imgsty:'img-gray' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-smt.png',imgsty:'' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-ebay.png',imgsty:'img-gray' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-cd.png',imgsty:'img-gray' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-dh.png' ,imgsty:'img-gray'},
			   {plantid:'amazon',url:'plantlogo/unauthorized-walmart.png',imgsty:'img-gray' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-kilimall.png' ,imgsty:'img-gray'},
			   {plantid:'amazon',url:'plantlogo/unauthorized-mgt.png' ,imgsty:'img-gray'},
			   {plantid:'amazon',url:'plantlogo/unauthorized-woc.png',imgsty:'img-gray' },
			   {plantid:'amazon',url:'plantlogo/unauthorized-jd.png' ,imgsty:'img-gray'},
		       
	   ]
       return {
	   size: 0,  
	   plant, 
	   spacer: h(ElDivider, { direction: 'vertical' }),
	   showPanel: ref(false),
	   menuList,
	   handleClick,
    }
  },
	}
</script>
<style lang="scss" scoped>
.header-platform {
  display: flex;
  align-items: center;
  height: 100%;
  
  .platform-item {
    height: 100%;
    padding: 0 20px;
    display: flex;
    align-items: center;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    text-decoration: none;  /* 确保链接没有下划线 */
    
    /* 确保整个区域都可点击 */
    > a {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
      color: inherit;
    }
    
    > span {
      height: 100%;
      display: flex;
      align-items: center;
      font-size: 14px;
      color: #333;
      z-index: 1; /* 确保文字在链接之上 */
    }
    
    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 2px;
      background-color: transparent;
      transition: background-color 0.3s;
    }
    
    &:hover {
      background: rgba(0, 0, 0, 0.02);
      
      &::after {
        background-color: #1890ff;
      }
    }
    
    &.active {
      > span {
        color: #1890ff;
      }
      
      &::after {
        background-color: #1890ff;
      }
    }
  }
}

/* 平台选择按钮样式 */
.block {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 平台卡片样式 */
.platform {
  height: 64px;
  display: flex !important;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--el-border-color-light);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
  margin-bottom: 20px;
  background: var(--el-bg-color-overlay);
  padding: 12px;
}

.platform:hover {
  border-color: var(--el-color-primary);
  transform: translateY(-2px);
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 授权提示样式 */
.addAuthorization {
  position: absolute;
  inset: 0;
  opacity: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: var(--el-color-primary);
  background: var(--el-bg-color);
  border-radius: 4px;
  transition: all 0.25s ease;
  font-size: 14px;
}

.platform:hover .addAuthorization {
  opacity: 1;
}

.platform:hover .img-gray {
  opacity: 0;
}

.platform .img-gray {
  opacity: 0.5;
  filter: grayscale(100%);
}

/* 抽屉样式 */
.platform-drawer {
  position: relative;
}

:deep(.platform-drawer .el-drawer__header) {
  margin-bottom: 0;
  padding: 16px 24px;
  border-bottom: 1px solid var(--el-border-color-light);
  background: var(--el-bg-color);
}

:deep(.platform-drawer .el-drawer__body) {
  padding: 16px;
  height: calc(100% - 60px);
  overflow: hidden;
}

/* 内容区域样式 */
.sys-content {
  padding: 0 8px;
}

/* 响应式调整 */
@media screen and (max-width: 1440px) {
  .platform {
    height: 64px;
  }
}

/* 暗色主题适配 */
.dark .platform {
  background: var(--el-bg-color-overlay);
  border-color: var(--el-border-color-extra-light);
}

.dark .addAuthorization {
  background: var(--el-bg-color-overlay);
}

.dark :deep(.platform-drawer .el-drawer__header) {
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-extra-light);
}

/* 修改抽屉动画为从右侧滑入 */
:deep(.el-drawer.rtl) {
  right: 0;
  left: auto;
  animation: drawer-fade-in-rtl .3s ease-in-out;
}

@keyframes drawer-fade-in-rtl {
  0% {
    transform: translateX(100%);
    opacity: 0;
  }
  100% {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 调整遮罩层样式 */
:deep(.el-overlay) {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2998;
  background-color: rgba(0, 0, 0, 0.5);
  overflow: auto;
}

/* 确保抽屉在右侧显示 */
:deep(.el-drawer__container) {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: auto;
}

/* 调整层级 */
.platform-modal {
  z-index: 2999 !important;
}

:deep(.el-drawer) {
  z-index: 3000 !important;
}

:deep(.el-overlay) {
  z-index: 2998 !important;
}

/* 平台面板样式 */
.platform-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: 480px;
  height: 100vh;
  background: var(--el-bg-color);
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.15);
  z-index: 3000;
  display: flex;
  flex-direction: column;
}

/* 面板头部 */
.panel-header {
  height: 56px;
  padding: 0 20px;
  border-bottom: 1px solid var(--el-border-color-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
}

.panel-header h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

/* 面板主体 */
.panel-body {
  flex: 1;
  overflow: hidden;
}

.panel-content {
  padding: 20px;
}

/* 遮罩层 */
.panel-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 2999;
  backdrop-filter: blur(2px);
}

/* 滑入滑出动画 */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.25s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateX(100%);
  opacity: 0;
}

/* 暗黑主题适配 */
.dark .platform-panel {
  background: var(--el-bg-color);
  border-left: 1px solid var(--el-border-color-extra-light);
}

.dark .panel-header {
  border-bottom-color: var(--el-border-color-extra-light);
}

/* 滚动条样式 */
:deep(.el-scrollbar__wrap) {
  overflow-x: hidden;
}

:deep(.el-scrollbar__bar) {
  z-index: 4;
}
</style>