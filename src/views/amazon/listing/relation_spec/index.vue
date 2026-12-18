<template>
	<div>
		<el-row :gutter="10">
			<el-col :span="24" :xs="24">
				<el-card shadow="always">
					<el-row>
						<el-space>
							<!-- <el-select v-model="queryParams.platformCode" placeholder="选择平台" style="width: 200px"
								clearable @change="handleQuery">
								<el-option v-for="item in state.platformList" :key="item.platformCode"
									:label="item.platformName" :value="item.platformCode" />
							</el-select> -->

							<el-select v-model="queryParams.platformCode" placeholder="选择平台" style="width: 200px"
								clearable @change="handleQuery">
								<el-option label="TNW" value="AU_TNW" />
							</el-select>

							<!-- 平台类型下拉框 - 只有当选择AU_HRN时才显示 -->
							<el-select v-show="queryParams.platformCode === 'AU_HRN'" v-model="queryParams.hrnType"
								placeholder="选择细分平台" style="width: 200px" clearable @change="handleQuery">
								<el-option label="AU_HRN" value="AU_HRN" />
								<el-option label="IE_HRN" value="IE_HRN" />
								<el-option label="UK_HRN" value="UK_HRN" />
							</el-select>

							<!-- 平台类型下拉框 - 只有当选择SHEIN时才显示 -->
							<el-select v-show="queryParams.platformCode === 'SHEIN'" v-model="queryParams.hrnType"
								placeholder="选择细分平台" style="width: 200px" clearable @change="handleQuery">
								<el-option label="UK_SHEIN" value="UK_SHEIN" />
								<el-option label="EU_SHEIN" value="EU_SHEIN" />
                <el-option label="AU_SHEIN" value="AU_SHEIN"/>
                <el-option label="US_SHEIN" value="US_SHEIN"/>
                <el-option label="UK_SHEIN_HK" value="UK_SHEIN_HK"/>
                <el-option label="EU_SHEIN_HK" value="EU_SHEIN_HK"/>
                <el-option label="UK_SHEIN_HK_SELF" value="UK_SHEIN_HK_SELF"/>
                <el-option label="EU_SHEIN_HK_SELF" value="EU_SHEIN_HK_SELF"/>
							</el-select>

							<!-- 关键字搜索框 -->
							<el-input class='ic-btn' v-model="queryParams.search" clearable
								placeholder="请输入SKU,多个使用空格或逗号分隔" style="width: 300px"
								@keyup.enter="handleSearch"></el-input>

							<!-- 搜索按钮 -->
							<el-button type="primary" @click="handleSearch" :icon="Search">
								搜索
							</el-button>

							<!-- 重置按钮 -->
							<el-button @click="handleReset" :icon="Refresh">
								重置
							</el-button>

							<el-button v-hasPerm="'erp:spec:adjust'" type="warning" @click="openEditSpec" class="im-but-one" :icon="Plus">
								<span>调整箱规</span>
							</el-button>
							<el-button v-hasPerm="'erp:spec:del'" type="danger" @click="openDeleteSpec" :icon="Delete">
								删除箱规
							</el-button>
						</el-space>
						<div class='rt-btn-group'>
							<el-button v-hasPerm="'erp:spec:import'" type="info" @click.stop="openUpload" :icon="Upload">导入</el-button>
							<el-button v-hasPerm="'erp:spec:export'" type="primary" :loading="state.downLoadingTemp" @click="exportSkuSpec"
								:icon="Download">导出</el-button>
						</div>
					</el-row>

					<div class="nested-table">
						<GlobalTable ref="globalTable" :tableData="tableData" height="calc(100vh - 213px)"
							@loadTable="loadTableData" @selection-change="handleSelectionChange"
							style="width: 100%;margin-bottom:16px;">
							<template #field>
								<el-table-column type="selection" width="30" />
								<el-table-column type="index" width="30" />
								<el-table-column label="所属平台" prop="platformCode" width="120">
									<template #default="scope">
										<span>{{ scope.row.hrnType ? scope.row.hrnType : scope.row.platformCode
										}}</span>
									</template>
								</el-table-column>
								<el-table-column label="平台SKU" prop="platformSku" min-width="250" show-overflow-tooltip>
								</el-table-column>
								<el-table-column label="仓库SKU明细" min-width="800">
									<template #default="scope">
										<el-table :data="scope.row.specList || []" style="width: 100%" size="small"
											border show-overflow-tooltip>
											<el-table-column prop="materialSku" label="仓库SKU" width="200">
											</el-table-column>
											<el-table-column prop="productQuantity" label="产品件数"
												width="70"></el-table-column>
											<el-table-column prop="weight" label="重量(kg)" width="70"></el-table-column>
											<el-table-column prop="height" label="高度(cm)" width="70"></el-table-column>
											<el-table-column prop="width" label="宽度(cm)" width="70"></el-table-column>
											<el-table-column prop="length" label="长度(cm)" width="70"></el-table-column>
											<el-table-column prop="userName" label="操作人" width="70">
												<template #default="{ row }">
													<span>{{ row.userName || '-' }}</span>
												</template>
											</el-table-column>
											<el-table-column prop="createTime" label="创建时间" width="150">
											</el-table-column>
											<el-table-column prop="updateTime" label="最后修改时间" width="150">
												<template #default="{ row }">
													<span>{{ row.updateTime || '-' }}</span>
												</template>
											</el-table-column>
										</el-table>
									</template>
								</el-table-column>
								<!-- <el-table-column label="操作" width="140" fixed="right">
									<template #default="scope">
										<div class="operation-buttons">
											<el-button type="info" size="small"
												@click="relationLog(scope.row)">日志</el-button>
										</div>
										<el-button type="danger" @click="del(scope.row)">删除</el-button>
									</template>
								</el-table-column> -->
							</template>
						</GlobalTable>
					</div>
				</el-card>
			</el-col>

		</el-row>
	</div>
	<!-- 子产品选择弹窗 -->
	<MaterialDialog ref="materialDailogRef" @getdata="getRows" type="product"></MaterialDialog>
	<el-dialog title="平台SKU与本地SKU关系导出" v-model="downloadVisable" width="60%">
		<Group @change="downGroupChange" defaultValue=""></Group>

		<template #footer>
			<el-button type="info" @click="downloadVisable = false">关闭</el-button>
			<el-button type="primary" @click="downloadData" :icon="Download">下载</el-button>
		</template>
	</el-dialog>
	<UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>

	<edit-spec ref="editSpecRef" @confirm="handleQuery"></edit-spec>

	<!-- 删除箱规弹窗 -->
	<delete-spec ref="deleteSpecRef" @confirm="handleQuery"></delete-spec>

	<!-- 日志弹窗 -->
	<log-dialog ref="logDialogRef"></log-dialog>

</template>
<script>
export default { name: "平台-仓库SKU箱规" };
</script>
<script setup>

import { reactive, toRefs, ref, onMounted, watch } from 'vue';
import { WarningFilled, Search, Upload, Download, Refresh, Setting, Delete } from '@element-plus/icons-vue';
import Group from '@/components/header/group.vue';
import { ElMessage, ElMessageBox } from 'element-plus'
// import { Add } from '@element-plus/icons-vue'
import listApi from '@/api/amazon/listing/listingApi.js';
import { selectPlatformList } from '@/api/amazon/platform/platform.js'
import { CheckInputFloat, CheckInputInt } from '@/utils/index.js';
import MaterialDialog from "@/views/erp/baseinfo/material/materialDialog.vue";
import UploadDialog from '@/components/Upload/uploadDialog.vue';
import editSpec from './components/edit_spec.vue';
import deleteSpec from './components/delete_spec.vue';
import logDialog from './components/log_dialog.vue';
import ProductInOptApi from "@/api/amazon/product/productinoptApi.js";
import downloadFile from "@/utils/download-handler";
import listingApi from '@/api/amazon/listing/listingApi';
import { Plus } from "@icon-park/vue-next";
const globalTable = ref();
let materialDailogRef = ref();
let uploadDialogRef = ref();
let editSpecRef = ref();
let deleteSpecRef = ref();
let logDialogRef = ref();
const state = reactive({
	queryParams: { platformSku: "", materialSku: "", platformCode: "", hrnType: "", qtySwitch: "" },
	tableData: { records: [], total: 0 },
	nowrow: {},
	downloadVisable: false,

	formData: {},
	downParams: {},
	uploadLoading: false,
	downLoading: false,
	downLoadingTemp: false,
	platformList: [], // 平台列表
});

// 选中状态
const hasSelection = ref(false);
const { queryParams, tableData, nowrow, downloadVisable, downParams } = toRefs(state);
function groupChange(obj) {
	state.queryParams.groupid = obj.groupid;
	state.queryParams.marketplaceid = obj.marketplaceid;
	handleQuery();
}
function downGroupChange(obj) {
	state.downParams.groupid = obj.groupid;
	state.downParams.marketplaceid = obj.marketplaceid;
}
function handleQuery() {
	globalTable.value.loadTable(state.queryParams);
}

// 处理搜索
function handleSearch() {
	handleQuery();
}

// 重置搜索条件
function handleReset() {
	state.queryParams = {
		search: "",
		platformCode: "",
		hrnType: "",
		qtySwitch: null
	};
	handleQuery();
}

function exportSkuSpec() {
	// 获取选中的行
	const selectedRows = globalTable.value.getSelectionRows();
	const idList = selectedRows.map(row => row.variantSkuId).filter(id => id); // 过滤掉空的ID

	const message = idList.length > 0 ?
		`确认导出选中的${idList.length}条箱规数据吗？` :
		'确认导出所有箱规数据吗？';

	ElMessageBox.confirm(message, '导出确认', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	}).then(() => {
		state.downLoadingTemp = true
		listApi.downloadSpec({
			idList: idList,
			search: state.queryParams.search,
			platformCode: state.formData.platformCode === 'AU_HRN' ||
				state.formData.platformCode === 'IE_HRN' ||
				state.formData.platformCode === 'UK_HRN' ||
      state.formData.platformCode.includes('SHEIN')
				? state.formData.hrnType
				: state.formData.platformCode
		}).then(res => {
			downloadFile.downloadError(res.data, "平台箱规管理.xlsx")
			state.downLoadingTemp = false
		}).catch(() => {
			state.downLoadingTemp = false
		})
	}).catch(() => {
		ElMessage.info('已取消导出')
	})
}


function openEditSpec() {
	editSpecRef.value.show();
}

function openDeleteSpec() {
	deleteSpecRef.value.show();
}

// 监听platformCode变化，当不是AU_HRN时清空hrnType
watch(() => state.queryParams.platformCode, (newValue) => {
	if (newValue !== 'AU_HRN') {
		state.queryParams.hrnType = '';
	}
});

onMounted(() => {
	// pageList()
	getPlatformList(); // 获取平台列表
	handleQuery()
})


function loadTableData(params) {
	// 如果返回空，则显示空数据
	listApi.getSpecListByPage(params).then(res => {
		state.tableData.records = res.data.records || [];
		state.tableData.total = res.data.total || 0;
	})
}
function handleBind(row) {
	state.nowrow = row;
	materialDailogRef.value.show();
}
function getRows(rows) {
	if (rows && rows.length == 1) {
		var sku = rows[0].sku;
		ProductInOptApi.updateOptMsku({ "pid": state.nowrow.pid, "msku": sku }).then((res) => {
			if (res.data == "isok") {
				state.nowrow.sku = rows[0].sku;
				state.nowrow.issfg = rows[0].issfg;
				state.nowrow.price = rows[0].price;
				state.nowrow.pkgweight = rows[0].weight;
				state.nowrow.image = rows[0].image;
				state.nowrow.name = rows[0].name;
				state.nowrow.fulfillable = rows[0].fulfillable;
				ElMessage.success("绑定成功！");
			} else {
				ElMessage.error("绑定失败！");
			}
		});

	} else {
		ElMessage.error("只能选择一个SKU进行绑定！");
	}
}
function downloadData() {
	var groupid = state.downParams.groupid;
	var marketplaceid = state.downParams.marketplaceid;
	if (state.downParams.groupid == "") {
		groupid = "all";
	}
	if (state.downParams.marketplaceid == "") {
		marketplaceid = null;
	}
	ProductInOptApi.downExcelMSKUData({ "groupid": groupid, "marketplaceid": marketplaceid });
}
function openUpload() {
	uploadDialogRef.value.show({ action: "/erp/api/v1/variant/sku/dowloadMskuTemp", 'template': "import_platform_spec_tem", 'title': "平台箱规信息导入" });
}
function handleUpload(formDatas) {
	state.uploadLoading = true;
	listApi.uploadSkuSpecFile(formDatas).then(res => {
		// 检查是否有错误标记（返回Excel错误文件）
		if (res && res.headers && res.headers.flag === "error") {
			ElMessage.error("上传有误,详情请看Excel附件 ！")
			downloadFile.downloadError(res.data, "errorinfo.xlsx")
			uploadDialogRef.value.hide();
		} else {
			// 成功（可能无数据返回或者返回成功消息）
			ElMessage.success("上传成功！");
			uploadDialogRef.value.hide();
			handleQuery();
			setTimeout(() => {
				location.reload();
			}, 500);
		}
	}).catch(e => {
		const errorMsg = e.response?.data?.message || e.message || '未知错误';
		ElMessage.error("导入失败: " + errorMsg);
		uploadDialogRef.value.hide();
	}).finally(() => {
		state.uploadLoading = false;
	});
}

// 获取平台列表
function getPlatformList() {
	selectPlatformList({}).then(res => {
		state.platformList = res.data || [];
	});
}

// 处理表格选择变化
function handleSelectionChange(selection) {
	hasSelection.value = selection && selection.length > 0;
}

</script>

<style scoped>
.img-40 {
	width: 40px;
	height: 40px;
	flex: none;
	margin-right: 8px;
}

.nested-table {
	margin-top: 20px;
}

.el-table {
	margin-bottom: 20px;
}

:deep(.el-table__expanded-cell) {
	padding: 20px 50px !important;
}

:deep(.el-table__expand-icon) {
	margin-right: 10px;
}

/* 操作按钮样式 */
.operation-buttons {
	/* display: flex; */
	/* flex-direction: row; */
	/* align-items: center; */
	/* justify-content: center; */
	/* gap: 8px; */
	/* height: 100%; */
	min-height: 30px;
}
</style>
