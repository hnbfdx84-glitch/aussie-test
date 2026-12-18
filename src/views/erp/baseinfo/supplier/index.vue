<template>
	<div class="main-sty supplier-page">
		<div class="con-header">
			<div class="supplier-toolbar">
				<div class="supplier-toolbar__actions">
					<el-button type="primary" v-hasPerm="'sys:supplier:add'" class="im-but-one" @click.stop="addSupplier">
						<plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
						<span>添加供应商</span>
					</el-button>
					<el-button @click.stop="openImportDialog('create')">导入新增</el-button>
					<el-button @click.stop="openImportDialog('update')">导入更新</el-button>
				</div>
				<el-form class="supplier-query" :inline="true" @submit.prevent>
					<el-form-item label="中文名">
						<el-input
							v-model="state.queryParams.supplierNameCn"
							clearable
							placeholder="供应商中文名"
							@keyup.enter="loadTable"
						/>
					</el-form-item>
					<el-form-item label="英文名">
						<el-input
							v-model="state.queryParams.supplierNameEn"
							clearable
							placeholder="供应商英文名"
							@keyup.enter="loadTable"
						/>
					</el-form-item>
					<el-form-item label="产品线">
						<el-select
							v-model="state.queryParams.lineIdList"
							placeholder="全部"
							clearable
							multiple
							filterable
							collapse-tags
							collapse-tags-tooltip
						>
							<el-option v-for="item in state.lineList" :key="item.id" :label="item.lineName" :value="item.id"/>
						</el-select>
					</el-form-item>
					<el-form-item label="采购">
						<el-select
							v-model="state.queryParams.purchaseIdList"
							placeholder="全部"
							clearable
							multiple
							filterable
							collapse-tags
							collapse-tags-tooltip
						>
							<el-option v-for="item in state.purchaserList" :key="item.id" :label="item.account" :value="item.id"/>
						</el-select>
					</el-form-item>
					<el-form-item class="supplier-query__actions">
						<el-button type="primary" @click.stop="loadTable">查询</el-button>
						<el-button @click.stop="resetQuery">重置</el-button>
					</el-form-item>
				</el-form>
			</div>
		</div>
		<div class="con-body">
			<Table ref="tableRef" @handleEdit="handleEdit"/>
		</div>
	</div>
	<UploadDialog ref="uploadDialogRef" @upload="handleImportSupplier"/>
</template>
<script>
    export default{ name:"供应商" };
</script>
<script setup>
	import {Plus,} from '@icon-park/vue-next';
	import { ref,reactive,onMounted} from 'vue'
	import Table from "./components/table.vue"
	import { ElMessage, ElMessageBox } from 'element-plus'
	import customerApi from '@/api/erp/material/customerApi.js';
	import UploadDialog from "@/components/Upload/uploadDialog.vue";
	import downloadFile from "@/utils/download-handler";
	import lineApi from '@/api/erp/line/line.js';
	import {selectDeptUserList} from "@/api/sys/admin/user";
	let tableRef =ref()
	let uploadDialogRef =ref()
	let state=reactive({
		queryParams:{
			supplierNameCn:'',
			supplierNameEn:'',
      lineIdList:[],
      purchaseIdList:[]
		},
		lineList:[],
		purchaserList:[],
	})
	onMounted(()=>{
		loadLineOptions();
		loadPurchaserOptions();
		loadTable();
	})
	function addSupplier(){
		tableRef.value.openAddDialog();
	}
	function handleEdit(row){
		addSupplier()
	}
	function loadTable(){
		tableRef.value.loadData({...state.queryParams})
	}
	function resetQuery(){
		state.queryParams.supplierNameCn=''
		state.queryParams.supplierNameEn=''
		state.queryParams.lineIdList=[]
		state.queryParams.purchaseIdList=[]
		loadTable()
	}
	// 加载产品线下拉选项
	function loadLineOptions(){
		lineApi.selectLineList({}).then(res=>{
			state.lineList = res.data || []
		})
	}
	// 加载采购（用户）下拉选项
	function loadPurchaserOptions(){
		selectDeptUserList({}).then(res=>{
			state.purchaserList = res.data || []
		})
	}
	function download(){
		customerApi.downloadCustomerList();
	}

	// 当前导入模式：create=新增 / update=更新
	const importMode = ref('create')

	// 打开供应商导入弹窗（项目通用上传组件，模板下载走前端静态文件）
	function openImportDialog(mode){
		importMode.value = mode === 'update' ? 'update' : 'create'
		uploadDialogRef.value.show({
			title: importMode.value === 'update' ? '导入更新供应商' : '导入新增供应商',
			tips: '请先下载模板，按模板列填写供应商信息后上传',
			template: 'import_supplier_tmp'
		})
	}

	// 上传导入：按模式调用新增/更新接口；后端校验不通过时返回Excel错误文件（响应头 flag=error）
	function handleImportSupplier(FormData){
		uploadDialogRef.value.loading()
		const api = importMode.value === 'update'
			? customerApi.importSupplierUpdate
			: customerApi.importSupplierCreate
		api(FormData).then(res=>{
			if(res && res.headers && res.headers.flag === 'error'){
				ElMessage.error('上传有误,详情请看Excel附件！')
				downloadFile.downloadError(res.data, '供应商导入错误列表.xlsx')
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
		if(tableRef.value.state.selectRows.length>0){
			var ids="";
			tableRef.value.state.selectRows.forEach(function(item){
				ids+=(item.id+",");
			});
			ElMessageBox.confirm(
			   '确定要批量删除勾选的供应商信息吗',
			   '删除供应商',
			   {
			     confirmButtonText: '确认',
			     cancelButtonText: '取消',
			     type: 'warning',
			   }
			 )
			   .then(() => {
						customerApi.deletecust({"ids":ids}).then((res)=>{
							 if(res.data=="OK"){
								 ElMessage.success( '批量删除成功');
								 loadTable();
							 }else{
								 ElMessage.error('批量删除失败');
							 }
						});	
						 
			     
			   })
		}else{
			ElMessage.error('请选择供应商');
		}
	}
</script>

<style scoped>
.con-header {
  margin-bottom: 15px;
}
.supplier-toolbar {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	gap: 0 8px;
}
.supplier-toolbar__actions {
	display: flex;
	align-items: center;
	gap: 8px;
	flex-shrink: 0;
	height: 32px;
}
.supplier-toolbar__actions :deep(.el-button + .el-button) {
	margin-left: 0;
}
.supplier-query {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
}
.supplier-query.el-form--inline :deep(.el-form-item) {
	margin-right: 12px;
	margin-bottom: 8px;
}
.supplier-query :deep(.el-form-item__label) {
	padding-right: 8px;
	color: var(--el-text-color-regular);
}
.supplier-query :deep(.el-input),
.supplier-query :deep(.el-select) {
	width: 168px;
}
.supplier-query__actions {
	margin-right: 0 !important;
}
.supplier-page.main-sty {
	display: flex;
	flex-direction: column;
	height: calc(100% - 32px);
	min-height: 0 !important;
	overflow: hidden;
}
.supplier-page .con-body {
	flex: 1;
	min-height: 0;
	overflow: hidden;
	display: flex;
	flex-direction: column;
}
</style>
