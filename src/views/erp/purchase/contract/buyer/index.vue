<template>
	<div class="main-sty">
		<div class="con-header">
			<el-row>
				<el-space>
					<el-button type="primary" class="im-but-one" @click.stop="addBuyer">
						<plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
						<span>新增买方</span>
					</el-button>
					<el-input v-model="queryForm.search" clearable placeholder="公司名称" style="width: 250px;" class="input-with-select" @keyup.enter="loadTable">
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
					<el-table-column label="公司名称" prop="companyName" min-width="200" show-overflow-tooltip></el-table-column>
					<el-table-column label="公司地址" prop="companyAddr" min-width="260" show-overflow-tooltip></el-table-column>
					<el-table-column label="进口国家" min-width="200" show-overflow-tooltip>
						<template #default="scope">
							{{ formatCountryNames(scope.row.buyerInfoCountryRelationList) }}
						</template>
					</el-table-column>
					<el-table-column label="是否启用" prop="enableFlag" width="100">
						<template #default="scope">
							<span>{{ scope.row.enableFlag === 1 || scope.row.enableFlag === true ? '是' : '否' }}</span>
						</template>
					</el-table-column>
					<el-table-column label="创建人" prop="createName" width="120"></el-table-column>
					<el-table-column label="创建时间" prop="createTime" width="180">
						<template #default="scope">
							{{dateTimesFormat(scope.row.createTime)}}
						</template>
					</el-table-column>
					<el-table-column label="操作" width="140" fixed="right">
						<template #default="scope">
							<el-space>
								<el-button @click="editBuyer(scope.row)" type="primary" link>编辑</el-button>
								<el-button @click="removeBuyer(scope.row)" type="danger" link>删除</el-button>
							</el-space>
						</template>
					</el-table-column>
				</template>
			</GlobalTable>
		</div>
	</div>

	<el-dialog
		v-model="dialogVisible"
		:title="formData.id ? '编辑买方' : '新增买方'"
		width="600px"
		@closed="resetForm"
	>
		<el-form
			ref="dataFormRef"
			:model="formData"
			:rules="rules"
			label-width="100px"
		>
			<el-form-item label="公司名称" prop="companyName">
				<el-input v-model="formData.companyName" maxlength="200" clearable placeholder="请输入公司名称"/>
			</el-form-item>
			<el-form-item label="公司地址" prop="companyAddr">
				<el-input v-model="formData.companyAddr" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="请输入公司地址"/>
			</el-form-item>
			<el-form-item label="进口国家" prop="countryList">
				<el-select
					v-model="formData.countryList"
					multiple
					filterable
					clearable
					collapse-tags
					collapse-tags-tooltip
					placeholder="请选择进口国家"
					style="width: 100%"
				>
					<el-option
						v-for="item in countryList"
						:key="item.code"
						:label="item.name"
						:value="item.code"
					/>
				</el-select>
			</el-form-item>
			<el-form-item label="是否启用" prop="enableFlag">
				<el-switch
					v-model="formData.enableFlag"
					:active-value="1"
					:inactive-value="0"
					active-text="启用"
					inactive-text="禁用"
				/>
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
	export default{ name:"买方资料" };
</script>
<script setup>
	import {Search} from '@element-plus/icons-vue'
	import {Plus} from '@icon-park/vue-next';
	import {ref, reactive, onMounted, nextTick} from 'vue'
	import {ElMessage, ElMessageBox, ElForm} from 'element-plus'
	import {dateTimesFormat} from '@/utils/index.js';
	import buyerApi from '@/api/erp/purchase/contract/buyerApi.js';
	import orderRuleApi from '@/api/erp/order/orderRuleApi.js';

	let globalTable = ref()
	const dataFormRef = ref(ElForm);
	let dialogVisible = ref(false)
	let saveLoading = ref(false)
	let tableData = reactive({records: [], total: 0})
	let formData = ref({})
	let countryList = ref([])
	let queryForm = reactive({
		search: '',
	})
	let rules = {
		companyName: [{required: true, message: '请输入公司名称', trigger: 'blur'}],
		companyAddr: [{required: true, message: '请输入公司地址', trigger: 'blur'}],
		enableFlag: [{required: true, message: '请选择是否启用', trigger: 'change'}],
	}

	onMounted(() => {
		loadCountryList()
		loadTable()
	})

	function loadCountryList(){
		orderRuleApi.getCountryList().then(res => {
			if (res.code === '200' || res.code === '201') {
				countryList.value = res.data || []
			}
		}).catch(() => {
			countryList.value = []
		})
	}

	function formatCountryNames(relationList){
		if (!Array.isArray(relationList) || !relationList.length) {
			return ''
		}
		return relationList.map(item => {
			const code = item && item.country
			const matched = countryList.value.find(c => c.code === code)
			return (matched && matched.name) || code || ''
		}).filter(Boolean).join('、')
	}

	function resetForm(){
		formData.value = {}
		nextTick(() => {
			dataFormRef.value && dataFormRef.value.clearValidate()
		})
	}

	function addBuyer(){
		formData.value = {
			companyName: '',
			companyAddr: '',
			countryList: [],
			enableFlag: 1,
		}
		dialogVisible.value = true
		nextTick(() => {
			dataFormRef.value && dataFormRef.value.clearValidate()
		})
	}

	function editBuyer(row){
		const relationList = (row && row.buyerInfoCountryRelationList) || []
		formData.value = {
			...row,
			enableFlag: row.enableFlag === true || row.enableFlag === 1 ? 1 : 0,
			countryList: relationList.map(item => item.country).filter(Boolean),
		}
		dialogVisible.value = true
		nextTick(() => {
			dataFormRef.value && dataFormRef.value.clearValidate()
		})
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
		buyerApi.list(params).then(page => {
			tableData.records = (page && page.records) || []
			tableData.total = (page && page.total) || 0
		}).catch((e) => {
			tableData.records = []
			tableData.total = 0
			ElMessage.error((e && (e.msg || e.message)) || '查询失败')
		})
	}

	function submitForm(){
		dataFormRef.value.validate((isValid) => {
			if (isValid) {
				saveLoading.value = true
				const selectedCountries = Array.isArray(formData.value.countryList) ? formData.value.countryList : []
				const payload = {
					...formData.value,
					buyerInfoCountryRelationList: selectedCountries.map(code => ({country: code})),
				}
				delete payload.countryList
				buyerApi.save(payload).then(() => {
					ElMessage.success('操作成功')
					dialogVisible.value = false
					loadTable()
				}).catch((e) => {
					// ElMessage.error((e && (e.msg || e.message)) || '保存失败')
				}).finally(() => {
					saveLoading.value = false
				})
			}
		})
	}

	function removeBuyer(row){
		ElMessageBox.confirm(
			'确定要删除该条买方资料吗',
			'删除买方',
			{
				confirmButtonText: '确认',
				cancelButtonText: '取消',
				type: 'warning',
			}
		)
			.then(() => buyerApi.deleteData(row.id))
			.then(() => {
				ElMessage.success('删除成功')
				loadTable()
			})
			.catch((e) => {
				if (e === 'cancel' || e === 'close') {
					ElMessage.info('取消删除')
					return
				}
				ElMessage.error((e && (e.msg || e.message)) || '删除失败')
			})
	}
</script>
