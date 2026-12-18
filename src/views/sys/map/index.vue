<template>
	<div class="main-sty">
		<div class="con-header">
			<el-row>
		<el-space>
			<el-button  type="primary" class="im-but-one" @click.stop="addSkuMap">
			  <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
			  <span>增加SKU映射</span>
			</el-button>
      <el-select v-model="queryForm.lineList" clearable multiple filterable placeholder="产品线">
        <el-option v-for="(item) in state.lineList" :label="item.lineName" :value="item.lineId"></el-option>
      </el-select>
      <el-input  v-model="queryForm.searchMainSku" clearable placeholder="主SKU" />
      <el-input  v-model="queryForm.searchSku"  clearable placeholder="SKU" style="width: 250px;" class="input-with-select" >
		   <template #append>
		     <el-button @click="loadTable" >
		        <el-icon class="ic-cen font-medium">
		         <search/>
		      </el-icon>
		     </el-button>
		   </template>
		 </el-input>
      <el-button type="danger" :disabled="!hasSelected" :loading="deleteLoading" @click="removes">删除</el-button>
      <el-button :icon="Upload" @click.stop="openImportDialog('create')">导入新增</el-button>
      <el-button :icon="Upload" @click.stop="openImportDialog('update')">导入更新</el-button>
		 </el-space>
		 </el-row>
		 </div>
		 <div class="con-body">
			 <Table ref="tableRef" @initLine="initLine" :customerList="state.customerList" @handleEdit="handleEdit" @selectionChange="onSelectionChange"/>
		 </div>
	</div>
	<UploadDialog ref="uploadDialogRef" @upload="handleImportSkuMap"/>
</template>
<script>
    export default{ name:"产品线" };
</script>
<script setup>
	import {Search, Upload} from '@element-plus/icons-vue'
	import {Plus,} from '@icon-park/vue-next';
	import { ref,reactive,onMounted,toRefs} from 'vue'
	import Table from "./components/table.vue"
	import { ElMessage, ElMessageBox } from 'element-plus'
	import UploadDialog from "@/components/Upload/uploadDialog.vue";
	import downloadFile from "@/utils/download-handler";
	import {deleteSkuMapBatch, importSkuMapCreate, importSkuMapUpdate, SKU_MAP_IMPORT_TEMPLATE_URL} from '@/api/erp/skumap'

	let tableRef =ref()
	let uploadDialogRef = ref()
	let deleteLoading = ref(false)
	let hasSelected = ref(false)
	const importMode = ref('create')
	let state=reactive({
    addProductLineLoading:false,
    lineList: [],
    queryForm: {
      search:'',
      customerId:"",
    },
    customerList: []
	})
	let{queryForm}=toRefs(state)

	function onSelectionChange(rows){
		hasSelected.value = !!(rows && rows.length)
	}

	onMounted(()=>{
		loadTable();
	})

  function addSkuMap(){
    tableRef.value.openAddDialog()
  }

  function initLine(lineList){
     state.lineList = lineList
  }

	function handleEdit(row){
		tableRef.value.editSkuMap(row)
	}

	function loadTable(){
		tableRef.value.loadData(state.queryForm)
	}

	function openImportDialog(mode){
		importMode.value = mode === 'update' ? 'update' : 'create'
		uploadDialogRef.value.show({
			title: importMode.value === 'update' ? '导入更新SKU映射' : '导入新增SKU映射',
			tips: '请先下载模板，按模板填写产品线、型号、颜色、产品配置、组合SKU、仓库SKU、数量后上传（型号/颜色非必填）',
			template: 'purchase_sku_map_tmp',
		})
	}

	function handleImportSkuMap(FormData){
		uploadDialogRef.value.loading()
		const api = importMode.value === 'update' ? importSkuMapUpdate : importSkuMapCreate
		api(FormData).then(res=>{
			if(res && res.headers && res.headers.flag === 'error'){
				ElMessage.error('上传有误,详情请看Excel附件！')
				downloadFile.downloadError(res.data, 'SKU映射导入错误列表.xlsx')
			}else{
				ElMessage.success('导入成功')
			}
			uploadDialogRef.value.hide()
			loadTable()
		}).catch(()=>{
			uploadDialogRef.value.hide()
		})
	}

	//批量删除
	function removes(){
		const selectRows = (tableRef.value && tableRef.value.state && tableRef.value.state.selectRows) || []
		if (!selectRows.length) {
			ElMessage.error('请勾选需要删除的SKU映射');
			return
		}
		ElMessageBox.confirm(
			`确定要删除勾选的 ${selectRows.length} 条SKU映射吗？`,
			'删除SKU映射',
			{
				confirmButtonText: '确认',
				cancelButtonText: '取消',
				type: 'warning',
			}
		).then(() => {
			const ids = selectRows.map(item => item.id).filter(Boolean)
			deleteLoading.value = true
			return deleteSkuMapBatch(ids)
		}).then(() => {
			ElMessage.success('删除成功');
			hasSelected.value = false
			loadTable();
		}).catch((e) => {
			if (e === 'cancel' || e === 'close') {
				ElMessage.info('取消删除');
			}
			// 业务失败提示已由 request 拦截器统一弹出，这里不再重复提示
		}).finally(() => {
			deleteLoading.value = false
		})
	}
</script>

<style scoped="scoped">
	.font-large{
		font-size:48px;
		color: var(--el-color-info);
	}
</style>
