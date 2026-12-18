<template>
	<div id="materialeditbaseinfo" class=" gary-bg" style="padding:16px 0px; ">
		<el-row >
			<el-col :xl="4" :lg="2" class="ri-tabs">
				<el-tabs tab-position="left"  v-model="activeName">
				    <el-tab-pane label="基本信息" name="1">
						<template #label>
							 <el-link  :underline="false"  href="#base">基本信息</el-link>
						</template>
					</el-tab-pane>
					<!-- v-if="router.currentRoute.value.query.isAssemable" -->
<!--					<el-tab-pane  label="组合信息" v-if="type=='product'" name="2"  >-->
<!--						<template #label>-->
<!--							 <el-link :underline="false" href="#assemble">组合信息</el-link>-->
<!--						</template>-->
<!--					</el-tab-pane>-->
				    <el-tab-pane  label="采购信息" name="3">
						<template #label>
							 <el-link :underline="false" href="#purchase">采购信息</el-link>
						</template>
					</el-tab-pane>
					<el-tab-pane label="规格信息" name="4">
						<template #label>
							 <el-link :underline="false" href="#specs">规格信息</el-link>
						</template>
					</el-tab-pane>
<!--					<el-tab-pane label="辅料关联" v-if="type=='product'"  name="5">-->
<!--						<template #label>-->
<!--							 <el-link :underline="false" href="#consumables">辅料关联</el-link>-->
<!--						</template>-->
<!--					</el-tab-pane>-->
				    <el-tab-pane label="申报信息" v-if="type=='product'"  name="6">
						<template #label>
							 <el-link :underline="false" href="#logistics">申报信息</el-link>
						</template>
					</el-tab-pane>
				  </el-tabs>
			</el-col>
			<el-col :xl="16" :lg="21">
				<el-card class="fr-con">
					 <el-scrollbar class="he-scr-car"  ref="scorollbarRef" @scroll="scroll">
					 <el-form ref="globalFormRef" :model="forms"  label-width="110px">
						 <!-- 基础信息 -->
						 <Base  ref="baseRef" :tagsValue="tagsValue"  :dataForms="forms.baseforms"   />
						 
					    <el-divider />
						
<!--						&lt;!&ndash; 组装信息 &ndash;&gt;-->
<!--						<Assemble v-if='forms.baseforms.issfg!="2"&&type=="product"' :dataForms="forms.assemblyforms"   />-->
<!--						&lt;!&ndash;是本成品的时候 展示父亲列表&ndash;&gt;-->
<!--						<Parents v-else-if="type=='product'" :dataForms="forms.parentList" />-->
<!--						-->
<!--						 <el-divider />-->
						 
						 <!-- 采购信息 --> 
						<Purchase @changeLine="changeLine" :dataForms="forms.supplierforms" :lineList="state.lineListSelect" :dataBaseForms="forms.baseforms"  :forms="forms" />
						 
						   <el-divider />
						   
						  <!-- 规格信息 -->
						  <Specs :dataForms="forms.specsforms" :baseForms="forms.baseforms" />
						  
						  <el-divider />
						  
<!--						  &lt;!&ndash; 辅料关联 &ndash;&gt;-->
<!--						  <Consumables v-if="type=='product'" :dataForms="forms.consforms" />-->
<!--						  -->
<!--						   <el-divider />-->
						   
						    <!--物流信息 -->
							<Logistics v-if="type=='product'"  @clear="forms.logisforms=[]"   :dataForms="forms.baseforms" :listForms="forms.logisforms" />
					 </el-form>
						</el-scrollbar>
						<div class='text-center mar-top-16'>
							<el-space>
								<el-button @click="closeTab">取消</el-button>
								<el-button v-if="forms.baseforms.delete!=true && forms.baseforms.auditStatus !== 2" v-hasPerm="'erp:material:edit'" :loading="state.submitLoading"
                           @click.stop="submitForm(1)" type="primary">保存</el-button>
								<el-button v-if="forms.baseforms.delete!=true" v-hasPerm="'erp:material:edit'" :loading="state.submitLoading" @click.stop="submitForm(2)" type="primary">提交</el-button>
							</el-space>
						</div>
						
				</el-card>
			</el-col>
		</el-row>
	</div>
</template>
<script>
    export default{ name:"编辑产品" };
</script>
<script setup>
import { ref,reactive,onMounted,watch,onUnmounted,toRefs,inject,nextTick} from 'vue'
import Base from"./components/base.vue"
import Purchase from"./components/purchase.vue"
import Logistics from"./components/logistics.vue"
import Consumables from"./components/consumables.vue"
import Specs from"./components/specs.vue"
import Assemble from"./components/assemble_info.vue"
import Parents from "./components/parent_info.vue"
import tabScroll from"@/utils/tab_scroll"
import {useRouter } from 'vue-router'
import {checkVisiable} from '@/utils/jquery/table/float-header';
import { ElMessage } from 'element-plus'
import materialApi from '@/api/erp/material/materialApi.js';
import lineApi from "@/api/erp/line/line"

import {isEmpty, isFloat, isInt} from "@/utils/index"



      const scorollbarRef=ref();
      const emitter = inject("emitter"); // Inject `emitter`
	  let router = useRouter()
	  const mid=router.currentRoute.value.query.details;
	  const iscopy=router.currentRoute.value.query.iscopy;
	  const type=router.currentRoute.value.query.type;
	  const cp=router.currentRoute.value.query.cp;
	  const scrolltopobj=router.currentRoute.value.query.scrolltopobj;
	  const baseRef=ref({});
	  const globalFormRef=ref();

    function changeLine(row){
      lineApi.selectLineManager({id:row}).then(res=>{
        if (row){
          state.forms.baseforms.owner = res.data.ownerId
          state.forms.baseforms.ownerName = res.data.ownerName
          state.forms.baseforms.deptManagerId = res.data.managerId
          state.forms.baseforms.deptManagerName = res.data.managerName
        }else {
          state.forms.baseforms.owner = null
          state.forms.baseforms.ownerName = null
          state.forms.baseforms.deptManagerId = null
          state.forms.baseforms.deptManagerName = null
        }

      })
    }

	  onMounted(()=>{
      userLineRelation()
	  	loadData();
      // console.log("================================================")
      // console.log(isInt(1))
	  })
		let state =reactive({
			activeName:"1",
      lineList: [],
      lineListSelect: [],
      submitLoading: false,
			forms:{
				baseforms:{sku:'',name:'',imgfile:{},taglist:"",effectivedate:new Date(),issfg:"0",isDelete:false},
				supplierforms:[],
				specsforms:{pkgdim:{},itemdim:{},boxdim:{},boxnum:0},
				consforms:[],
				logisforms:[{cname:'',ename:'',price:0,stepList:[{}]}],
				assemblyforms:{list:[],assemblyTime:0,issemi:0},
				logislist:[],
				parentList:[],
			},
			tagsValue:[],
      deptInfo:{
        owner: "",
        ownerName: "",
        deptManagerId: "",
        deptManagerName: "",
        supplierId: "",
      }
			
		})

		let {
			activeName,forms,tagsValue,deptInfo,lineList
		}=toRefs(state)
		function closeTab(){
			emitter.emit("removeTab", 100);
		};
		function scroll(obj){
			state.activeName= tabScroll(obj,"tab-scroll")
		}
		watch(() =>router.currentRoute.value.query,(newValue,oldValue)=> {
		      if(newValue&&newValue['refresh']){
					  setTimeout(()=>{
						    if(checkVisiable("materialeditbaseinfo")){
					  								state.forms={
					  										baseforms:{sku:'',name:'',imgfile:{},taglist:"",effectivedate:new Date(),issfg:"0",isDelete:false},
					  										supplierforms:[{stepList:[{}]}],
					  										specsforms:{pkgdim:{},itemdim:{},boxdim:{},boxnum:0},
					  										consforms:[],
					  										logisforms:[{}],
					  										assemblyforms:{list:[],assemblyTime:0,issemi:0},
					  										logislist:[],
					  										parentList:[],
					  									}
                              // if (state.deptInfo){
                              //   state.forms.baseforms.owner = state.deptInfo.owner
                              //   state.forms.baseforms.ownerName = state.deptInfo.ownerName
                              //   state.forms.baseforms.deptManagerId = state.deptInfo.deptManagerId
                              //   state.forms.baseforms.deptManagerName = state.deptInfo.deptManagerName
                              // }
							  }
					  },100);
			     }
		      },{ immediate: true });
    function userLineRelation(){
      lineApi.userLineRelation({}).then(res=>{
        state.lineListSelect = res.data
      })
    }
		function loadData(){
			materialApi.getMaterialInfo({"id":mid}).then((res)=>{
				baseRef.value.loadBrandCateList();
				if(res.data && res.data.material){
					 if(cp==='1'){
						res.data.material.id="";
						res.data.material.sku="";
            res.data.material.barcodeNumber = ''
            res.data.material.barcodePrefix = ''
            res.data.material.barcodeSuffix = ''
					 }
					 if(res.data.parentList && res.data.parentList.length>0){
					 	state.forms.parentList=res.data.parentList;
					 }
					 state.forms.baseforms=res.data.material;
					 var specsformsData={};
					 var pkgdim={"length":0,"width":0,"height":0,"weight":0};
					 var itemdim={"length":0,"width":0,"height":0,"weight":0};
					 var boxdim={"length":0,"width":0,"height":0,"weight":0};
					 if(res.data.pkgDim!=null && res.data.pkgDim!=undefined && res.data.pkgDim!=""){
             specsformsData.pkgdim=res.data.pkgDim;
             if (cp === '1'){
               specsformsData.pkgdim.id = null;
             }
					 }else{
						  specsformsData.pkgdim=pkgdim;
					 }
					 if(res.data.itemDim!=null && res.data.itemDim!=undefined && res.data.itemDim!=""){
						  specsformsData.itemdim=res.data.itemDim;
					 }else{
					 	  specsformsData.itemdim=itemdim;
					 }
					 if(res.data.boxDim!=null && res.data.boxDim!=undefined && res.data.boxDim!=""){
					 	  specsformsData.boxdim=res.data.boxDim;
					 }else{
					 	  specsformsData.boxdim=boxdim;
					 }
           specsformsData.deptManagerId = res.data.deptManagerId
           specsformsData.currentUserId = res.data.currentUserId
					 specsformsData.boxnum=res.data.material.boxnum;
					 state.forms.specsforms=specsformsData;
					 state.forms.consforms=res.data.consumableList;
					 state.forms.baseforms.taglist=res.data.taglist;
					 // if(res.data.customs){
						//  state.forms.logisforms=res.data.customs;
					 // }
          state.forms.logisforms = []
          state.forms.logisforms.push({
            exportCountry: state.forms.baseforms.exportCountry,
            exportDeclaredName: state.forms.baseforms.exportDeclaredName,
            exportDeclaredValue: cp === '1' ? null : state.forms.baseforms.exportDeclaredValue,
            importCountry: state.forms.baseforms.importCountry,
            headStrokeType: state.forms.baseforms.headStrokeType,
            declaredCurrencyCode: state.forms.baseforms.declaredCurrencyCode,
            importDeclaredName: state.forms.baseforms.importDeclaredName,
            importDeclaredValue: cp === '1' ? null : state.forms.baseforms.importDeclaredValue,
            hsCode: state.forms.baseforms.hsCode,
          })

           state.supplierId = state.forms.baseforms.supplierId

				}else {
          state.forms.baseforms.owner = res.data.owner
          state.forms.baseforms.ownerName = res.data.ownerName
          state.forms.baseforms.deptManagerId = res.data.deptManagerId
          state.forms.baseforms.deptManagerName = res.data.deptManagerName
					state.forms.baseforms.typeOfGoods = 0
					state.forms.baseforms.skuWrapperType = 1
        }

			});
		}
		function submitForm(auditStatus){
			//提交表单数据 saveData
      let logi = state.forms.logisforms;
      let obj = {}
      if (state.forms.logisforms.length > 0){
        obj = state.forms.logisforms[0];
      }

			// globalFormRef.value.validate((isValid) => {
			// 	if (isValid) {
					let FormDatas = new FormData()
					var datas={};
					// var asstime=state.forms.assemblyforms.assemblyTime;
					var pricelist=[];
          state.forms.baseforms.lineList = null;
					// state.forms.baseforms.assemblyTime=asstime;
					// if(state.forms.specsforms.boxnum && state.forms.specsforms.boxnum!=""){
					// 	state.forms.baseforms.boxnum=parseInt(state.forms.specsforms.boxnum);
					// }
          datas.material=state.forms.baseforms;

          datas.material = Object.assign(datas.material,obj);
          var skustr=state.forms.baseforms.sku.toString();
          if (!skustr){
            ElMessage.error("SKU不可为空 ！");return;
          }
          if (!datas.material.barcodePrefix){
            ElMessage.error("条形码前缀不可为空 ！");return;
          }
          if (datas.material.barcodeNumber){
            if (datas.material.barcodeNumber.length !== 6){
              ElMessage.error("条码数值必须为6位 ！");return;
            }
          }
          if (!datas.material.barcodeSuffix){
            ElMessage.error("条形码后缀不可为空 ！");return;
          }
          if (datas.material.barcodeSuffix.length > 3){
            ElMessage.error("条形码后缀不能超过3位 ！");return;
          }
          datas.material.barcodeSuffix = datas.material.barcodeSuffix.padEnd(3,'Z');
          if (isEmpty(datas.material.partFlag)){
            ElMessage.error("是否配件不可为空 ！");return;
          }
            if (isEmpty(datas.material.purchaseAssistantId)){
            ElMessage.error("采购助理不可为空 ！");return;
          }
          if (isEmpty(datas.material.afterSalesManagerId)){
            ElMessage.error("售后负责人不可为空 ！");return;
          }

          if (auditStatus === 2){
            if (isEmpty(datas.material.name)){
              ElMessage.error("产品名称不可为空 ！");return;
            }
            if (isEmpty(datas.material.nameCn)){
              ElMessage.error("中文名不可为空 ！");return;
            }
            if (isEmpty(datas.material.materialQuality)){
              ElMessage.error("材质不可为空 ！");return;
            }
            if (isEmpty(datas.material.purchasePrice)){
              ElMessage.error("采购单价不可为空 ！");return;
            }
            if (isEmpty(datas.material.purchaseCurrency)){
              ElMessage.error("采购币种不可为空 ！");return;
            }
            if (isEmpty(datas.material.purchaseQuantity)){
              ElMessage.error("采购数量不可为空 ！");return;
            }
            if (isEmpty(datas.material.useTo)){
              ElMessage.error("用途不可为空 ！");return;
            }
            if (isEmpty(obj.importCountry)){
              ElMessage.error("进口国家不可为空 ！");return;
            }
            if (isEmpty(obj.importDeclaredName)){
              ElMessage.error("进口申报名不可为空 ！");return;
            }
            if (isEmpty(obj.importDeclaredValue)){
              ElMessage.error("进口申报价值不可为空 ！");return;
            }
            if (isEmpty(obj.exportCountry)){
              ElMessage.error("出口国家不可为空 ！");return;
            }
            if (isEmpty(obj.declaredCurrencyCode)){
              ElMessage.error("申报币别不可为空 ！");return;
            }
            if (isEmpty(obj.exportDeclaredName)){
              ElMessage.error("出口申报名不可为空 ！");return;
            }
            if (isEmpty(obj.exportDeclaredValue)){
              ElMessage.error("出口申报价值不可为空 ！");return;
            }
            if (isEmpty(obj.hsCode)){
              ElMessage.error("HSCODE码不可为空 ！");return;
            }
            if (isEmpty(datas.material.electricFlag)){
              ElMessage.error("是否含电不可为空 ！");return;
            }
            if (datas.material.electricFlag === 1){
              //含电
              if (isEmpty(datas.material.batteryTypeId)){
                ElMessage.error("电池类型不可为空 ！");return;
              }
              if (isEmpty(datas.material.batteryPackId)){
                ElMessage.error("电池包装不可为空 ！");return;
              }
              if (isEmpty(datas.material.batteryPower)){
                ElMessage.error("电池功率不可为空 ！");return;
              }
              if (!isInt(datas.material.batteryPower)){
                ElMessage.error("电池功率应为正整数 ！");return;
              }
              if (!isFloat(datas.material.batteryWeight)){
                ElMessage.error("电池重量格式有误 ！");return;
              }
            }else {
              datas.material.batteryTypeId = null;
              datas.material.batteryPackId = null;
              datas.material.batteryPower = null;
              datas.material.batteryWeight = null;
              datas.material.unNumber = null;
              datas.material.batteryGroupId = null;
            }
            if (isEmpty(datas.material.packagingMaterial)){
              ElMessage.error("入库包装材质不可为空 ！");return;
            }
            datas.pkgDim=state.forms.specsforms.pkgdim;
            if (!datas.pkgDim.length || !datas.pkgDim.width || !datas.pkgDim.height || !datas.pkgDim.weight ){
              ElMessage.error("产品规格不可为空 ！");return;
            }
          }
          // if (!datas.material.barcodeSuffix){
          //   ElMessage.error("条形码前缀不可为空 ！");return;
          // }
          datas.material.auditStatus = auditStatus;
					datas.material.sku=skustr;
					// datas.itemDim= state.forms.specsforms.itemdim;
					// datas.boxDim=state.forms.specsforms.boxdim;
          datas.pkgDim = state.forms.specsforms.pkgdim;
					datas.customs=state.forms.logisforms;
					datas.supplierList=state.forms.supplierforms;
					if(iscopy=="ok"){
						 datas.material.id="";
						 datas.iscopy="ok";
					}
					FormDatas.append("infostr",JSON.stringify(datas));
					if(state.forms.baseforms.imgfile){
						FormDatas.append("file",state.forms.baseforms.imgfile);
					}else{
						FormDatas.append("file",{});
					}
          state.submitLoading = true;
          materialApi.saveData(FormDatas).then((res)=>{
            state.submitLoading = false;
            if(res.data.id){
              ElMessage.success('操作成功！');
              var title="产品管理";
              router.push({
                path:'/erp/product/localproduct',
                query:{
                  title:title,
                  path:'/erp/product/localproduct',
                  refresh: true
                }
              });
            }
          }).catch(e=>{
            state.submitLoading = false;
          });
        // }})
		}
		
			
</script>

<style scoped>
.viewscroll{
	 box-shadow: inset 2px 2px 4px rgba(0, 0, 0, 0.2);
}
.dark .small-tab  th.el-table__cell{
		background-color: #000000;
	}	
.small-tab  th.el-table__cell{
	background-color: #fff;
}	
	.wi-60{
		width:60px;
	}
.mar-top-16{
	margin-top: 16px;
}
.fr-con .el-divider{
	padding-bottom:8px!important;
}
   .fr-con .tab-scroll {
   	margin-bottom:16px ;
   }
	.fr-con .el-card__body{
		height:calc(100vh - 90px);
		min-height:600px;
	}
	.ri-tabs{
		display: flex;
		justify-content: flex-end;
	}
	.ri-tabs .el-tabs--left .el-tabs__nav-wrap.is-left::after{
		height:0px;
	}
	.in-wi-24{
		width: 400px;
	}
	.grid-row .is-link{
		margin-left: 8px;
		opacity: 0;
	}
	.grid-row:hover .is-link{
		opacity: 1;
	}
	.fo-we-400{
		font-weight: 400;
	}
	.he-scr-car{
		height:calc(100vh - 156px);
	}

</style>
<style>
	.he-scr-car h3{
		margin-bottom: 24px;
	}
	.right-align-list .el-descriptions__label{
		width:100px;
		text-align: right;
		padding-right:16px;
	}
</style>