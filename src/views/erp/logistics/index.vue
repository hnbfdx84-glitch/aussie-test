<template>

    <div class="flex el-white-bg">
      <div class="gird-line-left" :style="{ width: leftWidth + 'px' }">
        <parent-list @selectedItem="handleClick"  :ftype="warehouseType" />
      </div>
      <div class="drag-bar" @mousedown="startDrag"></div>
      <div class="gird-line-right">
        <el-scrollbar class="local">
          <children-list ref="childrenListRef"  :ftype="warehouseType" />
        </el-scrollbar>
      </div>
    </div>
</template>
<script>
export default{ name:"物流列表" };
</script>
<script setup>
import ChildrenList from './components/childrenlist.vue';
import ParentList from './components/parentlist.vue';

import ThirdPartyOversea from "./components/thirdparty_oversea.vue";
import { useRoute,useRouter } from 'vue-router'
import { reactive, toRefs,ref,onMounted,onBeforeUnmount } from 'vue';
const childrenListRef=ref(ChildrenList);
let router = useRouter();
let activeName=ref("local");
const warehouseType="self";

const leftWidth = ref(650);
const isDragging = ref(false);

const startDrag = () => {
  isDragging.value = true;
  window.addEventListener('mousemove', onDragging);
  window.addEventListener('mouseup', stopDrag);
};

const onDragging = (e) => {
  if (!isDragging.value) return;
  const min = 300;
  const max = 900;
  const newWidth = Math.min(max, Math.max(min, e.clientX));
  leftWidth.value = newWidth;
};

const stopDrag = () => {
  if (!isDragging.value) return;
  isDragging.value = false;
  window.removeEventListener('mousemove', onDragging);
  window.removeEventListener('mouseup', stopDrag);
};

onBeforeUnmount(() => {
  window.removeEventListener('mousemove', onDragging);
  window.removeEventListener('mouseup', stopDrag);
});

const handleClick = (id) => {
  childrenListRef.value.show(id);
};

</script>
<style>
.oversea .el-tabs__nav{
  padding-left:20px;
  padding-top:10px;
}
.oversea-tabs > .el-tabs__header{
  padding-bottom:0px;
  margin-bottom:0px;
}
</style>
<style scoped="scoped">
.flex{
  display: flex;
}
.flex .gird-line-left{
  width: 650px;
}
.flex .gird-line-right{
  flex:1;
}
.drag-bar{
  width: 4px;
  cursor: col-resize;
  background-color: var(--el-border-color-light);
  margin: 0 2px;
}
.drag-bar:hover{
  background-color: var(--el-color-primary-light-5);
}
.local{
  height: calc(100vh - 66px);
}

.localoversea{
  height: calc(100vh - 120px);
}
</style>