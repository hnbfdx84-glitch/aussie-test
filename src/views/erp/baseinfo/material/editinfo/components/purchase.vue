<template>
	<h3 id="purchase" class="tab-scroll">采购信息</h3>
	<!-- <el-form-item label="采购员">
		<el-select class="in-wi-24" v-model="dataForms.buyer" placeholder="采购员">
				<el-option v-for="(item,index) in buyerList" :label="item.name" :value="item.id" />
		</el-select>
	</el-form-item> -->
<!--	<el-row>-->
<!--		<el-col :span="8">-->
<!--			<el-form-item label="采购成本">-->
<!--				<el-input v-model="dataBaseForms.price" type="text" @input="dataBaseForms.price=CheckInputFloat(dataBaseForms.price)" placeholder="请输入采购成本"></el-input>-->
<!--			</el-form-item>-->
<!--		</el-col>-->
<!--		<el-col :span="8">-->
<!--			<el-form-item label="其它成本">-->
<!--				<el-input v-model="dataBaseForms.otherCost"  @input="dataBaseForms.otherCost=CheckInputFloat(dataBaseForms.otherCost)"  type="text"  ></el-input>-->
<!--			</el-form-item>-->
<!--		</el-col>-->
<!--		<el-col :span="8">-->
<!--			<el-form-item label="退税率" v-if="type=='product'"  width="100">-->
<!--				<el-input v-model="dataBaseForms.vatrate" @input="dataBaseForms.vatrate=CheckInputFloat(dataBaseForms.vatrate)"  placeholder="为空不含税">-->
<!--					  <template #append>%</template>-->
<!--				</el-input>-->
<!--			</el-form-item>-->
<!--		</el-col>-->
<!--	</el-row>-->
	 
<!--	<el-form-item  class="grid-row">-->
<!--		<el-table border :data="dataForms"  >-->
<!--&lt;!&ndash;			<el-table-column width="50" type="index">&ndash;&gt;-->
<!--&lt;!&ndash;						 <template #header >&ndash;&gt;-->
<!--&lt;!&ndash;							   <el-link :underline="false" type="primary" @click="addSupplier">&ndash;&gt;-->
<!--&lt;!&ndash;							   <plus  class="ic-cen" theme="outline" size="24" :strokeWidth="3"/>&ndash;&gt;-->
<!--&lt;!&ndash;							   </el-link>&ndash;&gt;-->
<!--&lt;!&ndash;						 </template>&ndash;&gt;-->
<!--&lt;!&ndash;			</el-table-column>&ndash;&gt;-->
<!--			<el-table-column  >-->
<!--				<template #default="scope">-->
<!--					<div class="inlinePurchaseForm">-->
<!--					<el-form label-width="70px">-->
<!--						<el-form-item >-->
<!--              供应商：-->
<!--              <el-select class="in-wi-16"  @change="changeSupplier" v-model="scope.row.supplierid" placeholder="供应商">-->
<!--                <el-option v-for="(item,index) in state.customerList" :label="item.name" :value="item.id" />-->
<!--              </el-select>-->

<!--                <span style="margin-left: 10px">  产品线：-->
<!--                <el-select class="in-wi-16" v-model="dataBaseForms.lineId" placeholder="产品线">-->
<!--                  <el-option v-for="(item,index) in lineList" :label="item.lineName +'(' + item.lineCode + ')'" :value="item.id" />-->
<!--                </el-select></span>-->
<!--						</el-form-item>-->

<!--					</el-form>-->
<!--					</div>-->
<!--				</template>-->
<!--			</el-table-column>-->
<!--			 -->
<!--			<el-table-column label="阶梯价"  >-->
<!--				<template #default="scope">-->
<!--					<div>-->
<!--					<el-table border :data="scope.row.stepList" >-->
<!--						<el-table-column label="采购量">-->
<!--							<template #default="scope">-->
<!--								<el-space>-->
<!--									<el-input v-model="scope.row.amount" @input="scope.row.amount=CheckInputInt(scope.row.amount)" placeholder="起订量" ></el-input>-->
<!--								</el-space>-->
<!--							</template>	-->
<!--						</el-table-column>-->
<!--						<el-table-column label="采购单价">-->
<!--							<template #default="scopesub">-->
<!--								<el-input v-if="0==scopesub.$index"  -->
<!--								v-model="scopesub.row.price" -->
<!--								@input="scopesub.row.price=CheckInputFloat(scopesub.row.price)"-->
<!--								@change="checkPriceInputFloat(dataBaseForms,scopesub.row.price)"></el-input>-->
<!--								<el-input v-else v-model="scopesub.row.price" @input="scopesub.row.price=CheckInputFloat(scopesub.row.price)"></el-input>-->
<!--							</template>	-->
<!--						</el-table-column>-->
<!--					</el-table>-->
<!--					</div>-->
<!--				</template>-->
<!--			</el-table-column>-->

<!--		</el-table>-->
<!--	</el-form-item>-->
<!--	<SupplierDialog ref='supDiaRef' @getdata="getSupplierRows" />-->
	<!-- 采购价编辑弹窗 -->
<!--	<PriceDialog ref ="priDiaRef" @getprice="getprice"/>-->

  <el-form :inline="true" :rules="rules" label-width="100px" :model="dataBaseForms" class="demo-form-inline">
  <el-row>
    <el-col :span="8">
      <el-form-item  label="产品线" :rules="{ required: true,  message: '产品线不能为空'}">
        <el-select
            v-model="dataBaseForms.lineId"
            placeholder="选择产品线"
            style="width: 240px"
            filterable
            clearable
            v-if="dataBaseForms.id && cp !== '1' && dataBaseForms.auditStatus === 2"
            disabled
            @change="selectLine"
        >
          <el-option
              v-for="item in lineList"
              :key="item.lineId"
              :label="item.lineCode"
              :value="item.lineId"
          />
        </el-select>
        <el-select
            v-else
            v-model="dataBaseForms.lineId"
            placeholder="选择产品线"
            style="width: 240px"
            filterable
            clearable
            @change="selectLine"
        >
          <el-option
              v-for="item in lineList"
              :key="item.lineId"
              :label="item.lineCode"
              :value="item.lineId"
          />
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="8">
      <el-form-item  label="采购数量"  prop="purchaseQuantity">
        <el-input   v-model="dataBaseForms.purchaseQuantity" @input="dataBaseForms.purchaseQuantity=CheckInputIntLGZero(dataBaseForms.purchaseQuantity)" placeholder="请输入采购数量" clearable />
      </el-form-item>
    </el-col>
    <el-col :span="8">
      <el-form-item  label="采购单价"  prop="purchasePrice">
        <el-input  v-model="dataBaseForms.purchasePrice" @input="dataBaseForms.purchasePrice=CheckInputFloat(dataBaseForms.purchasePrice)" placeholder="请输入采购单价" clearable />
      </el-form-item>
    </el-col>
  </el-row>
  <el-row>
    <el-col :span="8">
      <el-form-item label="采购币种"  prop="purchaseCurrency">
        <el-select
            v-model="dataBaseForms.purchaseCurrency"
            placeholder="币种"
            style="width: 240px"
            clearable
        >
          <el-option
              v-for="item in state.currencyList"
              :key="item.value"
              :label="item.name + '(' + item.value + ')'"
              :value="item.value"
          />
        </el-select>
      </el-form-item>
    </el-col>
  </el-row>




  </el-form>

</template>

<script setup>
	import {ArrowDown,Edit} from '@element-plus/icons-vue'
	import {Plus,Minus} from '@icon-park/vue-next';
  import lineApi from "@/api/erp/line/line"
  import {listDictsByCode} from "@/api/sys/admin/dict"
  import customerApi from '@/api/erp/material/customerApi.js';
	import { ElMessage } from 'element-plus'
	import { ref,reactive,onMounted,watch,toRefs } from 'vue'
  import {CheckInputIntLGZero, isInt} from "@/utils/index"
	import SupplierDialog from "@/views/erp/baseinfo/supplier/supplier_dialog.vue"
	import PriceDialog from"./purchase_price_dialog.vue"
	import {useRouter } from 'vue-router';
	import {CheckInputFloat,CheckInputInt} from '@/utils/index.js';
	let router = useRouter();
	const supDiaRef =ref()
	const priDiaRef =ref()
	const type=router.currentRoute.value.query.type;
	const cp=router.currentRoute.value.query.cp;



	let props = defineProps({
	  dataForms:Object,
	  dataBaseForms:Object,
	  forms:Object,
    lineList: Array,
    supplierId:String
	})
	let state=reactive({
		nowRows:{},
    // lineList: [],
    customerList: [],
    currencyList: [],
    rules:{
      purchaseQuantity:[
      ]
    },
	});
	 let {dataForms,dataBaseForms ,lineList} =toRefs(props);
	 let { nowRows,rules } =toRefs(state);

	 onMounted(()=>{
     // selectSupplierList()
     // userLineRelation()
     getCurrencyList();
	 })


  let emt = defineEmits(["changeLine"])

  function selectLine(row){
    emt("changeLine" ,row)
  }

  function userLineRelation(){
      lineApi.userLineRelation({}).then(res=>{
        lineList = res.data
      })
  }

  function getCurrencyList(){
    listDictsByCode('CURRENCY_CATEGORY').then(res=>{
        state.currencyList = res.data
    })
  }



  function selectSupplierList(){
    customerApi.listAll().then((res)=>{
      state.customerList = res.data
    })
  }

	function checkPriceInputFloat(row,price){
			row.price=price;
	}
	function jumpsupplier(){
		router.push({
			path:"/erp/baseinfo/supplier",
			query:{
				title:'供应商',
				path:'/erp/baseinfo/supplier',
			}
		})
	}
	function selectSupplier(row){
		state.nowRows=row;
		supDiaRef.value.show();
	}
	function addladder(list,index){
		list.push({
			amount:'',
			currency:'0',
			price:'',
		})
		//putval(row,index)
	}
	function removePrice(list){
		list.pop();
	}

  watch(
      ()=>props.dataForms.supplierList,
      async (newid)=>{
        console.log(newid)
      }
  )
	
 
	function addSupplier(){
		var row={};
		if(props.dataForms.length>0){
			row.isdefault=false;
		}else{
			row.isdefault=true;
		}
		row.stepList=[{amount:1,price:""}];
		row.name='';
		if(!props.dataForms || props.dataForms==null || props.dataForms==undefined || props.dataForms==undefined || props.dataForms=="null"){
			props.dataForms=[];
		}
		props.dataForms.push(row);
		// cusTableData.push({
		// 	name:"义乌市烈火包装制品有限公司",
		// 	currency:["CNY","USD"],
		// 	price:"",
		// 	check:false,
		// })
	}
	function editPrice(row){
		priDiaRef.value.priceVisable =true;
		state.nowRows=row;
		if(row.stepList && row.stepList.length>0){
			//不做处理
		}else{
			row.stepList=[{
				amount:'',
				currency:'0',
				price:'',
			}];
		}
		priDiaRef.value.tableData=row.stepList;
	}
	function getprice(data){
		state.nowRows.stepList=data;
	}
	function removeSupplier(index){
		props.dataForms.splice(index,1);
	}
	function getSupplierRows(row){
		 var name=row.name;
		 var ispush=true;
		 props.dataForms.forEach(function(item){
			 if(name==item.name){
				 ispush=false;
			 }
		 });
		 if(ispush==true){
			state.nowRows.name=row.name;
			state.nowRows.supplierid=row.id; 
		 }else{
			 ElMessage.error('已有重复的供应商！')
		 }
		
	}

	function changeIsdefault(row){
		var nowisdefault=row.isdefault;
		props.dataForms.forEach(function(item){
			item.isdefault=false;
		});
		if(nowisdefault==true){
			row.isdefault=true;
		}
	}
</script>

<style scoped>
	.position-edit{
		position: relative;
		border: 1px dashed #a4d8ff;
		border-color: transparent;
		cursor: pointer;
	}
	.position-edit .el-icon{
		position: absolute;
		left:0;
		top:0;
		z-index: 2;
		color:#007dff;
		font-size: 14px;
		opacity: 0;
	}
	.position-edit:hover{
		border-color:#a4d8ff;
	}
	.pull-right{
		padding-left:10px;
	}
	.inlinePurchaseForm .el-form-item{
		padding-top:3px;
		padding-bottom:3px;
	}
	.position-edit:hover .el-icon{
		opacity: 1;
	}
</style>
