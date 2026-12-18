<template>
	<div class="main-sty el-white-bg">
		<el-form ref="queryFormRef" :model="queryParams" :inline="true">
			<el-form-item label="模板名称" prop="tempName">
				<el-input v-model="queryParams.tempName" clearable placeholder="模板名称"/>
			</el-form-item>
			<el-form-item label="模板编码" prop="tempCode">
				<el-input v-model="queryParams.tempCode" clearable placeholder="模板编码"/>
			</el-form-item>
			<el-form-item label="条款内容" prop="termContent">
				<el-input v-model="queryParams.termContent" clearable placeholder="条款内容"/>
			</el-form-item>
			<el-form-item>
				<el-button type="primary" :icon="Search" @click="handleQuery">搜索</el-button>
				<el-button :icon="Refresh" @click="resetQuery">重置</el-button>
				<el-button v-hasPerm="'erp:purchase:contract:temp:add'" type="primary" class="im-but-one" @click="openDialog()">
					<plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
					<span>新增模板</span>
				</el-button>
			</el-form-item>
		</el-form>

		<div class="nested-table">
			<GlobalTable ref="globalTable" :tableData="tableData" height="calc(100vh - 220px)" @loadTable="loadTableData" style="width: 100%;">
				<template #field>
					<el-table-column type="selection" width="40"></el-table-column>
					<el-table-column label="模板信息" width="380">
						<template #default="scope">
							<div>模板名称: {{ scope.row.tempName }}</div>
							<div>模板编码: {{ scope.row.tempCode }}</div>
							<div>创建人: {{ scope.row.createName }}</div>
							<div>创建时间: {{ dateTimesFormat(scope.row.createTime) }}</div>
							<div v-if="scope.row.updateName">更新人: {{ scope.row.updateName }}</div>
							<div v-if="scope.row.updateTime">更新时间: {{ dateTimesFormat(scope.row.updateTime) }}</div>
						</template>
					</el-table-column>
					<el-table-column label="条款明细">
						<template #default="scope">
							<el-table :data="scope.row.contractTerms" size="small" border style="width: 100%;">
								<el-table-column prop="content" label="条款内容" min-width="400" show-overflow-tooltip></el-table-column>
								<el-table-column prop="createName" label="创建人" width="120"></el-table-column>
								<el-table-column label="创建时间" width="170">
									<template #default="{ row }">
										{{ dateTimesFormat(row.createTime) }}
									</template>
								</el-table-column>
								<el-table-column label="操作" width="90">
									<template #default="{ row }">
										<el-button v-hasPerm="'erp:purchase:contract:temp:term:del'" type="danger" link @click="removeTerm(scope.row, row)">删除</el-button>
									</template>
								</el-table-column>
							</el-table>
						</template>
					</el-table-column>
					<el-table-column label="操作" width="120" fixed="right">
						<template #default="scope">
							<el-space>
								<el-button v-hasPerm="'erp:purchase:contract:temp:edit'" type="primary" link @click="openDialog(scope.row)">编辑</el-button>
								<el-button v-hasPerm="'erp:purchase:contract:temp:del'" type="danger" link @click="removeTemp(scope.row)">删除</el-button>
							</el-space>
						</template>
					</el-table-column>
				</template>
			</GlobalTable>
		</div>

		<el-dialog
			v-model="dialogVisible"
			:title="formData.id ? '编辑模板' : '新增模板'"
			width="600px"
		>
			<el-form
				ref="dataFormRef"
				:model="formData"
				:rules="rules"
				label-width="100px"
			>
				<el-form-item label="模板名称" prop="tempName">
					<el-input v-model="formData.tempName" maxlength="64" placeholder="请输入模板名称"/>
				</el-form-item>
				<el-form-item label="模板编码" prop="tempCode">
					<el-input v-model="formData.tempCode" maxlength="64" placeholder="请输入模板编码"/>
				</el-form-item>
				<el-form-item label="合同条款" prop="termIds">
					<el-select v-model="formData.termIds" multiple filterable collapse-tags collapse-tags-tooltip placeholder="选择合同条款" style="width: 100%;">
						<el-option v-for="item in termOptions" :key="item.id" :label="item.content" :value="item.id"/>
					</el-select>
					<div v-if="formData.termIds && formData.termIds.length" class="selected-term-tags">
						<el-tag v-for="termId in formData.termIds" :key="termId" closable @close="removeSelectedTerm(termId)">
							{{ getTermContent(termId) }}
						</el-tag>
					</div>
				</el-form-item>
			</el-form>
			<template #footer>
				<span class="dialog-footer">
					<el-button type="primary" :loading="saveLoading" @click="submitForm">提 交</el-button>
					<el-button @click="dialogVisible = false">取 消</el-button>
				</span>
			</template>
		</el-dialog>
	</div>
</template>
<script>
	export default{ name:"合同条款模板" };
</script>
<script setup>
	import {Search, Refresh} from '@element-plus/icons-vue'
	import {Plus} from '@icon-park/vue-next';
	import {ref, reactive, onMounted} from 'vue'
	import {ElMessage, ElMessageBox, ElForm} from 'element-plus'
	import {dateTimesFormat} from '@/utils/index.js';
	import contractTempApi from '@/api/erp/purchase/contract/contractTempApi.js';
	import contractTermsApi from '@/api/erp/purchase/contract/contractTermsApi.js';

	const queryFormRef = ref(ElForm);
	const dataFormRef = ref(ElForm);
	let globalTable = ref()
	let dialogVisible = ref(false)
	let saveLoading = ref(false)
	let tableData = reactive({records: [], total: 0})
	let termOptions = ref([])
	let queryParams = reactive({
		tempName: '',
		tempCode: '',
		termContent: '',
	})
	let formData = ref({termIds: []})
	let rules = {
		tempName: [{required: true, message: '请输入模板名称', trigger: 'blur'}],
		tempCode: [{required: true, message: '请输入模板编码', trigger: 'blur'}],
		termIds: [{required: true, type: 'array', min: 1, message: '请选择合同条款', trigger: 'change'}],
	}

	onMounted(() => {
		handleQuery()
		loadTermOptions()
	})

	function handleQuery(){
		globalTable.value.loadTable(queryParams)
	}

	function resetQuery(){
		queryFormRef.value.resetFields()
		handleQuery()
	}

	function loadTableData(data){
		let params = {
			currentpage: data.currentpage,
			pagesize: data.pagesize,
			tempName: data.tempName,
			tempCode: data.tempCode,
			termContent: data.termContent,
		}
		contractTempApi.list(params).then(page => {
			tableData.records = page.records || []
			tableData.total = page.total || 0
		})
	}

	// 加载条款下拉选项（取全量条款）
	function loadTermOptions(){
		contractTermsApi.list({currentpage: 1, pagesize: 500}).then(page => {
			termOptions.value = page.records || []
		})
	}

	// 回显已选条款文本（条款已删除时兜底显示id）
	function getTermContent(termId){
		const term = termOptions.value.find(item => item.id === termId)
		return term ? term.content : termId
	}

	// 移除已选条款标签，与下拉联动
	function removeSelectedTerm(termId){
		formData.value.termIds = formData.value.termIds.filter(id => id !== termId)
	}

	function openDialog(row){
		if (row) {
			formData.value = {
				id: row.id,
				tempName: row.tempName,
				tempCode: row.tempCode,
				termIds: (row.contractTerms || []).map(item => item.id),
			}
		} else {
			formData.value = {termIds: []}
		}
		dialogVisible.value = true
	}

	function submitForm(){
		dataFormRef.value.validate((isValid) => {
			if (isValid) {
				saveLoading.value = true
				contractTempApi.save(formData.value).then(() => {
					ElMessage.success('操作成功')
					dialogVisible.value = false
					handleQuery()
				}).finally(() => {
					saveLoading.value = false
				})
			}
		})
	}

	function removeTemp(row){
		ElMessageBox.confirm(
			'确定要删除该模板吗',
			'删除模板',
			{
				confirmButtonText: '确认',
				cancelButtonText: '取消',
				type: 'warning',
			}
		)
			.then(() => {
				contractTempApi.deleteData(row.id).then((data) => {
					ElMessage.success('删除成功')
					handleQuery()
				})
			})
			.catch(() => {
				ElMessage.info('取消删除')
			})
	}

	// 删除模板下的单个条款
	function removeTerm(tempRow, termRow){
		ElMessageBox.confirm(
			'确定要从该模板下删除此条款吗',
			'删除条款',
			{
				confirmButtonText: '确认',
				cancelButtonText: '取消',
				type: 'warning',
			}
		)
			.then(() => {
				contractTempApi.removeTerm({tempId: tempRow.id, termId: termRow.id}).then(() => {
					ElMessage.success('删除成功')
					handleQuery()
				})
			})
			.catch(() => {
				ElMessage.info('取消删除')
			})
	}
</script>

<style scoped="scoped">
	.main-sty{
		margin: 5px;
	}
	.nested-table{
		padding: 5px;
	}
	.el-form--inline .el-form-item{
		margin-right: 8px;
	}
	/* 已选条款回显：与下拉框左对齐，长条款自动独占一行并换行展示 */
	.selected-term-tags{
		width: 100%;
		margin: 2px 0 0;
	}
	.selected-term-tags .el-tag{
		height: auto;
		min-height: 24px;
		white-space: normal;
		word-break: break-all;
		margin-right: 8px;
		margin-bottom: 4px;
	}
</style>
