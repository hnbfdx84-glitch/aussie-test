<template>
	<div class="main-sty">
		<div class="con-header">
			<el-row>
		<el-space>
			<el-button v-hasPerm="'sys:line:add'" type="primary" class="im-but-one" @click.stop="addSupplier">
			  <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
			  <span>添加产品线</span>
			</el-button>
		<el-input  v-model="queryForm.search" @input="loadTable" clearable placeholder="产品线名称、编号" style="width: 230px;" class="input-with-select" >
		   <template #append>
		     <el-button @click="loadTable" >
		        <el-icon class="ic-cen font-medium">
		         <search/>
		      </el-icon>
		     </el-button>
		   </template>
		 </el-input>
		<el-input v-model="queryForm.supplierCode" clearable placeholder="供应商代号" style="width: 140px;" @keyup.enter="loadTable" @clear="loadTable"/>
		<el-input v-model="queryForm.supplierName" clearable placeholder="供应商名称" style="width: 140px;" @keyup.enter="loadTable" @clear="loadTable"/>
		<el-select v-model="queryForm.purchaserIds" placeholder="采购负责人" clearable filterable multiple style="width: 150px" @change="loadTable">
			<el-option v-for="item in state.userList" :key="item.id" :label="item.account" :value="item.id"/>
		</el-select>
		<el-select v-model="queryForm.purchasingAssistantIds" placeholder="采购助理" clearable filterable multiple style="width: 150px" @change="loadTable">
			<el-option v-for="item in state.userList" :key="item.id" :label="item.account" :value="item.id"/>
		</el-select>
		<el-button @click="loadTable">查询</el-button>
		<el-button @click="resetQuery">重置</el-button>
		<el-button type="warning" plain @click="openBatchAssign" v-hasPerm="'erp:line:auth'" >批量分配权限</el-button>
		<el-button type="primary" plain :loading="state.exportPermLoading" @click="exportPermission" v-hasPerm="'erp:line:auth'">导出权限</el-button>
		 </el-space>
		 </el-row>
		 </div>
		 <div class="con-body">
			 <Table ref="tableRef" :customerList="state.customerList" :userList="state.userList" @handleEdit="handleEdit"/>
		 </div>
	</div>
	<UploadDialog ref="batchAssignDialogRef" @upload="handleBatchAssignUpload"></UploadDialog>
</template>
<script>
    export default{ name:"产品线" };
</script>
<script setup>
	import {Search,ArrowDown,UploadFilled} from '@element-plus/icons-vue'
	import {Plus,} from '@icon-park/vue-next';
	import { ref,reactive,onMounted,toRefs} from 'vue'
	import Table from "./components/table.vue"
	import { ElMessage, ElMessageBox } from 'element-plus'
	import customerApi from '@/api/erp/material/customerApi.js';
	import downloadTemplateFileApi from '@/api/erp/common/downloadTemplateFileApi.js';
	import {selectDeptUserList, selectList} from "@/api/sys/admin/user";
	import UploadDialog from "@/components/Upload/uploadDialog.vue";
	import downloadFile from "@/utils/download-handler";

  import lineAp from '@/api/erp/line/line'


	let tableRef =ref()
	const batchAssignDialogRef = ref()
	let headers=ref({"Content-Type": "multipart/form-data" });
	let state=reactive({
    addProductLineLoading:false,
		uploadVisible:false,
		myfile:null,
    exportPermLoading:false,
    queryForm: {
      search:'',
      customerId:"",
      supplierCode:'',
      supplierName:'',
      purchaserIds: [],
      purchasingAssistantIds: []
    },
    customerList: [],
    userList: []
	})
	let{uploadVisible,searchKeywords,myfile,queryForm}=toRefs(state)

  function customerSelectList(){
    customerApi.listAll().then(res=>{
      state.customerList = res.data
    })
  }

	onMounted(()=>{
		loadTable();
    loadUserOptions();
    // customerSelectList();
    // selectListPage()
	})

  // 采购负责人/采购助理下拉（优先采购部用户，取不到时退回全部用户）
  function loadUserOptions(){
    selectDeptUserList({deptType: 'PURCHASE_DEPT'}).then(res=>{
      state.userList = res.data || []
      if (state.userList.length === 0) {
        loadAllUserOptions()
      }
    }).catch(() => {
      loadAllUserOptions()
    })
  }
  function loadAllUserOptions(){
    selectList({}).then(res=>{
      state.userList = res.data || []
    })
  }
	function addSupplier(){
		tableRef.value.state.formData={};
		tableRef.value.state.formData.id = undefined;
		tableRef.value.state.dialogVisible=true;
    tableRef.value.initDeptUserList({deptType:"PURCHASE_DEPT"})
	}

  function customerChange(){
    tableRef.value.loadData(state.queryForm)
  }
	function handleEdit(row){
		addSupplier()
	}
	function uploadFile(){
		state.uploadVisible = true
	}
	function loadTable(){
		tableRef.value.loadData(state.queryForm)
	}
	// 重置查询条件
	function resetQuery(){
		state.queryForm.search = ''
		state.queryForm.supplierCode = ''
		state.queryForm.supplierName = ''
		state.queryForm.purchaserIds = []
		state.queryForm.purchasingAssistantIds = []
		loadTable()
	}
	function download(){
		customerApi.downloadCustomerList();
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
								 tableRef.value.loadData(state.searchKeywords);
							 }else{
								 ElMessage.error('批量删除失败');
							 }
						});	
						 
			     
			   })
		}else{
			ElMessage.error('请选择供应商');
		}
	}
	function downloadTemp(){
		downloadTemplateFileApi.downExcelTemp({"ftype":'CustomerInfo'});
	}
	function openBatchAssign(){
		batchAssignDialogRef.value.show({
			title: '批量分配权限',
			template: 'batch_assign_line_perm_tmp',
			tips: '模板列：产品线、采购负责人、采购助理、产线分配(多个以，分割)。校验失败将导出错误Excel。'
		});
	}
	function handleBatchAssignUpload(formDatas){
		batchAssignDialogRef.value.loading();
		lineAp.batchAssignPermission(formDatas).then(res=>{
			if (res && res.headers && res.headers.flag === "error") {
				ElMessage.error("上传有误,详情请看Excel附件 ！");
				downloadFile.downloadError(res.data, "errorinfo.xlsx");
			} else {
				ElMessage.success("批量分配成功！");
				loadTable();
			}
			batchAssignDialogRef.value.hide();
		}).catch(()=>{
			ElMessage.error("批量分配失败！");
			batchAssignDialogRef.value.hide();
		});
	}
	function exportPermission(){
		const selectRows = tableRef.value?.state?.selectRows || [];
		// 有勾选按勾选导出；无勾选按当前查询条件导出
		const params = selectRows.length > 0
			? { ids: selectRows.map(item => item.id).filter(id => id != null) }
			: {...state.queryForm};
		state.exportPermLoading = true;
		lineAp.exportPermission(params).then(res=>{
			const blob = (res && res.headers) ? res.data : res;
			downloadFile.downloadSuccess(blob, "产品线权限.xlsx");
		}).catch(()=>{
			ElMessage.error("导出失败");
		}).finally(()=>{
			state.exportPermLoading = false;
		});
	}
</script>

<style scoped="scoped">
	.font-large{
		font-size:48px;
		color: var(--el-color-info);
	}
</style>
