<template>
	<div class="app-container">
		<el-row :gutter="10">
			<el-col :span="24" :xs="24">
				<el-card shadow="always">
					<el-row>
						<el-space>
							<!-- 平台选择 -->
							<el-select v-model="queryParams.platformId" placeholder="选择平台" style="width: 200px"
								clearable filterable @change="handleQuery">
								<el-option v-for="item in state.platformList" :key="item.platformName"
									:label="item.platformName" :value="item.platformId" />
							</el-select>

							<!-- 状态选择 -->
							<el-select v-model="queryParams.status" placeholder="选择状态" style="width: 150px" clearable
								@change="handleQuery">
								<el-option label="启用" :value="1" />
								<el-option label="禁用" :value="0" />
							</el-select>

							<!-- 店铺名称搜索 -->
							<el-input v-model="queryParams.shopName" clearable placeholder="请输入店铺名称/别名"
								style="width: 250px" @keyup.enter="handleQuery" />

							<!-- 搜索按钮 -->
							<el-button type="primary" @click="handleQuery" :icon="Search">
								搜索
							</el-button>

							<!-- 重置按钮 -->
							<el-button @click="handleReset" :icon="Refresh">
								重置
							</el-button>

							<!-- 添加店铺按钮 -->
							<el-button type="primary" @click="handleAdd" class="im-but-one">
								<Plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
								<span>添加店铺</span>
							</el-button>
						</el-space>
					</el-row>

					<!-- 表格 -->
					<div class="nested-table">
						<GlobalTable ref="globalTable" height="calc(100vh - 213px)" :tableData="tableData"
							@loadTable="loadTableData" border style="width: 100%;margin-top:16px;"
							@selectionChange="handleSelectionChange" :size="50">
							<template #field>
								<el-table-column prop="shopName" label="店铺名称" width="160" />
								<el-table-column prop="shopAlias" label="店铺别名" width="160" />
								<el-table-column prop="buyerId" label="店铺编码" width="160" />
								<el-table-column prop="platformName" label="所属平台" width="160" />
								<el-table-column prop="site" label="站点" width="160" />
								<el-table-column prop="status" label="状态" width="100" align="center">
									<template #default="scope">
										<el-tag :type="scope.row.status == true ? 'success' : 'danger'">
											{{ scope.row.status || scope.row.status == true ? '启用' : '禁用' }}
										</el-tag>
									</template>
								</el-table-column>
								<el-table-column prop="createTime" label="创建时间" width="180">
									<template #default="scope">
										{{ dateTimesFormat(scope.row.createTime) }}
									</template>
								</el-table-column>
								<el-table-column prop="operate" label="操作" width="180">
									<template #default="scope">
										<el-button type="primary" size="small"
											@click="handleUpdate(scope.$index, scope.row)">编辑</el-button>
										<el-popconfirm confirm-button-text="确定" cancel-button-text="取消"
											icon-color="#626AEF" title="是否要删除当前记录?"
											@confirm="confirmEvent(scope.$index, scope.row)" @cancel="cancelEvent">
											<template #reference>
												<el-button type="danger" size="small">删除</el-button>
											</template>
										</el-popconfirm>
									</template>
								</el-table-column>
							</template>
						</GlobalTable>
					</div>
				</el-card>
			</el-col>
		</el-row>
	</div>

	<!-- 添加/编辑店铺弹窗 -->
	<el-dialog v-model="dialog.visible" :title="state.isEdit ? '编辑店铺' : '添加店铺'" destroy-on-close width="600px">

		<!-- 说明信息 -->
		<div class="remark-warning">
			<el-alert title="店铺名称映射订单销售渠道，店铺编码映射买家ID" type="warning" :closable="false" show-icon>
			</el-alert>
		</div>

		<el-form ref="dataFormRef" :model="formData" :rules="rules" label-width="100px">
			<el-form-item label="平台" prop="platformId" :rules="platformIdRule">
				<el-select clearable filterable @change="changePlatForm" v-model="formData.platformId"
					placeholder="店铺所属平台" style="width: 100%">
					<el-option v-for="item in state.platformList" :key="item.platformId" :label="item.platformName"
						:value="item.platformId" />
				</el-select>
			</el-form-item>

			<el-form-item label="站点" prop="site" :rules="siteRule">
				<el-select clearable filterable v-model="formData.site" placeholder="请选择站点" style="width: 100%">
					<el-option v-for="item in state.siteList" :key="item.id" :label="item.name" :value="item.code" />
				</el-select>
			</el-form-item>
			<el-form-item label="店铺名称" prop="shopName" :rules="shopNameRule">
				<el-input v-model="formData.shopName" placeholder="请输入店铺名称" :disabled="state.isEdit" />
			</el-form-item>
			<el-form-item label="店铺别名" prop="shopAlias">
				<el-input v-model="formData.shopAlias" placeholder="请输入店铺别名" />
			</el-form-item>
			<el-form-item label="店铺编码" prop="buyerId">
				<el-input v-model="formData.buyerId" placeholder="请输入店铺编码(映射买家ID)" :disabled="state.isEdit" />
			</el-form-item>
			<el-form-item label="卖家名称" prop="sellerName">
				<el-input v-model="formData.sellerName" placeholder="请输入卖家名称" />
			</el-form-item>
			<el-form-item label="卖家地址" prop="sellerAddress">
				<el-input v-model="formData.sellerAddress" placeholder="请输入卖家地址" />
			</el-form-item>
			<el-form-item label="税号类型" prop="sellerTaxType">
				<el-select v-model="formData.sellerTaxType" placeholder="请选择税类型">
					<el-option label="VAT" :value="1" />
					<el-option label="ABN" :value="2" />
				</el-select>
			</el-form-item>
			<el-form-item label="税号" prop="sellerTaxNumber">
				<el-input v-model="formData.sellerTaxNumber" placeholder="请输入税号" />
			</el-form-item>
			<el-form-item label="EORI" prop="sellerEori">
				<el-input v-model="formData.sellerEori" placeholder="请输入EORI" />
			</el-form-item>
      <el-form-item label="IOSS" prop="sellerIoss">
        <el-input v-model="formData.sellerIoss" placeholder="请输入IOSS" />
      </el-form-item>

			<el-form-item label="状态" prop="status">
				<el-switch v-model="formData.status" :active-value="1" :inactive-value="0" active-text="启用"
					inactive-text="禁用" active-color="#13ce66" inactive-color="#ff4949" />
			</el-form-item>
		</el-form>

		<template #footer>
			<span class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" @click="submitForm">提交</el-button>
			</span>
		</template>
	</el-dialog>
</template>

<script setup>
import { MenuUnfold, Plus, SettingTwo, Help, Copy, MoreOne } from '@icon-park/vue-next';
import { Search, ArrowDown, Refresh } from '@element-plus/icons-vue'
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import { onMounted, reactive, ref, toRefs, watch, getCurrentInstance } from 'vue';
import { editShop, getShopList, deleteShop } from "@/api/amazon/shop/shop"
import orderRuleApi from "@/api/erp/order/orderRuleApi"
import { selectPlatformList } from "@/api/amazon/platform/platform"
import { dateTimesFormat } from '@/utils/index.js';

const shopNameRule = [
	{ required: true, message: '店铺名称不能为空', trigger: 'blur' }
]

const platformIdRule = [
	{ required: true, message: '请选择店铺所属平台', trigger: 'blur' }
]

const siteRule = [
	{ required: true, message: '请选择站点', trigger: 'blur' }
]

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const globalTable = ref();
const deptTreeRef = ref();

const state = reactive({
	// 选中ID数组
	ids: [],
	single: false,
	multiple: true,
	selected: false,
	platformList: [],
	siteList: [],
	isEdit: false,
	// 非单个禁用
	loading: true,
	// 表格树数据
	tableData: { records: [], total: 0 },
	// 弹窗属性
	dialog: { visible: false },
	// 查询参数
	queryParams: { status: "", shopName: '', buyerId: '', platformId: "", searchType: "1", searchKeywords: "" },
	// 表单数据
	formData: {
		id: '',
		shopName: '',
		shopAlias: '',
		buyerId: '',
		site: "",
		platformId: "",
		status: 1,
	},
	ruleOptions: [],
	groupOptions: [],
	ruleFormOptions: [],
	dataLimitTypeOptions: [],
	statusOptions: [],
	deptOptions: [],
	rules: {}
});

const {
	ids,
	single,
	multiple,
	loading,
	statusOptions,
	ruleOptions,
	groupOptions,
	deptOptions,
	dataLimitTypeOptions,
	queryParams,
	tableData,
	formData,
	rules,
	dialog,
	ruleFormOptions,
} = toRefs(state);

const { proxy } = getCurrentInstance();

function handleQuery() {
	globalTable.value.loadTable(state.queryParams);
}

function handleReset() {
	state.queryParams = {
		status: "",
		shopName: '',
		shopAlias: '',
		buyerId: '',
		platformId: "",
		searchType: "1",
		searchKeywords: ""
	};
	handleQuery();
}

function confirmEvent(index, row) {
	const param = {
		delFlag: 1,
		id: row.id
	}
	deleteShop(param).then(res => {
		handleQuery()
	})
}

function cancelEvent() {
	console.log("取消删除")
}

function cancel() {
	resetForm();
	state.dialog.visible = false;
}

function resetForm() {
	dataFormRef.value.resetFields();
	state.formData = {
		id: '',
		shopName: '',
		shopAlias: '',
		buyerId: '',
		site: "",
		sellerName: "",
		sellerAddress: "",
		sellerTaxType: null,
		sellerTaxNumber: "",
		sellerEori: "",
    sellerIoss: "",
		platformId: "",
		status: 1,
	};
}

function submitForm() {
	dataFormRef.value.validate((isValid) => {
		if (isValid) {
			state.formData.platformName = state.platformList.find(item => item.platformId === state.formData.platformId).platformName;
			editShop(state.formData).then(res => {
				ElMessage.success('保存成功');
				state.dialog.visible = false;
				handleQuery();
			})
		}
	});
}

function handleUpdate(index, row) {
	state.isEdit = true;
	state.formData = {
		id: row.id,
		platformId: row.platformId,
		shopName: row.shopName,
		shopAlias: row.shopAlias,
		buyerId: row.buyerId,
		site: row.site,
		sellerName: row.sellerName,
		sellerAddress: row.sellerAddress,
		sellerTaxType: row.sellerTaxType,
		sellerTaxNumber: row.sellerTaxNumber,
		sellerEori: row.sellerEori,
    sellerIoss: row.sellerIoss,
		status: row.status || row.status == true ? 1 : 0
	}
	state.dialog.visible = true
}

function handleSelectionChange(selection) {
	state.ids = selection.map((item) => item.id);
	state.single = selection.length !== 1;
	state.multiple = !selection.length;
}

function loadTableData(param) {
	getShopList(param).then(res => {
		state.tableData.records = res.data.records
		state.tableData.total = res.data.total
	})
}

function handleAdd() {
	state.isEdit = false;
	state.formData = {
		id: '',
		platformId: "",
		shopName: "",
		shopAlias: "",
		buyerId: "",
		site: "",
		sellerName: "",
		sellerAddress: "",
		sellerTaxType: null,
		sellerTaxNumber: "",
		sellerEori: "",
    sellerIoss: "",
		status: 1
	};
	state.dialog.visible = true
}

function getPlatformList() {
	selectPlatformList({}).then(res => {
		state.platformList = res.data;
	})
}

function changePlatForm(val) {
	if (val) {
		state.formData.platformId = val;
	}
}

function getSiteData() {
	orderRuleApi.getSiteList({}).then(res => {
		state.siteList = res.data;
	})
}

onMounted(() => {
	handleQuery();
	getPlatformList();
	getSiteData();
})
</script>

<style scoped>
.tag-mr {
	margin-right: 4px;
	margin-bottom: 4px;
	display: inline-block
}

.nested-table {
	margin-top: 16px;
}

.app-container {
	padding: 20px;
}

.remark-warning {
	margin-bottom: 20px;
}
</style>
