<template>
	<div class="main-sty">
		<div class="con-header">
			<el-row>
				<el-space>
					<el-button v-hasPerm="'erp:purchase:contract:term:add'" type="primary" class="im-but-one" @click.stop="addTerm">
						<plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
						<span>新增条款</span>
					</el-button>
					<el-input v-model="queryForm.search" @input="loadTable" clearable placeholder="条款内容" style="width: 250px;" class="input-with-select">
						<template #append>
							<el-button @click="loadTable">
								<el-icon class="ic-cen font-medium">
									<search/>
								</el-icon>
							</el-button>
						</template>
					</el-input>
				</el-space>
			</el-row>
		</div>
		<div class="con-body">
			<GlobalTable ref="globalTable" :tableData="tableData" height="calc(100vh - 198px)" @loadTable="loadTableData" style="width: 100%;">
				<template #field>
					<el-table-column type="selection" width="50"></el-table-column>
					<el-table-column label="条款内容" prop="content" show-overflow-tooltip></el-table-column>
					<el-table-column label="创建人" prop="createName" ></el-table-column>
					<el-table-column label="创建时间" prop="createTime" >
						<template #default="scope">
							{{dateTimesFormat(scope.row.createTime)}}
						</template>
					</el-table-column>
					<el-table-column label="操作" width="140" fixed="right">
						<template #default="scope">
							<el-space>
								<el-button @click="editTerm(scope.row)" v-hasPerm="'erp:purchase:contract:term:edit'" type="primary" link>编辑</el-button>
								<el-button @click="removeTerm(scope.row)" v-hasPerm="'erp:purchase:contract:term:del'" type="danger" link>删除</el-button>
							</el-space>
						</template>
					</el-table-column>
				</template>
			</GlobalTable>
		</div>
	</div>

	<el-dialog
		v-model="dialogVisible"
		:title="formData.id ? '编辑条款' : '新增条款'"
		width="600px"
	>
		<el-form
			ref="dataFormRef"
			:model="formData"
			:rules="rules"
			label-width="100px"
		>
			<el-form-item label="条款内容" prop="content">
				<el-input v-model="formData.content" type="textarea" :rows="6" maxlength="1000" show-word-limit placeholder="请输入条款内容"/>
			</el-form-item>
		</el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button type="primary" :loading="saveLoading" @click="submitForm">提 交</el-button>
				<el-button @click="dialogVisible = false">取 消</el-button>
			</span>
		</template>
	</el-dialog>
</template>
<script>
	export default{ name:"合同条款" };
</script>
<script setup>
	import {Search} from '@element-plus/icons-vue'
	import {Plus} from '@icon-park/vue-next';
	import {ref, reactive, onMounted} from 'vue'
	import {ElMessage, ElMessageBox, ElForm} from 'element-plus'
	import {dateTimesFormat} from '@/utils/index.js';
	import contractTermsApi from '@/api/erp/purchase/contract/contractTermsApi.js';

	let globalTable = ref()
	const dataFormRef = ref(ElForm);
	let dialogVisible = ref(false)
	let saveLoading = ref(false)
	let tableData = reactive({records: [], total: 0})
	let formData = ref({})
	let queryForm = reactive({
		search: '',
	})
	let rules = {
		content: [{required: true, message: '请输入条款内容', trigger: 'blur'}],
	}

	onMounted(() => {
		loadTable()
	})

	function addTerm(){
		formData.value = {}
		dialogVisible.value = true
	}

	function editTerm(row){
		formData.value = {...row}
		dialogVisible.value = true
	}

	function loadTable(){
		globalTable.value.loadTable(queryForm)
	}

	function loadTableData(data){
		let params = {
			currentpage: data.currentpage,
			pagesize: data.pagesize,
			search: data.search,
		}
		contractTermsApi.list(params).then(page => {
			tableData.records = page.records || []
			tableData.total = page.total || 0
		})
	}

	function submitForm(){
		dataFormRef.value.validate((isValid) => {
			if (isValid) {
				saveLoading.value = true
				contractTermsApi.save(formData.value).then(() => {
					ElMessage.success('操作成功')
					dialogVisible.value = false
					loadTable()
				}).finally(() => {
					saveLoading.value = false
				})
			}
		})
	}

	function removeTerm(row){
		ElMessageBox.confirm(
			'确定要删除该条条款信息吗',
			'删除条款',
			{
				confirmButtonText: '确认',
				cancelButtonText: '取消',
				type: 'warning',
			}
		)
			.then(() => {
				contractTermsApi.deleteData(row.id).then(() => {
					ElMessage.success('删除成功')
					loadTable()
				})
			})
			.catch(() => {
				ElMessage.info('取消删除')
			})
	}
</script>
