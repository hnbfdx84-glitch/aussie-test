<template>
	    <div class="main-sty">
		<el-tabs v-model="activeName" @tab-click="handleClick">
			<el-tab-pane label="自动分仓规则" name="first">
				<splitWarehouseList v-if="activeName === 'first'"></splitWarehouseList>
			</el-tab-pane>
			<!-- <el-tab-pane label="自动拆单规则" name="second"><splitOrderList></splitOrderList></el-tab-pane> -->
			<el-tab-pane label="订单审核规则" name="three">
				<auditOrderList v-if="activeName === 'three'"></auditOrderList>
			</el-tab-pane>
			<el-tab-pane label="门牌号拆分规则" name="four">
				<houseNumberList v-if="activeName === 'four'"></houseNumberList>
			</el-tab-pane>
			<el-tab-pane label="地址黑名单规则" name="fire">
				<addressBlackList v-if="activeName === 'fire'"></addressBlackList>
			</el-tab-pane>
			<el-tab-pane label="订单自定义标记规则" name="six">
				<orderTagList v-if="activeName === 'six'"></orderTagList>
			</el-tab-pane>
		  </el-tabs>
 </div>
</template>
 
<script>
   import splitWarehouseList from './components/splitWarehouseList.vue';
//    import splitOrderList from './components/splitOrderList.vue';
   import auditOrderList from './components/auditOrderList.vue';
   import houseNumberList from './components/houseNumberList.vue';
   import addressBlackList from './components/addressBlackList.vue';
   import orderTagList from './components/orderTagList.vue';
   import { ref } from 'vue'
	export default{
	    name: '订单规则管理',
	    components:{
			splitWarehouseList,
			// splitOrderList
			auditOrderList,
			houseNumberList,
			addressBlackList,
			orderTagList
		},
	    setup(){
			let activeName=ref("first");

			function handleClick(tab) {
				// 标签页切换时的处理逻辑（如果需要的话）
				console.log('切换到标签页:', tab.props.name);
			}

	        return{
				activeName,
				handleClick
			}
	    }
	}
</script>

<style scoped>
.main-sty{
	width: 100%;
	height: 100%;
	margin: 3px;
	padding: 3px 10px 10px 20px;
}
</style>