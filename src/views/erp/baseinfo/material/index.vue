<template>
	<div class="main-sty">
	<!--  头部搜索区域 -->
	<div class="con-header" >
	     <Header @getdata="loadData" ref="headerRef"  type="product"/>
	</div>
	<el-row>
	   <GlobalTable ref="globalTable" 
	   :defaultSort="defaultSort"
		@selectionChange='selectChange' 
		:tableData="tableData"   
		 :rowClassName="handleRowClassName"
		 @loadTable="loadTableData"
		  height="calc(100vh - 250px)"  
		 :stripe="true"  style="width: 100%;margin-bottom:16px;">
		   <template #field>
	     <el-table-column fixed type="selection" width="38" />
	      <el-table-column fixed prop="image" label="图片" width="64" >
	       <template #default="scope">
	       
			<el-popover
			    placement="top-start"
			    :width="200"
			    trigger="hover"
				:persistent="false"
				v-if="scope.row.image"
			  >
			    <template #reference>
			      <img :src="scope.row.image"  style="width:40px;height:40px;padding:0px;"   />
			    </template>
				<el-image  :src="scope.row.image"    ></el-image>
			  </el-popover>

			<el-image v-else :src="$require('empty/noimage40.png')"   width="40" height="40"  ></el-image>
	      </template>
	    </el-table-column>
	    <el-table-column fixed prop="sku" label="名称/SKU"  min-width="120" show-overflow-tooltip>
	       <template #default="scope">
	          <div class='name'>{{scope.row.name}}  
			  </div>
	          <div class='sku'>{{scope.row.sku}}
	            <copy class="" @click.stop="CopyText(scope.row.sku)" title='复制SKU' theme="outline" size="14" fill="#666" :strokeWidth="3"/>
	          </div>
	      </template>
	    </el-table-column>
         <el-table-column  label="状态">
           <template #default="scope">
             <div >{{scope.row.auditStatus == 1 ? '草稿' : '已通过'}}</div>
           </template>
         </el-table-column>
         <el-table-column prop="barcode" label="条形码" min-width='100'   >
           <template #default="scope">
             <div >{{scope.row.barcodePrefix}}{{scope.row.barcodeNumber}}{{scope.row.barcodeSuffix}}</div>
           </template>
         </el-table-column>
	    <el-table-column prop="weight" label="重量(kg)/尺寸"  width="130"  >
			<template #default="scope">
				<div v-if="scope.row.weight">{{NullTransform(scope.row.weight)}}KG</div>
				<div v-else>-</div>
				<div class="font-extraSmall" v-if="scope.row.length">{{scope.row.length}}*{{scope.row.width}}*{{scope.row.height}} cm</div>
			 </template>
		</el-table-column>
       <el-table-column prop="supplier" label="产品线" min-width='120'  sortable="custom">
         <template #default="scope">
          {{scope.row.line_name}}
         </template>
       </el-table-column>
	    <el-table-column prop="supplier" label="供应商" min-width='120'  sortable="custom">
			<template #default="scope">
				{{scope.row.supplier}}
			</template>
		</el-table-column>
     <el-table-column prop="partFlag" label="是否配件" min-width='80'  sortable="custom" >
           <template #default="scope">
             <span v-if="scope.row.partFlag == 1">是</span>
             <span v-else>否</span>
           </template>
     </el-table-column>
<!--     <el-table-column prop="saleStatus" label="是否在售" min-width='80'  sortable="custom" >-->
<!--           <template #default="scope">-->
<!--             <span v-if="scope.row.saleStatus == 0">在售</span>-->
<!--             <span style="color: red" v-else>已下架</span>-->
<!--           </template>-->
<!--         </el-table-column>-->
	    <el-table-column prop="remark" label="备注"  show-overflow-tooltip >
			 <template #default="scope">
				 {{NullTransform(scope.row.remark)}}
			</template>
		</el-table-column>
         <el-table-column label="SKU/配件"  show-overflow-tooltip >
           <template #default="scope">
             <span style="color: #2864c5;cursor: pointer"  @click="openPartList(scope.row)">展开</span>
<!--             <span style="color: #2864c5;cursor: pointer" v-else @click="openPartList(scope.row)" >展开</span>-->
           </template>
         </el-table-column>
	    <el-table-column fixed="right" prop="operate" label="操作"  width="135" >
	        <template #default="scope">
	          <el-space>
<!--	            <el-button type="primary" link @click.stop="productDetails(scope.row)">详情</el-button>-->
	            <el-button type="primary" v-if="!scope.row.isDelete" link @click.stop="productEdit(scope.row)">编辑</el-button>
	            <el-button type="primary" v-if="!scope.row.isDelete && scope.row.auditStatus == 2" link @click.stop="productCopy(scope.row)">复制</el-button>
	            <el-button type="primary" v-if="!scope.row.isDelete" link @click.stop="deleteInfo(scope.row)">停用</el-button>
<!--              <el-button type="primary" v-if="scope.row.isDelete && scope.row.auditStatus === '2'" link @click.stop="recoverRows(scope.row)">启用</el-button>-->
<!--	            <el-dropdown v-if="!scope.row.isDelete"  :hide-on-click="false">-->
<!--	              <span class="el-dropdown-link">-->
<!--	                <more-one class="ic-cen" theme="outline" size="16" fill="#333" :strokeWidth="3"/>-->
<!--	              </span>-->
<!--	               <template #dropdown>-->
<!--	                <el-dropdown-menu>-->
<!--	                  <el-dropdown-item v-hasPerm="'erp:material:stop'" @click.stop="deleteInfo(scope.row)">停用</el-dropdown-item>-->
<!--&lt;!&ndash;	                  <el-dropdown-item v-hasPerm="'erp:material:down'" @click.stop="removed(scope.row)" :disabled="scope.row.saleStatus === '1'">下架</el-dropdown-item>&ndash;&gt;-->
<!--&lt;!&ndash;	                  <el-dropdown-item v-hasPerm="'erp:material:up'" @click.stop="putaway(scope.row)" :disabled="scope.row.saleStatus === '0'">上架</el-dropdown-item>&ndash;&gt;-->
<!--&lt;!&ndash;	                  <el-dropdown-item @click.stop="deleteInfo(scope.row)">日志</el-dropdown-item>&ndash;&gt;-->
<!--	                </el-dropdown-menu>-->
<!--	            </template>-->
<!--	            </el-dropdown>-->
<!--		             <el-button type="primary" v-else link @click.stop="recoverRows(scope.row)">启用</el-button>-->
	          </el-space>
	        </template>
	    </el-table-column>
	  </template>
	  </GlobalTable>
	</el-row>
	</div>
<div>
  <el-drawer v-model="drawer"  :with-header="true">
    <template #title>
      <span style="font-weight: bold">SKU: {{currentSku}} <span v-if="partFlag === 1" style="color: orange">(配件)</span></span>
    </template>
    <el-table
        :data="partTableData"
        highlight-current-row
        style="width: 100%"
    >
      <el-table-column  v-if="partFlag === 1" :show-overflow-tooltip="true" prop="sku" label="SKU" width="200" />
      <el-table-column  v-else :show-overflow-tooltip="true" prop="partSku" label="配件SKU" width="200" />
      <el-table-column  v-if="partFlag === 1" :show-overflow-tooltip="true" prop="mremark" label="备注" />
      <el-table-column  v-else :show-overflow-tooltip="true" prop="premark" label="备注" />
      <el-table-column  v-if="partFlag === 1" prop="mqty" width="180" label="可售库存" />
      <el-table-column  v-else prop="pqty" width="180" label="可售库存" />
      <el-table-column prop="bindingTime"  label="操作" >
        <template #default="scope">
          <el-button v-if="scope.row.sku && scope.row.partSku" v-loading="state.delLoading" size="small" @click="delRow(scope.row)" type="danger"> 删除 </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-drawer>
</div>
	<el-dialog v-model="markVisable" title="编辑标签" width="600px">
		  <el-space>
		  <span>标签</span>
		  <el-cascader v-model="tagsValue" placeholder="请选择标签" :options="tagsList"  @change="changeTags" :popper-append-to-body="false" :props="markprops" clearable />
		 </el-space>
		  <template #footer>
		  	<span class="dialog-footer">
		  		<el-button @click="markVisable = false">取消</el-button>
				<el-button @click.stop="Addtag">添加标签</el-button>
		  		<el-button type="primary" @click.stop="submitTag">提交</el-button>
		  	</span>
		  </template>
	</el-dialog>
	
</template>

<script setup>
import {inject, reactive, ref, toRefs} from "vue"
import {Copy, MoreOne} from '@icon-park/vue-next';
import Header from "./components/header.vue"
import {useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'
import CopyText from "@/utils/copy_text.js";
import NullTransform from "@/utils/null-transform";
import materialApi from '@/api/erp/material/materialApi.js';
import {getAllTags} from '@/api/sys/admin/tag.js';
import inventoryApi from '@/api/erp/inventory/inventoryApi.js';

const emitter = inject("emitter");
	const headerRef=ref();
	let router = useRouter()
  const currentSku = ref(null)
  const partFlag = ref(null)
  const searchPartKeyword = ref(null)
  const  partTableData = ref([])
	const globalTable=ref();
  const drawer = ref(false)
	let state = reactive({
		loading:true,
		tagsList:[],
		tableData:{records:[],total:0},
		markprops:{ multiple: true },
		tagsValue:[],
		checkTags:'',
    delLoading:false,
		nowTagProRow:{},
		markVisable:false,
		inventoryList:[],
		pricelist:[],
		queryParams:{supplier:""},
		defaultSort:{"prop": 'opttime', "order": 'descending' }
		})
		let {loading,tableData,tagsList,markprops,tagsValue,checkTags,nowTagProRow,markVisable,queryParams,defaultSort,
		inventoryList,pricelist}=toRefs(state)
		  function handleRowClick(row,field){
			  if(field.property=="image"||field.property=="sku"
			  ||field.property=="category"||field.property=="createdate"
			  ||field.property=="supplier"||field.property=="remark"){
				  router.push({
				  	path:'/material/details',
				  	query:{
				  	  title:"产品详情",
				  	  path:'/material/details',
					  details:row.id,
					  type:"product"
				  	}
				  });
			  }
		  }
		  function productDetails(row){
			  router.push({
			  	path:'/material/details',
			  	query:{
			  	  title:"产品详情",
			  	  path:'/material/details',
				    details:row.id,
				    type:"product",
            cp: 0
			  	}
			  })
		  }
		  function productEdit(row){
			   emitter.emit("removeCache", "编辑产品"+row.sku);
				 router.push({
				 	path:'/localproduct/editinfo',
				 	query:{
				 	  title:"编辑产品"+row.sku,
				 	  path:'/localproduct/editinfo',
				 	  details:row.id,
					  type:"product",
            cp:0
				 	}
				 }) 
		  }

function delRow(row){
  ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    state.delLoading = true
    inventoryApi.delSkuRelation(row.id).then(res=>{
      state.delLoading = false
      searchPartList();
      ElMessage.success("操作成功");return
    }).catch(e=>{
      state.delLoading = false
    })
  }).catch(() => {
    ElMessage.info('已取消删除');
  });
}

function productCopy(row){
  emitter.emit("removeCache", "复制产品"+row.sku);
  router.push({
    path:'/localproduct/copyinfo',
    query:{
      title:"复制产品"+row.sku,
      path:'/localproduct/copyinfo',
      details:row.id,
      type:"product",
      cp:1
    }
  })
}

function submitTag(row){
	var mid=state.nowTagProRow.id;;
	var ids=state.checkTags;
	materialApi.saveMaterialTags({"mid":mid,"ids":ids}).then((res)=>{
			ElMessage.success('操作成功！');
			state.markVisable = false;
			headerRef.value.submitQuery();
	});
	
}
function Addtag(){
	router.push({
		path:'/sys/tags',
		query:{
		  title:"产品标签",
		  path:'/sys/tags',
		}
	})
}

function loadData(params){
	state.queryParams=params;
	state.queryParams.sort=state.defaultSort.prop;
	state.queryParams.order=state.defaultSort.order;
	state.queryParams.mtype="product";
	globalTable.value.loadTable(params);
	
}
function loadTableData(params){
	materialApi.getMaterialList(params).then((res)=>{
		state.tableData.records = res.data.records
		state.tableData.total =res.data.total
	})
}
function editTags(rows){
	state.nowTagProRow=rows;
	getAllTags().then(res => {
		state.tagsList=res.data;
		//在通过id去找 选了哪些
		var arrs=[];
		materialApi.findMaterialTags({"mid":rows.id}).then((ress)=>{
			  if(ress.data && ress.data!=""){
				  var strs=ress.data.toString();
				  var list=strs.split(",");
				  list.forEach(function(item){
					  arrs.push(item);
				  });
				   state.tagsValue=arrs;
			  }else{
				   state.tagsValue=[];
			  }
		});
	});
	state.markVisable =true;
}

function openPartList(obj){
  drawer.value = true
  obj['partFlag'] = obj.partFlag ? 1 : 0;
  inventoryApi.getPartBySku(obj).then(res=>{
    currentSku.value = obj.sku
    partFlag.value = obj.partFlag
    partTableData.value = res.data.skuPartRelations
  })

}

function searchPartList(){
    let obj = {
      sku : currentSku.value,
      searchPartKeyword : searchPartKeyword.value,
      partFlag: partFlag.value
    }
  openPartList(obj)

}

function changeTags(tags){
		 if(tags){
			 var items="";
			  tags.forEach(function(item){
				  items+=(item[1]+",");
			  });
			  state.checkTags=items;
		 }else{
			 state.checkTags="";
		 }
}
function loadInventory(row){
	state.loading =true;
	inventoryApi.getInventoryByMaterial({"mid":row.id}).then((res)=>{
		state.inventoryList=res.data;
		state.loading =false
	});
}
function getWisePriceList(row){
	state.loading =true;
	materialApi.getWisePriceList({"mid":row.id}).then((res)=>{
		state.pricelist=res.data;
			state.loading =false
	});
}
function openPurchase(url){
	 window.open(url, '_blank');
}
function deleteInfo(row){
  ElMessageBox.confirm('确定停用SKU ?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        materialApi.deleteData({"ids":row.id}).then((res)=>{
          if(res.data){
            ElMessage.success('删除成功！');
            loadData(state.queryParams);
          }
        })
      })
      .catch(() => ElMessage.info('已取消删除'));

}

function removed(row){
  ElMessageBox.confirm('确定要下架商品 ?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    materialApi.putaway(row.id).then((res)=>{
      if(res.data){
        ElMessage.success('下架成功！');
        loadData(state.queryParams);
      }
    })
  }).catch(() => ElMessage.info('已取消下架'));

}

function putaway(row){
  ElMessageBox.confirm('确定要上架商品 ?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    materialApi.putaway(row.id).then((res)=>{
      if(res.data){
        ElMessage.success('上架成功！');
        loadData(state.queryParams);
      }
    })
  }).catch(() => ElMessage.info('已取消上架'));

}


   function handleRowClassName({row,rowindex}){
	   if(row.issfg=="0"){
	   		   return 'dandu';
	   } else if(row.issfg=="1"){
		      return 'zuhe';
	   }else if(row.issfg=="2"){
		   return 'daizu';
	   }
   }
function recoverRows(row){
		if(row.isDelete==true || row.isDelete==1){
			materialApi.recoverData({"id":row.id,"sku":row.sku}).then((res)=>{
				if(res.data){
					ElMessage.success(res.data);
					loadData(state.queryParams);
				}
			})
		}
}
function selectChange(selection) {
	 headerRef.value.selectRows=selection;
}

</script>
<style scoped >
  ::v-deep(.el-drawer__header){
    margin-bottom: 0 !important;
  }
	.el-dropdown-link .i-icon svg{vertical-align:text-top;}
	.tag-mr{margin-right:4px;margin-bottom:4px;display:inline-block}
	.sku .i-icon-copy{cursor:pointer;opacity: 0;}
	.el-table  tr:hover>td.el-table__cell .sku .i-icon-copy{opacity: 1;transition: opacity .4s; }
	.scoped-form .el-form-item--default{
		margin-bottom:0px;
	}
	.scoped-form .el-form-item__label{
		color: #999;
	}
	.footer-right{ 
		margin-top:16px;
		text-align: right;
	}
	.font-12{
		font-size:12px;
	}
	.el-table__row.daizu  td:last-child{
		background: url(@/assets/image/pages/material/chanpin_daizu.png) no-repeat top right !important;
		background-color: #fff!important;
	}
	
	.el-table__row.dandu  td:last-child{
		background: url(@/assets/image/pages/material/chanpin_dandu.png) no-repeat top right !important;
		background-color: #fff!important;
	}
	
	.el-table__row.zuhe td:last-child{
		background: url(@/assets/image/pages/material/chanpin_zuhe.png) no-repeat top right !important;
		background-color: #fff!important;
	}
	.dark .el-table__row.daizu  td:last-child{
		background: url(@/assets/image/pages/material/chanpin_daizu.png) no-repeat top right !important;
		background-color: #000!important;
	}
	
	.dark .el-table__row.dandu  td:last-child{
		background: url(@/assets/image/pages/material/chanpin_dandu.png) no-repeat top right !important;
		background-color: #000!important;
	}
	
	.dark .el-table__row.zuhe td:last-child{
		background: url(@/assets/image/pages/material/chanpin_zuhe.png) no-repeat top right !important;
		background-color: #000!important;
	}
	.el-table__row.el-table__row--striped.zuhe td:last-child {
		background: url(@/assets/image/pages/material/chanpin_zuhe.png) no-repeat top right !important;
	    background-color: var(--el-fill-color-lighter) !important;
	}
	.el-table__row.el-table__row--striped.dandu  td:last-child{
		background: url(@/assets/image/pages/material/chanpin_dandu.png) no-repeat top right !important;
		background-color: var(--el-fill-color-lighter) !important;
	}
	.el-table__row.el-table__row--striped.daizu  td:last-child{
		background: url(@/assets/image/pages/material/chanpin_daizu.png) no-repeat top right !important;
		background-color: var(--el-fill-color-lighter) !important;
	}
	.el-table__row.el-table__row--striped.hover-row.zuhe td:last-child, 
	.el-table__row.hover-row.zuhe td:last-child{
		background: url(@/assets/image/pages/material/chanpin_zuhe.png) no-repeat top right !important;
	    background-color: var(--el-table-row-hover-bg-color)!important;
	}
	.el-table__row.el-table__row--striped.hover-row.dandu  td:last-child,
	.el-table__row.hover-row.dandu  td:last-child
	{
		background: url(@/assets/image/pages/material/chanpin_dandu.png) no-repeat top right !important;
		background-color: var(--el-table-row-hover-bg-color)!important;
	}
	.el-table__row.el-table__row--striped.hover-row.daizu  td:last-child,
	.el-table__row.hover-row.daizu  td:last-child
	{
		background: url(@/assets/image/pages/material/chanpin_daizu.png) no-repeat top right !important;
		background-color: var(--el-table-row-hover-bg-color)!important;
	}
	
 
</style>

 
