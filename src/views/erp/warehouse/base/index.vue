<template>

	  <div >
	  	<div class="flex el-white-bg">
<!--	  		<div class="gird-line-left">-->
<!--	  			 <parent-list @selectedItem="handleClick"  :ftype="warehouseType" />-->
<!--	  		</div>-->
	  		<div class="gird-line-right">
	  		 <el-scrollbar class="local">
	  		  <children-list ref="childrenListRef"  :ftype="warehouseType" />
	  		  </el-scrollbar>
	  		</div>
	  	</div>
	  </div>
</template>
<script>
    export default{ name:"仓库列表" };
</script>
<script setup>
import ChildrenList from './components/index.vue';
import ParentList from './components/parentlist.vue';
import ThirdPartyOversea from "./components/thirdparty_oversea.vue";
import { useRoute,useRouter } from 'vue-router'
import { reactive, toRefs,ref,onMounted } from 'vue';
const childrenListRef=ref(ChildrenList);
let router = useRouter();
let activeName=ref("local");
const warehouseType="self";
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
.gird-line-right {
  padding: 0 0;
  border-left: 1px solid var(--el-border-color-light);
}
.flex{
	display: flex;
}
	.flex .gird-line-left{
		width: 510px;
	}
	.flex .gird-line-right{
		flex:1;
	}
	.local{
		height: calc(100vh - 66px);
	}
	
	.localoversea{
		height: calc(100vh - 120px);
	}
</style>
