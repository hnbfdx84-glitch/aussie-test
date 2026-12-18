<template>
	<h3 id="logistics" class="tab-scroll">申报信息</h3>
	
<!--	<el-row>-->
<!--		<el-col :span="8">-->
<!--			<el-form-item label="附加费">-->
<!--				<el-input v-model="dataForms.addfee" type="text" @input="dataForms.addfee=CheckInputFloat(dataForms.addfee)" placeholder="请输入采购成本"></el-input>-->
<!--			</el-form-item>-->
<!--		</el-col>-->
<!--	 -->
<!--	</el-row>-->
	<el-form-item >
	 <el-table border :data="listForms" :header-cell-class-name="headerCellClassName">
<!--		 <el-table-column width="50"  type="index">-->
<!--				 <template #header>-->
<!--					   <el-link :underline="false" type="primary" @click="addCustItem">-->
<!--					   <plus  class="ic-cen" theme="outline" size="24" :strokeWidth="3"/>-->
<!--					   </el-link>-->
<!--				 </template>-->
<!--		 </el-table-column>-->
		 <el-table-column  label="出口国家" prop="exportCountry">
			 <template #default="scope">
				 <el-select v-model="scope.row.exportCountry" filterable clearable >
					 <el-option v-for="item in marketList"   :key="item.market"  :label="item.name" :value="item.market" ></el-option>
				 </el-select>
			  </template>

		 </el-table-column>
     <el-table-column label="出口申报名称" >
       <template #default="scope">
         <el-input v-model="scope.row.exportDeclaredName"> </el-input>
       </template>
     </el-table-column>
		 <el-table-column label="出口申报价值" >
			 <template #default="scope">
          <el-input @input="scope.row.exportDeclaredValue=CheckInputFloat(scope.row.exportDeclaredValue)" v-model="scope.row.exportDeclaredValue"> </el-input>
			 </template>
		 </el-table-column>
     <el-table-column label="进口国家" prop="importCountry">
       <template #default="scope">
         <el-select v-model="scope.row.importCountry" filterable clearable>
           <el-option v-for="item in marketList"   :key="item.market"  :label="item.name" :value="item.market"></el-option>
         </el-select>
       </template>
     </el-table-column>
     <el-table-column label="进口申报名称" >
       <template #default="scope">
         <el-input v-model="scope.row.importDeclaredName"> </el-input>
       </template>
     </el-table-column>
		 <el-table-column label="进口申报价值" >
		 			 <template #default="scope">
             <el-input @input="scope.row.importDeclaredValue=CheckInputFloat(scope.row.importDeclaredValue)" v-model="scope.row.importDeclaredValue"> </el-input>
		 			 </template>
		 </el-table-column>
     <el-table-column label="EDA头程类型" >
       <template #default="scope">
         <el-select v-model="scope.row.headStrokeType">
           <el-option v-for="item in [{name:'EDA头程',code: 0},{name:'自发头程',code: 1}]"   :key="item.code"  :label="item.name" :value="item.code" ></el-option>
         </el-select>
       </template>
     </el-table-column>
     <el-table-column label="申报币别" >
       <template #default="scope">
         <el-select v-model="scope.row.declaredCurrencyCode" filterable clearable>
           <el-option v-for="item in [{name:'澳元',code: 'AUD'},{name:'美元',code: 'USD'},
           {name:'欧元',code: 'EUR'},{name:'人民币',code: 'CNY'},{name:'英镑',code: 'GBP'}]"   :key="item.code"  :label="item.name" :value="item.code" ></el-option>
         </el-select>
       </template>
     </el-table-column>
     <el-table-column :render-header="renderUsernameHeader" label="HsCode" >
       <template #default="scope">
         <el-input v-model="scope.row.hsCode"> </el-input>
       </template>
     </el-table-column>
	 </el-table>
	</el-form-item>
</template>

<script setup>
import {onMounted, reactive, toRefs} from 'vue';
import marketApi from '@/api/amazon/market/marketApi.js';
import {CheckInputFloat, CheckInputIntLGZero} from "@/utils";

const emit = defineEmits(['clear']);
	let props = defineProps({
	  listForms:Object,dataForms:Object,
	})	 
	let {listForms,dataForms} =toRefs(props);
	let state=reactive({
		marketList:[]
	});
	let { marketList  } =toRefs(state);
	
	function clearForms(){
		emit("clear");
	}

	function addCustItem(){
		var row={};
		row.country="US";
		row.price=0;
		row.code="";
		row.rate=0;
		props.listForms.push(row);
	}
	function loadAllMarket(){
		marketApi.getMarketAll().then((res)=>{
			state.marketList=res.data;
		});
	}
	function removeLogtis(index){
		props.listForms.splice(index,1)
	}
	onMounted(()=>{
		loadAllMarket();

	})
function headerCellClassName({ column }){
    console.log(column.label)
  return 'star-class';
}
		 
		 
</script>

<style scoped>
	.wi-100{
		width:100px;
	}
  .star-class {
    color: red;
    margin-left: 5px; /* 根据需要调整间距 */
  }
</style>
