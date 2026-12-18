<template>
  <div>
    <el-space style="margin-bottom:6px;">
      <span class="pag-title">待办事项</span>
    </el-space>
    <div class="pag-radius-bor" style="padding:12px">
       <el-row gutter="16">

         <el-col :span="8" class="pointer" v-for="(item,index) in state.orderState" :key="index" >
           <div class="item-text">{{item.orderStatus}}</div>
           <p class="pag-data-num cell-t-8">
             <icon-park
                 :type="process.icon"
                 class="ic-cen"
                 style="float:left;padding-right:10px"
                 theme="outline" size="16"
                 :fill="process.color" :strokeWidth="4"/>
             {{item.num||0}}
           </p>
         </el-col>
		   <el-col :span="8" class="pointer" @click="goPage(purchase)">
			    <div class="item-text"> 采购待审核</div>
				<p class="pag-data-num cell-t-8">
					<icon-park
						 :type="purchase.icon"
						class="ic-cen"
						style="float:left;padding-right:10px"
						theme="outline" size="16" 
						:fill="purchase.color" :strokeWidth="4"/>
					{{orderState.nopass}}</p>
		   </el-col>
		   <el-col :span="8" class="pointer" @click="goPage(purchase)">
			   <div class="item-text">采购待付款</div>
			   <p class="pag-data-num cell-t-8">
			   <icon-park
			   	 :type="purchase.icon"
			   	class="ic-cen"
			   	style="float:left;padding-right:10px"
			   	theme="outline" size="16" 
			   	:fill="purchase.color" :strokeWidth="4"/>
			   {{orderState.passnopay}}</p>
		   </el-col>
		   <el-col :span="8" class="pointer" @click="goPage(purchase)">
			   <div class="item-text">采购待入库</div>
			   <p class="pag-data-num cell-t-8">
			   <icon-park
			   	 :type="purchase.icon"
			   	class="ic-cen"
			   	style="float:left;padding-right:10px"
			   	theme="outline" size="16" 
			   	:fill="purchase.color" :strokeWidth="4"/>
			   {{orderState.passinware}}</p>
		   </el-col>

	   </el-row>
	   		   
    </div>
 </div>
</template>
<script setup>
import {IconPark} from '@icon-park/vue-next/es/all';
import { ref,reactive,onMounted,watch,nextTick, toRefs } from 'vue'
import {useRouter } from 'vue-router';
import purchaselistApi from '@/api/erp/purchase/form/listApi.js';
import shipmentplanApi from '@/api/erp/shipv2/shipmentplanApi.js';
import {getCountNum } from '@/api/erp/assembly/assemblyApi.js';

// 定义props接收父组件传递的查询参数
const props = defineProps({
  parameter: {
    type: Object,
    default: () => ({})
  }
})

const router = useRouter()
const state =reactive({
	 orderState:{},
	 purchase:{
		name:'采购单',
		icon:"transaction",
		url:'/erp/purchase/orders',
		color:'#ff7315',
		bg:'#fff9f4',
	 },
	 shipment:{
	 		name:'新发货单',
	 		icon:"transporter",
	 		url:'/erp/shipv2/shipment_add/list',
			color:'#3c8bfa',
			bg:'#f0f8ff',
	 },
	 process:{
	 		name:'加工单',
	 		icon:"workbench",
	 		url:'/erp/purchase/process',
	 		color:'#67c23a',
	 	    bg:'#f0f9eb',
	 },
	 	 
})
const {
	 orderState,purchase,shipment,process
}=toRefs(state)

function loadStatusNums(){
 	//加载各个状态下的num
 	// purchaselistApi.getPurchaseNumAllStatus({"ftype":"orders"}).then((res)=>{
 	// 			state.orderState.nopass=res.data.nopass;
 	// 			state.orderState.passinware=res.data.passinware;
 	// 			state.orderState.passnopay=res.data.passnopay+res.data.paypay;
 	// });
	
	// 构建请求参数，包含父组件传递的查询条件
	const requestParams = {
		platformCode: props.parameter.platformCode || '',
		shopName: props.parameter.shopName || '',
		beginDate: props.parameter.beginDate || '',
		endDate: props.parameter.endDate || ''
	}
	
	getCountNum(requestParams).then(res=>{
		console.log("body:" + JSON.stringify(requestParams));
		state.orderState = res.data
	});
	// shipmentplanApi.findNum().then(res=>{
	// 	state.orderState.shipneedapply=res.data.needapply;
	// 	state.orderState.shipneedprocess=res.data.needprocess;
	 
	// })
}

function goPage(item){
 	router.push({
 		path:item.url,
 		query:{
 		title:item.name,
 		path:item.url,
 		}
 	})
}

// 监听parameter变化，重新加载数据
watch(() => props.parameter, () => {
  loadStatusNums()
}, { deep: true })

onMounted(()=>{
	 loadStatusNums();
})
</script>
<style scoped>
 .item-fun{
	text-align: center;
	display: flex;
	flex-direction: column;
	align-items: center;
	margin-bottom: 16px;
	cursor: pointer;
 }
 .item-text{
	 font-size:12px;
	 color:var(--el-color-info-dark-2);
	 margin-top: 10px;
 }
 .item-icon{
	 border-radius: 6px;
	 display: flex;
	 align-items: center;
	 justify-content: center;
	 width: 36px;
	 height:36px;
	 margin-bottom: 8px;
 }
 .pag-radius-bor{
	 padding-bottom: 0;
	 padding-right:0;
	 padding-left:0;
 }
</style>