<template>
	<div class='main-sty'>
		<!--  头部搜索区域 -->
		<div class="con-header">
			<el-form ref="queryFormRef" :model="queryParams" :inline="true">
				<el-row align="middle">
					<el-col :span="24">
						<el-form-item label="关键词">
							<el-input v-model="queryParams.searchKeywords" clearable placeholder="请输入平台编号或者名称"
								style="width: 200px" />
						</el-form-item>
						<el-form-item label="状态">
							<el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 200px"
								@change="handleQuery">
								<el-option label="启用" :value="1" />
								<el-option label="禁用" :value="0" />
							</el-select>
						</el-form-item>
						<el-form-item>
							<el-button @click="handleQuery" type="primary"><el-icon><Search /></el-icon>查询</el-button>
							<el-button @click="resetQuery"><el-icon><Refresh /></el-icon>重置</el-button>
							<el-button type="primary" class="im-but-one" @click="handleAdd">
								<plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
								<span>添加平台</span>
							</el-button>
							<el-button :disabled="multiple" type="danger" @click="handleDelete"><el-icon><Delete /></el-icon>删除</el-button>
						</el-form-item>
					</el-col>
				</el-row>
			</el-form>
		</div>
		<!-- 表单 -->
		<GlobalTable ref="globalTable" height="calc(100vh - 220px)" :tableData="tableData" @loadTable="loadTableData"
			border style="width: 100%;margin-bottom:16px;" @selectionChange="handleSelectionChange">
			<template #field>
				<el-table-column type="selection" width="55" />
				<el-table-column prop="platformCode" label="平台编码" width="160" sortable="custom" />
				<el-table-column prop="platformName" label="平台名称" width="160" />
				<el-table-column prop="platformIcon" label="平台图标" width="120">
					<template #default="scope">
						<img v-if="scope.row.platformIcon" :src="scope.row.platformIcon"
							style="width: 24px; height: 24px;" />
						<span v-else>-</span>
					</template>
				</el-table-column>
				<el-table-column prop="mapCode" label="平台映射编码" width="160" />
				<el-table-column prop="status" label="状态" width="100">
					<template #default="scope">
						<el-tag :type="scope.row.status === true ? 'success' : 'danger'">
							{{ scope.row.status === true ? '启用' : '禁用' }}
						</el-tag>
					</template>
				</el-table-column>
				<el-table-column prop="sort" label="排序" width="100" sortable="custom" />
				<el-table-column prop="remark" label="备注" width="160">
					<template #default="scope">
						<span>{{ scope.row.remark || '-' }}</span>
					</template>
				</el-table-column>
				<el-table-column prop="createTime" label="创建时间" width="160" sortable="custom">
					<template #default="scope">
						{{ dateTimesFormat(scope.row.createTime) }}
					</template>
				</el-table-column>
				<el-table-column prop="updateTime" label="更新时间" width="160" sortable="custom">
					<template #default="scope">
						{{ scope.row.updateTime ? dateTimesFormat(scope.row.updateTime) : '-' }}
					</template>
				</el-table-column>
				<el-table-column prop="operate" label="操作" width="120" sortable>
					<template #default="scope">
						<el-button class='el-button--blue' @click="handleUpdate(scope.$index, scope.row)">编辑</el-button>
						<el-popconfirm confirm-button-text="Yes" cancel-button-text="No" icon-color="#626AEF"
							title="是否要删除当前记录?" @confirm="confirmEvent(scope.$index, scope.row)" @cancel="cancelEvent">
							<template #reference>
								<el-button>删除</el-button>
							</template>
						</el-popconfirm>
					</template>
				</el-table-column>
			</template>
		</GlobalTable>
	</div>
	<el-dialog v-model="dialog.visible" :title="formData.id ? '编辑平台' : '添加平台'" destroy-on-close='true' width="700px">
		<el-form ref="dataFormRef" :model="formData" :rules="rules" class="form-width-fill" label-width="auto">
			<el-row>
				<el-col :span="12">
					<el-form-item label="平台编码" prop="platformCode">
						<el-input v-model="formData.platformCode" placeholder="请输入平台编码"></el-input>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="平台名称" prop="platformName">
						<el-input v-model="formData.platformName" placeholder="请输入平台名称"></el-input>
					</el-form-item>
				</el-col>
			</el-row>
			<el-row>
				<el-col :span="12">
					<el-form-item label="平台映射编码" prop="mapCode">
						<el-input v-model="formData.mapCode" placeholder="非必填"></el-input>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="平台图标" prop="platformIcon">
						<el-input v-model="formData.platformIcon" placeholder="请输入平台图标路径"></el-input>
					</el-form-item>
				</el-col>
			</el-row>
			<el-row>
				<el-col :span="12">
					<el-form-item label="排序" prop="sort">
						<el-input-number v-model="formData.sort" :min="0" placeholder="请输入排序值"
							style="width: 100%"></el-input-number>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="状态" prop="status">
						<el-switch v-model="formData.status" :active-value="true" :inactive-value="false"
							active-text="启用" inactive-text="禁用" />
					</el-form-item>
				</el-col>
			</el-row>
			<el-row>
				<el-col :span="24">
					<el-form-item label="备注" prop="remark">
						<el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注"></el-input>
					</el-form-item>
				</el-col>
			</el-row>
		</el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" @click="submitForm">提交</el-button>
			</span>
		</template>
	</el-dialog>

</template>
<script>
export default {
	name: "平台管理"
};
</script>
<script setup>
import { Plus, Search, Refresh, Delete } from '@icon-park/vue-next';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import { onMounted, reactive, ref	, toRefs, getCurrentInstance } from 'vue';
import { editPlatForm, getPlatFormList, deletePlatForm } from "@/api/amazon/platform/platform"
import { dateTimesFormat } from '@/utils/index.js';

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const globalTable = ref();

const state = reactive({
	// 选中ID数组
	ids: [],
	single: false,
	multiple: true,
	selected: false,
	// 非单个禁用
	loading: true,
	// 表格树数据
	tableData: { records: [], total: 0 },
	// 弹窗属性
	dialog: { visible: false },
	// 查询参数
	queryParams: { status: "", name: '', roleid: "", searchType: "1", searchKeywords: "" },
	// 表单数据
	formData: {
		id: '',
		platformCode: '',
		platformName: '',
		platformIcon: '',
		mapCode: '',
		status: true,
		sort: 0,
		remark: ''
	},
	// 表单参数校验
	rules: {
		platformCode: [{ required: true, message: '平台编码不能为空', trigger: 'blur' }],
		platformName: [{ required: true, message: '平台名称不能为空', trigger: 'blur' }],
		sort: [{ required: true, message: '排序不能为空', trigger: 'blur' }]
	},

});

const {
	ids,
	single,
	multiple,
	loading,
	queryParams,
	tableData,
	formData,
	rules,
	dialog,
} = toRefs(state);

const { proxy } = getCurrentInstance();
function handleQuery() {
	globalTable.value.loadTable(state.queryParams);
}
function confirmEvent(index, row) {
	deletePlatForm([row.id]).then(res => {
		ElMessage.success('删除成功');
		handleQuery();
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
		platformCode: '',
		platformName: '',
		platformIcon: '',
		mapCode: '',
		status: true,
		sort: 0,
		remark: ''
	};
}

function submitForm() {
	dataFormRef.value.validate((isValid) => {
		if (isValid) {
			editPlatForm(state.formData).then(res => {
				ElMessage.success('保存成功');
				state.dialog.visible = false;
				handleQuery();
			})
		}
	});
}
function resetQuery() {
	queryFormRef.value.resetFields();
	state.queryParams = {
		status: "", name: '', roleid: "", searchType: "1", searchKeywords: ""
	};
	handleQuery()
}
function handleUpdate(index, row) {
	state.formData = {
		id: row.id,
		platformCode: row.platformCode,
		platformName: row.platformName,
		platformIcon: row.platformIcon,
		mapCode: row.mapCode,
		status: row.status,
		sort: row.sort,
		remark: row.remark
	}
	state.dialog.visible = true
}
function handleSelectionChange(selection) {
	state.ids = selection.map((item) => item.id);
	state.single = selection.length !== 1;
	state.multiple = !selection.length;
}
function loadTableData(param) {
	getPlatFormList(param).then(res => {
		state.tableData.records = res.data.records
		state.tableData.total = res.data.total
	})
}

function handleDelete() {
	if (state.ids.length > 0) {
		ElMessageBox.confirm(
			`确定要删除选中的 ${state.ids.length} 条记录吗？`,
			'删除确认',
			{
				confirmButtonText: '确定',
				cancelButtonText: '取消',
				type: 'warning',
			}
		).then(() => {
			deletePlatForm(state.ids).then(res => {
				ElMessage.success('删除成功');
				handleQuery();
			})
		}).catch(() => {
			ElMessage.info('已取消删除');
		});
	} else {
		ElMessage.warning('请选择要删除的记录');
	}
}
//方法
function handleAdd() {
	state.formData = {
		id: '',
		platformCode: '',
		platformName: '',
		platformIcon: '',
		mapCode: '',
		status: true,
		sort: 0,
		remark: ''
	};
	state.dialog.visible = true
}


onMounted(() => {
	handleQuery();
})


</script>
<style scoped="scoped">
.tag-mr {
	margin-right: 4px;
	margin-bottom: 4px;
	display: inline-block
}

.con-header {
	background: #fff;
	padding: 12px;
	border-radius: 8px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	margin-bottom: 16px;
}

.con-header .el-form--inline .el-form-item {
	margin-right: 0;
	margin-bottom: 0;
}

.con-header .el-form-item__label {
	font-weight: 500;
	color: #606266;
	min-width: 60px;
}

.con-header .el-space {
	flex-wrap: wrap;
}

.con-header .el-row {
	align-items: center;
}
</style>
