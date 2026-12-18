<template>
	<div class="main-sty el-white-bg">
		<el-form ref="queryFormRef" :model="queryParams" class="compact-query-form">
			<el-space :size="4" wrap>
				<el-select v-model="queryParams.platformCodeList" class="platform-select" collapse-tags :max-collapse-tags="1"
                   collapse-tags-tooltip multiple placeholder="选择平台" filterable clearable
					@change="warehouseChange" style="width: 210px">
					<template #header>
						<el-checkbox v-model="platformCheckAll" :indeterminate="platformIndeterminate"
							style="display: flex; height: unset;" @change="handlePlatformCheckAll">
							全选平台
						</el-checkbox>
					</template>
					<el-option v-for="item in state.platformList" :key="item.platformCode" :label="item.platformName"
						:value="item.platformCode" />
				</el-select>

				<el-select v-if="queryParams.platformCodeList.includes('AU_HRN') && !queryParams.platformCodeList.includes('SHEIN')" v-model="queryParams.hrnType"
					placeholder="选择细分平台" clearable @change="handleQuery" style="width: 150px">
					<el-option label="AU_HRN" value="AU_HRN" />
					<el-option label="IE_HRN" value="IE_HRN" />
					<el-option label="UK_HRN" value="UK_HRN" />
				</el-select>
				<el-select v-if="queryParams.platformCodeList.includes('SHEIN') && !queryParams.platformCodeList.includes('AU_HRN')" v-model="queryParams.sheinType"
					placeholder="选择细分平台" clearable @change="handleQuery" style="width: 150px">
					<el-option label="UK_SHEIN" value="UK_SHEIN" />
					<el-option label="EU_SHEIN" value="EU_SHEIN" />
					<el-option label="AU_SHEIN" value="AU_SHEIN" />
          <el-option label="US_SHEIN" value="US_SHEIN"/>
          <el-option label="UK_SHEIN_HK" value="UK_SHEIN_HK"/>
          <el-option label="EU_SHEIN_HK" value="EU_SHEIN_HK"/>
          <el-option label="UK_SHEIN_HK_SELF" value="UK_SHEIN_HK_SELF"/>
          <el-option label="EU_SHEIN_HK_SELF" value="EU_SHEIN_HK_SELF"/>
				</el-select>

				<el-select v-model="queryParams.skuRegions" multiple collapse-tags :max-collapse-tags="1"
					collapse-tags-tooltip filterable placeholder="选择SKU所属区域"
					style="width: 168px" clearable @change="handleQuery">
					<el-option v-for="skuRegion in state.skuRegions" :key="skuRegion"
						:label="skuRegion" :value="skuRegion" />
				</el-select>

				<!-- 平台类型下拉框 - 只有当选择AU_WI时才显示 -->
				<el-select v-if="queryParams.skuRegions?.includes('AU_WI')" v-model="queryParams.locationType"
					placeholder="物流分类" style="width: 150px" clearable @change="handleQuery">
					<el-option label="AMAZON_CP" value="AMAZON_CP" />
					<el-option label="AMAZON_FRF" value="AMAZON_FRF" />
					<el-option label="AMAZON_HB" value="AMAZON_HB" />
				</el-select>

				<div class="search-wrapper">
					<!-- SKU类型 -->
					<el-select v-model="queryParams.skuType" style="width: 108px" class="search-select" clearable
						placeholder="SKU类型">
						<el-option label="平台SKU" value="1" />
						<el-option label="仓库SKU" value="2" />
					</el-select>

					<!-- SKU查询类型 -->
					<el-select v-model="queryParams.skuQueryType" style="min-width: 115px" class="search-select">
						<el-option label="模糊查询" value="1" />
						<el-option label="左模糊查询" value="2" />
						<el-option label="右模糊查询" value="3" />
						<el-option label="精确查询" value="4" />
					</el-select>

					<!-- 关键字搜索框 -->
					<el-input class="search-input" v-model="queryParams.search" clearable
						placeholder="请输入SKU,多个使用空格或逗号分隔" style="min-width: 270px">
						<!-- 右侧提醒按钮 -->
						<template #append>
							<el-tooltip content="输入多个SKU时，仅支持精确查询，并且已选择的查询类型不纳入查询条件" placement="top" effect="dark">
								<el-icon style="width: auto; cursor: help;">
									<QuestionFilled />
								</el-icon>
							</el-tooltip>
						</template>
					</el-input>
				</div>
				<!-- ASIN搜索框 -->
				<el-input class="search-input" v-model="queryParams.asin" clearable
                          placeholder="请输入ASIN" style="width: 150px">
                          <!-- 右侧提醒按钮 -->
                  <template #append>
                    <el-tooltip class = "el-input-group__append" content="ASIN仅支持精确查询，,多个使用空格或逗号分隔"
                                placement="top" effect="dark">
                      <el-icon style="cursor: help;">
                        <QuestionFilled/>
                      </el-icon>
                    </el-tooltip>
                  </template>
                </el-input>

				<el-select v-model="queryParams.qtySwitch" placeholder="锁定状态" clearable @change="handleQuery"
					style="width: 100px">
					<el-option label="正常" :value="false" />
					<el-option label="锁定" :value="true" />
				</el-select>

        <el-select v-model="queryParams.synStatus" placeholder="同步状态" clearable @change="handleQuery"
                   style="width: 110px">
          <el-option label="同步成功" value="success"/>
          <el-option label="同步失败" value="fail"/>
        </el-select>

        <el-button type="primary" size="small" @click="handleQuery">
					<el-icon>
						<Search />
					</el-icon>
					查询
				</el-button>
				<el-button size="small" @click="resetQuery">
					<el-icon>
						<Refresh />
					</el-icon>
					重置
				</el-button>
				<el-button size="small" v-hasPerm="'erp:inventory:return'" @click="openUpload" :icon="Upload"
					type="info" v-loading="state.uploadLoading">回传指定库存</el-button>

				<!-- 批量操作 -->
				<el-button type="success" v-hasPerm="'erp:unlock:set'" size="small" :disabled="single"
					@click="handleBatchUpdateStatus(false)">
					<el-icon>
						<Unlock />
					</el-icon>
					<span>解除锁定</span>
				</el-button>
				<el-button type="danger" v-hasPerm="'erp:lock:set'" size="small" :disabled="single"
					@click="handleBatchUpdateStatus(true)">
					<el-icon>
						<Lock />
					</el-icon>
					<span>设为锁定</span>
				</el-button>
				<el-button type="info" v-hasPerm="'erp:safe:inventory'" size="small" :disabled="single"
					:loading="state.safetyStockLoading" @click="handleSetSafetyStock">
					<el-icon>
						<Setting />
					</el-icon>
					<span>安全库存</span>
				</el-button>
				<el-button type="warning" v-hasPerm="'erp:warehouse:inventry:sync'" size="small" :disabled="single"
					:loading="state.syncStockLoading" @click="handleSyncWarehouseInventory">
					<el-icon>
						<Upload />
					</el-icon>
					<span>同步仓库库存</span>
				</el-button>
				<el-button type="primary" v-hasPerm="'erp:inventory:platform'" size="small" :disabled="single"
					:loading="state.syncPlatformLoading" @click="handleSyncInventory">
					<el-icon>
						<Upload />
					</el-icon>
					<span>同步库存至平台</span>
				</el-button>
				<!-- <el-button type="danger" size="small" plain :loading="state.downLoadingTemp" @click="exportSkuSpec"
								:icon="Download">导出箱规</el-button> -->
				<el-button v-hasPerm="'erp:sale:inventory:export'" type="danger" size="small" plain
					:loading="state.downLoadingSaleInventory" @click="exportSaleInventory"
					:icon="Download">导出</el-button>
				<span v-if="!single" style="margin-left: 5px; color: #909399; font-size: 14px;">
					已选中 {{ ids.length }} 条
				</span>
			</el-space>
		</el-form>

		<div class="nested-table">
			<GlobalTable ref="globalTableRef" height="calc(100vh - 220px)" :queryParams="queryParams"
				@loadTable="loadtableData" :defaultSort="{ prop: 'opttime', order: 'descending' }"
				@selectionChange="handleSelectionChange" :stripe="true" style="width: 100%;margin-bottom:16px;">
				<template #field>
					<el-table-column type="selection" width="30" />
					<el-table-column type="index" width="30" />
					<el-table-column prop="platformCode" label="平台编码" min-width="100" />
					<el-table-column prop="skuRegion" label="所属区域" min-width="80" />
					<el-table-column prop="platformSku" min-width="250" label="平台SKU" :show-overflow-tooltip="true" />
          <el-table-column label="平台库存" min-width="90">
            <template #header>
              <span>平台库存</span>
              <el-tooltip content="同步到平台的库存：超过上限直接取上限，不扣下限；未超过上限时，下限有值再扣减，结果小于0取0；特殊情况的平台库存不单独展示，如eBay某些平台SKU只取认证仓库存、Amazon IE区分UK和EU的库存等，只在同步库存到平台时再单独处理；" placement="top" effect="dark">
                <el-icon style="margin-left: 4px; cursor: help;">
                  <QuestionFilled />
                </el-icon>
              </el-tooltip>
            </template>
            <template #default="scope">
              {{ getSyncQty(scope.row) }}
            </template>
          </el-table-column>
					<el-table-column prop="upperLimit" label="上限值" min-width="65" />
					<el-table-column prop="lowerLimit" label="下限值" min-width="65" />
					<el-table-column prop="qty" label="可售库存" min-width="90" class-name="qty-bold"
						label-class-name="qty-bold">
						<template #header>
							<span class="qty-bold-text">可售库存</span>
							<el-tooltip content="可售库存 = 可用库存 - 待发库存 - 冻结库存" placement="top" effect="dark">
								<el-icon style="margin-left: 4px; cursor: help;">
									<QuestionFilled />
								</el-icon>
							</el-tooltip>
						</template>
						<template #default="scope">
							<span class="qty-bold-text">{{ scope.row.qty }}</span>
						</template>
					</el-table-column>
					<el-table-column prop="qtySwitch" label="锁定状态" align="center" min-width="100">
						<template #header>
							<span>锁定状态</span>
							<el-tooltip content="解锁展示【正常】，锁定则展示【锁定原因】" placement="top" effect="dark">
								<el-icon style="margin-left: 4px; cursor: help;">
									<QuestionFilled />
								</el-icon>
							</el-tooltip>
						</template>
						<template #default="scope">
							<el-tag :type="scope.row.qtySwitch === false ? 'success' : 'danger'"
								style="white-space: normal; word-wrap: break-word; display: inline-block; height: auto; line-height: 1.5; padding: 3px 3px;">
								{{ scope.row.qtySwitch === false ? '正常' : scope.row.lockReason ? scope.row.lockReason : '预售' }}
							</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="asin" min-width="120" label="ASIN" :show-overflow-tooltip="true" >
						<template #default="sub">
										{{ sub.row.asin || '-' }}
									</template>
					</el-table-column>
					<el-table-column label="仓库SKU明细" min-width="1200">
						<template #default="scope">
							<el-table class="my-custom-header" :data="scope.row.children" style="width: 100%"
								size="small" border>
								<el-table-column prop="productImage" label="产品图片" min-width="55">
									<template #default="sub">
										<el-image style="width: 50px; height: 50px" :src="sub.row.image" fit="cover"
											:preview-src-list="[sub.row.image]">
											<template #error>
												<div class="image-slot">暂无图片</div>
											</template>
										</el-image>
									</template>
								</el-table-column>
								<el-table-column prop="name" label="产品名称" min-width="120" :show-overflow-tooltip="true" />
								<el-table-column prop="materialSku" label="仓库SKU" min-width="180" />
								<el-table-column prop="barcode" label="条形码" min-width="100" :show-overflow-tooltip="true">
									<template #default="sub">
										{{ sub.row.barcode || '-' }}
									</template>
								</el-table-column>
								<el-table-column prop="locationType" label="物流分类" min-width="100" :show-overflow-tooltip="true">
									<template #default="sub">
										{{ sub.row.locationType || '-' }}
									</template>
								</el-table-column>
								<el-table-column prop="productQuantity" label="产品件数" min-width="55" />
								<el-table-column prop="quantity" label="可用库存" min-width="55" />
								<el-table-column prop="waitOutQty" label="待发库存" min-width="55" />
								<el-table-column prop="freezeQty" label="冻结库存" min-width="55" />
								<el-table-column prop="spec" label="规格(长x宽x高|重量)" min-width="190" :show-overflow-tooltip="true"/>
							</el-table>
						</template>
					</el-table-column>
          <el-table-column prop="diffStock" label="差额库存" min-width="80" />
					<el-table-column prop="synFlag" label="同步状态" min-width="100" align="center">
						<template #default="scope">
							<el-tag
								:type="scope.row.synFlag === true ? 'success' : scope.row.remark ? 'danger' : 'info'">
								{{ scope.row.synFlag === true ? '同步成功'
									: !scope.row.remark ? '未同步' : scope.row.remark === '库存更新中' ? '更新中' : '同步失败' }}
							</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="remark" label="失败原因" :show-overflow-tooltip="true" />
					<el-table-column prop="updateTime" label="更新时间" width="170">
						<template #default="scope">
							{{ dateTimesFormat(scope.row.updateTime) }}
						</template>
					</el-table-column>
				</template>
			</GlobalTable>
		</div>

		<!-- 设置安全库存弹窗 -->
		<el-dialog title="设置安全库存" v-model="safetyStockDialogVisible" width="400px">
			<el-form :model="safetyStockForm" label-width="100px">
				<el-form-item label="库存上限">
					<el-input-number v-model="safetyStockForm.upperLimit" :min="0" :precision="0" style="width: 100%"
						placeholder="请输入库存上限" />
				</el-form-item>
				<el-form-item label="库存下限">
					<el-input-number v-model="safetyStockForm.lowerLimit" :min="0" :precision="0" style="width: 100%"
						placeholder="请输入库存下限" />
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="safetyStockDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="confirmSetSafetyStock">确定</el-button>
			</template>
		</el-dialog>

		<!-- 设置锁定原因弹窗 -->
		<el-dialog title="锁定操作确认" v-model="lockReasonDialogVisible" width="450px">
			<el-alert
				:title="`确认将为选中的 ${state.ids.length} 条数据 设为锁定`"
				type="warning"
				:closable="false"
				style="margin-bottom: 15px" />
			<el-form :model="lockReasonForm" label-width="100px">
				<el-form-item label="锁定原因" required>
					<el-select v-model="lockReasonForm.lockReason" placeholder="请选择锁定原因" style="width: 100%" clearable>
            <el-option label="预售" value="预售"/>
            <el-option label="TNW独家" value="TNW独家" />
            <el-option label="低库存锁定" value="低库存锁定" />
            <el-option label="其他" value="其他" />
					</el-select>
				</el-form-item>
				<el-form-item v-if="lockReasonForm.lockReason === '其他'" label="详细说明" required>
					<el-input v-model="lockReasonForm.otherReason" type="textarea" :rows="2"
						placeholder="请输入锁定原因说明" maxlength="25" show-word-limit />
				</el-form-item>
			</el-form>
			<template #footer>
				<el-button @click="lockReasonDialogVisible = false">取消</el-button>
				<el-button type="primary" @click="confirmSetLock">确定</el-button>
			</template>
		</el-dialog>

		<!-- 导入回传指定库存弹窗 -->
		<UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
	</div>
</template>
<script>
export default { name: "销售库存管理" };
</script>
<script setup>
// Vue依赖
import { onMounted, reactive, ref, toRefs, watch } from 'vue';
// API依赖
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import { SaleInventoryList, updateQtySwitch, syncInventory } from '@/api/erp/warehouse/inventoryApi.js';
import listApi from '@/api/amazon/listing/listingApi.js';
import { selectPlatformList } from "@/api/amazon/platform/platform"
import materialApi from '@/api/erp/material/materialApi';
import { importSpecifyStock } from '@/api/erp/warehouse/inventoryApi.js';

// 组件依赖
import { Search, Refresh, Lock, Unlock, Upload, Setting, Download } from '@element-plus/icons-vue';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";
import { dateTimesFormat } from '@/utils/index.js';
import downloadFile from "@/utils/download-handler";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import { queryUserSkuRegions } from "@/api/sys/admin/user.js";


const queryFormRef = ref(ElForm);
const globalTableRef = ref();
const uploadDialogRef = ref();
const state = reactive({
	// 选中ID数组
	ids: [],
	// 选中的完整数据
	selectedRows: [],
	syncStockLoading: false,
	syncPlatformLoading: false,
	safetyStockLoading: false,
	downLoadingTemp: false,
	downLoadingSaleInventory: false,
	uploadLoading: false,
	// 非单个禁用
	single: true,
	// 查询参数
  queryParams: {
    skuRegions: [],
    locationType: '',
    skuType: "",
    skuQueryType: '1',
    platformCodeList: [],
    status: 1,
    name: '',
    search: "",
    hrnType: "",
    sheinType: "",
    qtySwitch: undefined,
    synStatus: undefined,
    platformCode: '',
    pagesize: 10,
    currentpage: 1
  },
	platformList: [],
	warehouseList: [],
	// 当前分页条数，用于保持查询时的分页条数
	currentPageSize: 10
});

// 安全库存弹窗相关状态
const safetyStockDialogVisible = ref(false);
const safetyStockForm = reactive({
	upperLimit: null,
	lowerLimit: null
});

// 锁定原因弹窗相关状态
const lockReasonDialogVisible = ref(false);
const lockReasonForm = reactive({
	lockReason: '',
	otherReason: ''
});


const {
	single,
	ids,
	queryParams,
	platformList,
} = toRefs(state);

const platformCheckAll = ref(false);
const platformIndeterminate = ref(false);

watch(
	() => [state.queryParams.platformCodeList, state.platformList],
	() => {
		const selected = state.queryParams.platformCodeList || [];
		const total = state.platformList.length;
		if (!total || selected.length === 0) {
			platformCheckAll.value = false;
			platformIndeterminate.value = false;
			return;
		}
		const allSelected = state.platformList.every((item) => selected.includes(item.platformCode));
		platformCheckAll.value = allSelected;
		platformIndeterminate.value = !allSelected;
	},
	{ deep: true }
);

function handlePlatformCheckAll(checked) {
	platformIndeterminate.value = false;
	state.queryParams.platformCodeList = checked
		? state.platformList.map((item) => item.platformCode)
		: [];
	warehouseChange(state.queryParams.platformCodeList);
}

//切换仓库
function warehouseChange(val) {
	// 当平台不是AU_HRN时，重置hrnType字段
	if (val !== 'AU_HRN') {
		state.queryParams.hrnType = '';
	}
	if (val !== 'SHEIN') {
		state.queryParams.sheinType = '';
	}
	handleQuery();
}

// 获取用户平台列表
function selectPlatform() {
	selectPlatformList({}).then(res => {
		state.platformList = res.data
	})
}

// 获取用户SKU可视区域
function getUserSkuRegions() {
  queryUserSkuRegions().then(res => {
    state.skuRegions = res.data || [];
  });
}

/**
 * 查询
 */
function handleQuery() {
	// 重置分页到第1页，保持每页数量不变（使用当前保存的分页条数）
	state.queryParams.currentpage = 1;
	state.queryParams.pagesize = state.currentPageSize;

	// 同步GlobalTable的pagesize状态
	if (globalTableRef.value && globalTableRef.value.changeSize) {
		globalTableRef.value.changeSize(state.currentPageSize);
	}

	// 触发表格刷新
	state.queryParams.searchSession = new Date();
	console.log('handleQuery called:', state.queryParams);
}
function warehouseList() {
	warehouseAPI.getSelfWarehouseList().then(res => {
		state.warehouseList = res.data
	})
}

/**
 * 同步到平台的库存：超过上限直接取上限，不扣下限；未超过时下限有值再扣减，结果小于 0 取 0
 */
function getSyncQty(row) {
	const qty = Number(row?.qty);
	let syncQty = Number.isFinite(qty) ? qty : 0;

	const upper = row?.upperLimit;
	if (upper !== null && upper !== undefined && upper !== '') {
		const upperLimit = Number(upper);
		if (Number.isFinite(upperLimit) && syncQty > upperLimit) {
			return upperLimit;
		}
	}

	const lower = row?.lowerLimit;
	if (lower !== null && lower !== undefined && lower !== '') {
		const lowerLimit = Number(lower);
		if (Number.isFinite(lowerLimit)) {
			syncQty -= lowerLimit;
		}
	}

	return syncQty < 0 ? 0 : syncQty;
}

function loadtableData(params, callback) {
	// 同步当前分页条数，确保查询时使用正确的分页条数
	if (params.pagesize) {
		state.currentPageSize = params.pagesize;
		state.queryParams.pagesize = params.pagesize;
	}
	//请求库存数据
	params.type = "sale"
	SaleInventoryList(params).then(callback);
}

/**
 * 批量更新锁定状态
 */
function handleBatchUpdateStatus(qtySwitch) {
	if (state.ids.length === 0) {
		ElMessage.warning('请选择要更新的数据');
		return;
	}

	const statusText = qtySwitch ? '设为锁定' : '解除锁定';

	// 如果是设为锁定，显示锁定原因弹窗
	if (qtySwitch) {
		// 重置表单，默认选择预售
		lockReasonForm.lockReason = '预售';
		lockReasonForm.otherReason = '';
		lockReasonDialogVisible.value = true;
		return;
	}

	// 解除锁定直接执行
	ElMessageBox.confirm(`确认将选中的 ${state.ids.length} 条数据 ${statusText}?`, '解锁操作确认', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	}).then(() => {
		const params = {
			ids: state.ids,
			qtySwitch: qtySwitch
		};

		updateQtySwitch(params).then((response) => {
			ElMessage.success(`操作成功`);
			// 使用refreshTable保持分页状态
			if (globalTableRef.value && globalTableRef.value.refreshTable) {
				globalTableRef.value.refreshTable();
			} else {
				handleQuery(); // 降级方案
			}
			// 清空选择
			state.selectedRows = [];
			state.ids = [];
			state.single = true;
		}).catch((error) => {
			ElMessage.error('操作失败');
			console.error('操作失败:', error);
		});
	}).catch(() => {
		ElMessage.info('已取消操作');
	});
}

/**
 * 重置查询
 */
function resetQuery() {
	try {
		queryFormRef.value.resetFields();
	} catch (error) {
		console.warn('resetFields failed:', error);
	}

	// 手动重置所有查询参数，保持分页大小
	state.queryParams.status = 1;
	state.queryParams.name = '';
	state.queryParams.search = '';
	state.queryParams.hrnType = '';
	state.queryParams.sheinType = '';
	state.queryParams.qtySwitch = undefined;
  state.queryParams.synStatus = undefined;
	state.queryParams.platformCode = '';
	state.queryParams.skuType = '',
	state.queryParams.skuQueryType = '1',
	state.queryParams.skuRegions = [],
  state.queryParams.platformCodeList = [],
	state.queryParams.locationType = '',
	state.queryParams.asin = '',
	state.queryParams.pagesize = state.currentPageSize;
	state.queryParams.currentpage = 1;

	// 同步GlobalTable的pagesize状态
	if (globalTableRef.value && globalTableRef.value.changeSize) {
		globalTableRef.value.changeSize(state.currentPageSize);
	}

	handleQuery();
}


function handleSelectionChange(selection) {
	// 确保获取的是主行的ID，而不是子行(children)的ID
	console.log('选中的数据:', selection); // 调试用，查看数据结构

	// 保存选中的完整数据
	state.selectedRows = selection.filter((item) => {
		// 验证是否为主行数据：主行应该有 platformSku, platformCode, children 等字段
		return item.id &&
			typeof item.id === 'string' &&
			item.platformSku &&
			item.platformCode &&
			item.hasOwnProperty('qtySwitch') &&
			item.hasOwnProperty('children');
	});

	state.ids = state.selectedRows.map((item) => item.id);
	state.single = state.ids.length === 0;
	console.log('提取的主行IDs:', state.ids); // 调试用
	console.log('选中的主行数量:', state.ids.length);
}


function handleSyncWarehouseInventory() {
	let len = state.selectedRows.length;
	if (len === 0) {
		ElMessage.warning('请选择要同步的数据');
		return;
	}
	let skuList = [];
	for (let i = 0; i < len; i++) {
		let o = state.selectedRows[i];
		let c = o.children
		if (c != null && c.length > 0) {
			for (let j = 0; j < c.length; j++) {
				skuList.push(c[j]['materialSku']);
			}
		}
	}
	if (skuList.length == 0) {
		ElMessage.success("同步成功"); return;
	}
	state.syncStockLoading = true;
	materialApi.sysncWarehouseStock(skuList).then(res => {
		state.syncStockLoading = false;
		var data = res.data;
		if (data.success) {
			ElMessage.success("同步成功");
			// 使用refreshTable保持分页状态
			if (globalTableRef.value && globalTableRef.value.refreshTable) {
				globalTableRef.value.refreshTable();
			} else {
				handleQuery(); // 降级方案
			}
		} else {
			ElMessage.error(data.msg)
		}
	}).catch(e => {
		state.syncStockLoading = false;
	})

}

function handleSyncInventory() {
	if (state.selectedRows.length === 0) {
		ElMessage.warning('请选择要同步的数据');
		return;
	}

	// 提取platformSku列表
	const platformSkuList = state.selectedRows.map((item) => item.platformCode + '@' + item.platformSku);

	ElMessageBox.confirm(`确认将选中的 ${state.selectedRows.length} 条数据同步库存至平台?`, '确认操作', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	}).then(() => {
		const params = {
			platformSkuList: platformSkuList
		};

		state.syncPlatformLoading = true;
		syncInventory(params).then((response) => {
			ElMessage.success(`同步成功`);
			// 使用refreshTable保持分页状态
			if (globalTableRef.value && globalTableRef.value.refreshTable) {
				globalTableRef.value.refreshTable();
			} else {
				handleQuery(); // 降级方案
			}
			// 清空选择
			state.selectedRows = [];
			state.ids = [];
			state.single = true;
		}).catch((error) => {
			ElMessage.error('同步失败');
			console.error('同步失败:', error);
		}).finally(() => {
			state.syncPlatformLoading = false;
		});
	}).catch(() => {
		ElMessage.info('已取消操作');
	});
}

// 处理设置安全库存按钮点击
function handleSetSafetyStock() {
	if (state.ids.length === 0) {
		ElMessage.warning('请选择要设置安全库存的记录');
		return;
	}

	// 重置表单
	safetyStockForm.upperLimit = null;
	safetyStockForm.lowerLimit = null;
	safetyStockDialogVisible.value = true;
}

// 确认设置安全库存
function confirmSetSafetyStock() {
	if (safetyStockForm.upperLimit === null && safetyStockForm.lowerLimit === null) {
		ElMessage.warning('请填写库存上限或库存下限');
		return;
	}

	if (safetyStockForm.lowerLimit !== null && safetyStockForm.upperLimit !== null
		&& safetyStockForm.lowerLimit > safetyStockForm.upperLimit) {
		ElMessage.warning('库存下限不能大于库存上限');
		return;
	}

	// 二次确认
	ElMessageBox.confirm(
		`确定要为选中的 ${state.ids.length} 条记录设置安全库存吗？\n库存上限：${safetyStockForm.upperLimit || '不设置'}\n库存下限：${safetyStockForm.lowerLimit || '不设置'}`,
		'设置确认',
		{
			confirmButtonText: '确定',
			cancelButtonText: '取消',
			type: 'warning',
		}
	).then(() => {
		// 调用API
		const params = {
			idList: state.ids,
			upperLimit: safetyStockForm.upperLimit,
			lowerLimit: safetyStockForm.lowerLimit
		};

		state.safetyStockLoading = true;
		listApi.setSafetyStock(params).then(res => {
			ElMessage.success('设置安全库存成功');
			safetyStockDialogVisible.value = false;
			// 使用refreshTable保持分页状态
			if (globalTableRef.value && globalTableRef.value.refreshTable) {
				globalTableRef.value.refreshTable();
			} else {
				handleQuery(); // 降级方案
			}
			// 清空选择
			state.selectedRows = [];
			state.ids = [];
			state.single = true;
		}).catch(error => {
			ElMessage.error('设置安全库存失败');
			console.error('设置安全库存失败:', error);
		}).finally(() => {
			state.safetyStockLoading = false;
		});
	}).catch(() => {
		ElMessage.info('已取消设置');
	});
}

// 确认设置锁定
function confirmSetLock() {
	if (!lockReasonForm.lockReason) {
		ElMessage.warning('请选择锁定原因');
		return;
	}

	if (lockReasonForm.lockReason === '其他' && !lockReasonForm.otherReason) {
		ElMessage.warning('请填写详细说明');
		return;
	}

	// 如果选择"其他"，使用输入的详细说明作为锁定原因
	const finalLockReason = lockReasonForm.lockReason === '其他'
		? lockReasonForm.otherReason
		: lockReasonForm.lockReason;

	const params = {
		ids: state.ids,
		qtySwitch: true,
		lockReason: finalLockReason
	};

	updateQtySwitch(params).then((response) => {
		ElMessage.success('操作成功');
		lockReasonDialogVisible.value = false;
		// 使用refreshTable保持分页状态
		if (globalTableRef.value && globalTableRef.value.refreshTable) {
			globalTableRef.value.refreshTable();
		} else {
			handleQuery(); // 降级方案
		}
		// 清空选择
		state.selectedRows = [];
		state.ids = [];
		state.single = true;
	}).catch((error) => {
		ElMessage.error('操作失败');
		console.error('操作失败:', error);
	});
}

// 打开导入弹窗
function openUpload() {
	uploadDialogRef.value.show({
		action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
		template: "specify_stock_tem",
		title: "回传指定库存至平台",
    tipsType: 'error',
		tips: "1、单次导入只能处理WI或其他平台指定库存数据\n" +
        "2、此操作不处理eBay认证仓相关的平台SKU"
	});
}

// 处理导入回传指定库存至平台
function handleUpload(formData) {
	state.uploadLoading = true;
	importSpecifyStock(formData).then(res => {
		if ("error" === res.headers?.flag) {
			ElMessage.error("上传有误,详情请看Excel附件 ！");
			downloadFile.downloadError(res.data, "回传指定库存至平台异常结果.xlsx");
		} else {
			ElMessage.success("导入成功！");
			handleQuery(); // 刷新表格数据
		}
		uploadDialogRef.value.hide();
	}).catch(e => {
		ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
		uploadDialogRef.value.hide();
	}).finally(() => {
		state.uploadLoading = false;
	});
}

function exportSkuSpec() {
	// 使用已维护的 state.ids（由 handleSelectionChange 函数维护）
	const idList = state.ids && state.ids.length > 0 ? state.ids : [];

	const message = idList.length > 0 ?
		`确认导出选中的 ${idList.length} 条SKU规格数据吗？` :
		'确认导出所有SKU规格数据吗？';

	ElMessageBox.confirm(message, '导出确认', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	}).then(() => {
		state.downLoadingTemp = true;
		listApi.downloadSkuSpec({
			ids: idList,
			skuType: state.queryParams.skuType,
			skuQueryType: state.queryParams.skuQueryType,
			search: state.queryParams.search,
			platformCode: state.queryParams.platformCode,
			qtySwitch: state.queryParams.qtySwitch,
			hrnType: state.queryParams.hrnType,
			sheinType: state.queryParams.sheinType
		}).then(res => {
			downloadFile.downloadError(res.data, "SKU箱规信息.xlsx");
			ElMessage.success('导出成功');
			state.downLoadingTemp = false;
		}).catch((error) => {
			ElMessage.error('导出失败: ' + (error.response?.data?.message || error.message || '未知错误'));
			console.error('导出失败:', error);
			state.downLoadingTemp = false;
		});
	}).catch(() => {
		ElMessage.info('已取消导出');
	});
}

function exportSaleInventory() {
	// 使用已维护的 state.ids（由 handleSelectionChange 函数维护）
	const idList = state.ids && state.ids.length > 0 ? state.ids : [];

	const message = idList.length > 0 ?
		`确认导出选中的 ${idList.length} 条销售库存数据吗？` :
		'确认导出所有销售库存数据吗？';

	ElMessageBox.confirm(message, '导出确认', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	}).then(() => {
		state.downLoadingSaleInventory = true;
		listApi.downloadSaleInventory({
			ids: idList,
			skuType: state.queryParams.skuType,
			skuQueryType: state.queryParams.skuQueryType,
			search: state.queryParams.search,
			platformCode: state.queryParams.platformCode,
      platformCodeList: state.queryParams.platformCodeList,
			qtySwitch: state.queryParams.qtySwitch,
      synStatus: state.queryParams.synStatus,
			hrnType: state.queryParams.hrnType,
			sheinType: state.queryParams.sheinType,
			skuRegions: state.queryParams.skuRegions,
			locationType: state.queryParams.locationType,
			asin: state.queryParams.asin
		}).then(res => {
			downloadFile.downloadError(res.data, "销售库存信息.xlsx");
			ElMessage.success('导出成功');
			state.downLoadingSaleInventory = false;
		}).catch((error) => {
			ElMessage.error('导出失败: ' + (error.response?.data?.message || error.message || '未知错误'));
			console.error('导出失败:', error);
			state.downLoadingSaleInventory = false;
		});
	}).catch(() => {
		ElMessage.info('已取消导出');
	});
}

onMounted(() => {
	handleQuery();
	warehouseList();
	selectPlatform();
	getUserSkuRegions();
});


</script>
<style scoped="scoped">
.main-sty.el-white-bg {
	margin: 1px;
	padding: 5px;
}

.my-custom-header {
	margin-bottom: 0 !important;
}

.nested-table {
	padding: 5px;
}

.image-slot {
	display: flex;
	justify-content: center;
	align-items: center;
	width: 50px;
	height: 50px;
	background: #f5f7fa;
	color: #909399;
	font-size: 12px;
}

.el-table {
	margin-bottom: 20px;
}

.qty-bold-text {
	font-weight: 700;
}

:deep(.qty-bold .cell) {
	font-weight: 700 !important;
}

:deep(.el-table__expanded-cell) {
	padding: 20px 50px !important;
}

:deep(.el-table__expand-icon) {
	margin-right: 10px;
}

.compact-query-form {
	margin-bottom: 4px;
}

.compact-query-form:deep(.el-space) {
	align-items: center;
}

.compact-query-form:deep(.el-space__item) {
	display: flex;
	align-items: center;
}

.compact-query-form:deep(.el-button + .el-button) {
	margin-left: 4px;
}

/* 自定义按钮大小 - 介于small和default之间 */
:deep(.el-button--small) {
	--el-button-size: 28px;
	height: 28px;
	padding: 7px 8px;
	font-size: 13px;
}

:deep(.el-button--small.is-circle) {
	padding: 7px;
}

:deep(.el-button--small [class*=el-icon] + span) {
	margin-left: 4px;
}

.search-wrapper {
	display: inline-flex;
	align-items: stretch;
	border-radius: 4px;
	overflow: hidden;
}

.search-select,
.search-input {
	border: none !important;
	border-radius: 0 !important;
	box-shadow: none !important;
}

.search-select {
	width: 110px;
}

.search-input {
	flex: 1;
}

.search-input:deep(.el-input-group__append) {
	padding: 0 6px;
}

.platform-select :deep(.el-select__tags) {
	flex-wrap: nowrap;
	overflow: hidden;
}

.platform-select :deep(.el-select__tags > span) {
	display: inline-flex;
	flex-wrap: nowrap;
	max-width: 100%;
}

.platform-select :deep(.el-select__input) {
	flex-grow: 0 !important;
	width: 0 !important;
	min-width: 0 !important;
	margin-left: 0;
}

.platform-select :deep(.el-select__input:focus) {
	width: 48px !important;
}

.platform-select :deep(.el-input__inner) {
	height: 32px !important;
}
</style>
