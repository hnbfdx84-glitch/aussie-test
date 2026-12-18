<template>
	<div class="con-header">
		<div style="display: flex; justify-content: space-between; align-items: center;">
			<el-tabs v-model="orderType" @tab-change="refreshTable" :key="counter" style="flex: 1;">
				<el-tab-pane v-for="item in orderTypeList" :key="item.id" :label="item.name" :name="item.id">
				</el-tab-pane>
			</el-tabs>
			<!-- 统计信息 -->
			<div style="font-size: 14px; color: #999999; white-space: nowrap; margin-left: 20px;">
				当前共(<span style="color: red">{{ totalCount }}</span>)条订单，已选择(<span style="color: red">{{ selectedCount
				}}</span>)条
			</div>
		</div>
		<el-row>
			<el-space>
				<!-- 平台选择下拉 - 仅在ALL平台显示，勾选后不立即查询 -->
				<el-select v-if="props.platformCode === 'ALL'" v-model="selectedPlatforms" multiple clearable
					class="platform-select" placeholder="选择平台" style="width: 160px" @change="onPlatformChange"
					collapse-tags>
					<template #header>
						<el-checkbox v-model="platformCheckAll" :indeterminate="platformIndeterminate"
							style="display: flex; height: unset;" @change="handlePlatformCheckAll">
							全选
						</el-checkbox>
					</template>
					<el-option v-for="platform in platformList" :key="platform.platformCode"
						:label="platform.platformName" :value="platform.platformCode"></el-option>
				</el-select>

				<!-- 统一的细分站点选择器 - 当同时选择HRN和SHEIN时显示 -->
				<el-select v-if="shouldShowCombinedSubsites" v-model="operatorType" clearable placeholder="细分站点"
					style="width: 115px" @change="searchConfirm">
					<el-option-group v-if="containsPlatform('AU_HRN')" label="HRN平台">
						<el-option label="AU_HRN" value="AU_HRN"></el-option>
						<el-option label="IE_HRN" value="IE_HRN"></el-option>
						<el-option label="UK_HRN" value="UK_HRN"></el-option>
					</el-option-group>
					<el-option-group v-if="containsPlatform('SHEIN') && shopNameAndAlias.length > 0" label="SHEIN站点">
						<el-option v-for="site in shopNameAndAlias" :key="site.value" :label="site.name"
							:value="site.value" />
					</el-option-group>
				</el-select>

				<!-- 只在HRN平台显示（不与SHEIN同时选择） -->
				<el-select v-else-if="shouldShowHRNOnly" v-model="operatorType" clearable placeholder="细分站点"
					style="width: 115px" @change="searchConfirm">
					<el-option label="AU_HRN" value="AU_HRN"></el-option>
					<el-option label="IE_HRN" value="IE_HRN"></el-option>
					<el-option label="UK_HRN" value="UK_HRN"></el-option>
				</el-select>

				<!-- 只在SHEIN平台显示（不与HRN同时选择） -->
				<el-select v-else-if="shouldShowSHEINOnly" v-model="operatorType" clearable placeholder="细分站点"
					style="width: 115px" @change="searchConfirm">
					<el-option v-for="site in shopNameAndAlias" :key="site.value" :label="site.name"
						:value="site.value" />
				</el-select>

				<!-- ERP历史订单状态下拉 -->
				<el-select v-if="orderType === ''" v-model="erpOrderStatus" clearable placeholder="订单状态"
					style="width: 130px" @change="searchConfirm">
					<el-option label="待发货审核" value="1"></el-option>
					<el-option label="待发货" value="2"></el-option>
					<el-option label="已发货" value="3"></el-option>
					<el-option label="问题件" value="4"></el-option>
					<el-option label="缺货" value="5"></el-option>
					<el-option label="冻结" value="6"></el-option>
					<el-option label="作废" value="7"></el-option>
				</el-select>

				<!-- 只在NETO平台显示 -->
				<!-- <el-select 
					v-if="props.platformCode === 'NETO'"
					v-model="operatorType" 
					clearable 
					placeholder="细分平台" 
					style="width: 115px"
					@change="searchConfirm"
				>
					<el-option label="NETO" value="NETO"></el-option>
					<el-option label="NETO_S" value="NETO_S"></el-option>
				</el-select> -->

				<el-select v-if="orderType === '-1'" v-model="pushStatus" clearable placeholder="推送状态"
					style="width: 115px" @change="searchConfirm">
					<!-- <el-option label="推送状态" :value="null" /> -->
					<el-option label="未推送" :value="0" />
					<el-option label="已推送" :value="1" />
				</el-select>

				<!-- 整合搜索条件 -->
				<div class="integrated-search-group">
					<el-select v-model="searchType" placeholder="搜索类型" class="search-type-select">
						<el-option v-if="orderType === '-1'" label="订单号" value="orderId"></el-option>
						<el-option v-else label="参考编号" value="orderId"></el-option>
						<el-option v-if="orderType !== '-1'" label="订单号" value="orderItemId"></el-option>
						<el-option label="平台SKU" value="platformSku"></el-option>
						<el-option v-if="orderType !== '-1'" label="仓库SKU" value="warehouseSku"></el-option>
						<el-option v-if="orderType !== '-1'" label="仓库单号" value="warehouseOrderId"></el-option>
						<el-option v-if="orderType !== '-1'" label="物流单号" value="trackingNumber"></el-option>
					</el-select>
					<el-input v-model="searchValue" clearable placeholder="多个请使用空格或逗号分隔" class="search-value-input"
						@keyup.enter="searchConfirm" />
				</div>

				<!-- 自定义标记下拉 -->
				<el-select v-if="orderType !== '-1'" v-model="orderTagId" clearable filterable placeholder="自定义标记"
					style="width: 150px" @change="searchConfirm">
					<el-option v-for="tag in orderTagList" :key="tag.id" :label="tag.name" :value="tag.id"></el-option>
				</el-select>

				<el-select v-if="containsPlatform('AMAZON') && orderType === '-1'" v-model="orderDescription" clearable
					filterable placeholder="配运仓库" style="width: 150px" @change="searchConfirm">
					<el-option label="QLW_WPU1" value="QLW_WPU1"></el-option>
					<el-option label="ICUBIC_WPU2" value="ICUBIC_WPU2"></el-option>
					<el-option label="KDL_WPU5" value="KDL_WPU5"></el-option>
					<el-option label="KDL_WPU8" value="KDL_WPU8"></el-option>
					<el-option label="QLW2_WPU7" value="QLW2_WPU7"></el-option>
				</el-select>

				<!-- 仓库搜索 - 只在AU_TNW平台显示 -->
				<el-select v-if="containsPlatform('AU_TNW') && orderType === '-1'" v-model="orderDescription" clearable
					filterable placeholder="TNW配运仓库" style="width: 150px" @change="searchConfirm">
					<el-option v-for="code in tnwWarehouseCodes" :key="code" :label="code" :value="code"></el-option>
				</el-select>

				<!-- Label状态搜索 - 只在AU_TNW平台显示 -->
				<el-select v-if="containsPlatform('AU_TNW') && orderType === '-1'" v-model="labelStatus" clearable
					placeholder="Label状态" style="width: 150px" @change="searchConfirm">
					<el-option label="未生成" value="0"></el-option>
					<el-option label="已生成" value="1"></el-option>
				</el-select>

				<el-button type="primary" @click="searchConfirm" size="small" :loading="searchLoading">
					<el-icon style="font-size: 14px;">
						<search />
					</el-icon>
					<span>查询</span>
				</el-button>
				<el-button type="info" @click="saveSearch" size="small">保存查询</el-button>
				<el-button @click="resetSearch" :icon="Refresh" size="small">重置</el-button>
				<el-button @click="toggleAdvanced" size="small" plain>
					<el-icon style="font-size: 14px;">
						<component :is="advancedExpanded ? ArrowUp : ArrowDown" />
					</el-icon>
					<span>{{ advancedExpanded ? '收起' : '高级搜索' }}</span>
				</el-button>
				<el-select v-model="generalSearchParam" @change="changeGeneralSearch" size="small" clearable filterable
					placeholder="常用搜索" style="width: 120px">
					<el-option v-for="item in generalSearchList" :key="item.id" :label="item.searchName"
						:value="item.searchValue">
						{{ item.searchName }} <el-button @click.stop="delData(item.id)" :icon="Delete"
							style="position: absolute;top:8px;right: 8px;height: 10px;width: 5px;color: red"
							circle></el-button>
					</el-option>
				</el-select>
				<el-button type="primary" @click="syncOrders" :loading="syncLoading" size="small"
					v-if="orderType === '-1'">
					<el-icon style="font-size: 14px;">
						<refresh />
					</el-icon>
					<span>同步订单</span>
				</el-button>
				<el-button type="success" @click="pushOrders" :loading="pushLoading" size="small"
					v-if="orderType === '-1'"
					:disabled="!props.selectedOrderIds || props.selectedOrderIds.length === 0">
					<el-icon style="font-size: 14px;">
						<upload />
					</el-icon>
					<span>推送订单</span>
				</el-button>
				<el-button v-if="orderType === '-1' && props.platformCode !== 'ALL'" type="info" size="small"
					@click="handleManualOrder" :icon="DocumentAdd">
					<span>手工建单</span>
				</el-button>
				<el-button v-if="orderType === '-1'" @click="openUpload" :icon="Upload" type="danger" size="small"
					:loading="exportLoading">导入</el-button>
				<el-button @click="handleExport" :icon="Download" type="danger" size="small" :loading="exportLoading"
					v-hasPerm="'erp:fm:export'">导出</el-button>

				<el-button @click="uploadZip" :icon="Upload" v-if="currentPlatformCode === 'FANTASTIC_FURNITURE'"
					type="danger" size="small">导入ZIP</el-button>
				<el-button v-if="orderType === '3'" @click="handleExportPod" :icon="Download" type="danger" size="small"
					:loading="exportPodLoading"
					:disabled="!props.selectedOrderIds || props.selectedOrderIds.length === 0">导出查件信息</el-button>
			</el-space>
		</el-row>
		<UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
		<UploadDialog ref="uploadDialogZipRef" @upload="handleUploadZip"></UploadDialog>
		<!-- 高级搜索区域 -->
		<div class="advanced-search" :class="{ 'advanced-search--expanded': advancedExpanded }">
			<div class="advanced-search__content">
				<el-space wrap size="small">
					<!-- 操作类别 -->
					<el-select v-model="orderCategory" clearable placeholder="操作类别" style="width: 130px"
						@change="searchConfirm">
						<el-option label="自动建单" :value="0" />
						<el-option label="手工建单" :value="1" />
					</el-select>

					<!--          <el-select>-->
					<!--            <el-option v-for="(item) in allPlatformList" :key="item.id" :label="item.platformName" :value="item.platformCode"></el-option>-->
					<!--          </el-select>-->



					<!-- 仓库下拉 -->
					<el-select v-if="orderType !== '-1'" v-model="warehouseIdList" class="platform-select" multiple filterable
						clearable collapse-tags placeholder="配运仓库" style="width: 200px" @change="onWarehouseChange">
						<el-option v-for="warehouse in warehouseList" :key="warehouse.warehouseId"
							:label="warehouse.warehouseName" :value="warehouse.warehouseId"></el-option>
					</el-select>

					<!-- 运输方式下拉 -->
					<el-select v-if="orderType !== '-1'" v-model="selectedLogisticsIds" class="platform-select" multiple
						filterable clearable collapse-tags placeholder="运输方式" style="width: 200px" @change="onLogisticsChange"
						remote :remote-method="onLogisticsRemoteMethod" reserve-keyword>
						<el-option v-for="logistics in logisticsTypeList" :key="logistics.logisticsId"
							:label="logistics.logisticsName" :value="logistics.logisticsId"></el-option>
					</el-select>

					<!-- 买家ID搜索 -->
					<el-select v-model="buyerIdList" class="platform-select" filterable remote multiple clearable
						reserve-keyword collapse-tags placeholder="买家ID" style="width: 200px">
						<el-option v-for="item in selectBuyerIdList" :key="item" :label="item" :value="item" />
					</el-select>

					<!-- 收件人搜索 -->
					<el-input v-model="name" clearable placeholder="收件人" style="width: 200px"
						@keyup.enter="searchConfirm" />

					<!-- 销售渠道搜索 -->
					<el-input v-model="salesChannel" clearable placeholder="销售渠道" style="width: 200px"
						@keyup.enter="searchConfirm" />

					<!-- 国家搜索 -->
					<el-select v-model="countryList" class="platform-select" multiple filterable clearable collapse-tags
						collapse-tags-tooltip placeholder="国家" style="width: 200px">
						<el-option v-for="item in countryOptions" :key="item.code" :label="item.name"
							:value="item.code"></el-option>
					</el-select>

          <!-- 邮编搜索 -->
          <el-input v-model="zipcode" clearable placeholder="邮编" style="width: 200px"
                    @keyup.enter="searchConfirm" />

					<el-select v-model="shipByDate" clearable @change="searchConfirm" reserve-keyword
						v-if="orderType !== '-1'" placeholder="最晚发货时间" style="width: 200px">
						<el-option v-for="item in deliveryTimeDeadLine" :key="item.value" :label="item.name"
							:value="item.value" />
					</el-select>
					<el-select v-model="buyerMsgFlag" clearable @change="searchConfirm" reserve-keyword
						placeholder="买家是否留言" style="width: 200px">
						<el-option v-for="item in [{ name: '有买家留言', value: 1 }, { name: '无买家留言', value: 0 }]"
							:key="item.value" :label="item.name" :value="item.value" />
					</el-select>

					<el-select v-if="orderType === '-1'" v-model="skuRelationFlag" clearable @change="searchConfirm"
						reserve-keyword placeholder="SKU配对状态" style="width: 200px">
						<el-option v-for="item in [{ name: '缺失配对', value: 1 }, { name: '正常配对', value: 0 }]"
							:key="item.value" :label="item.name" :value="item.value" />
					</el-select>
					<el-select v-if="orderType !== '-1'" v-model="uploadTrackingFlag" clearable @change="searchConfirm"
						reserve-keyword placeholder="跟踪号回传状态" style="width: 200px">
						<el-option v-for="item in [{ name: '已回传', value: 1 }, { name: '未回传', value: 0 }]"
							:key="item.value" :label="item.name" :value="item.value" />
					</el-select>

					<!-- 时间区间范围查询 -->
					<div class="time-filter-group">
						<el-select v-model="timeType" @change="searchConfirm" placeholder="时间类型"
							class="time-type-select">
							<el-option label="创建时间" value="0"></el-option>
							<el-option v-if="orderType !== '-1'" label="审核时间" value="1"></el-option>
							<el-option v-if="orderType !== '-1'" label="发货时间" value="2"></el-option>
						</el-select>
						<el-date-picker v-model="dateRange" type="datetimerange" range-separator="至"
							start-placeholder="开始时间" end-placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss"
							value-format="YYYY-MM-DD HH:mm:ss" class="time-range-picker" :shortcuts="dateShortcuts"
							@change="searchConfirm" />
					</div>
					<div v-if="orderType !== '-1'">
						<el-input placeholder="运费占比开始" @input="freightRatioStart = CheckInputFloat(freightRatioStart)"
							v-model="freightRatioStart" style="width: 130px">
							<template #suffix>
								%
							</template>
						</el-input>
						<span> ~ </span>
						<el-input placeholder="运费占比结束" @input="freightRatioEnd = CheckInputFloat(freightRatioEnd)"
							v-model="freightRatioEnd" style="width: 130px">
							<template #suffix>
								%
							</template>
						</el-input>
					</div>
				</el-space>
			</div>
		</div>
	</div>


	<el-dialog v-model="openSaveSearchValueDialog" title="保存搜索" width="500" :before-close="handleClose">
		<el-form label-width="auto" style="max-width: 600px">
			<el-form-item label="名称">
				<el-input v-model="searchName" />
			</el-form-item>
		</el-form>
		<template #footer>
			<div class="dialog-footer">
				<el-button @click="handleClose">取消</el-button>
				<el-button type="primary" v-loading="saveSearchLoading" @click="saveSearchParam">
					提交
				</el-button>
			</div>
		</template>
	</el-dialog>

</template>

<script setup>
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'
import { ArrowDown, ArrowUp, DocumentAdd, Download, Refresh, Search, Upload, Delete } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import orderListApi from '@/api/amazon/order/orderListApi.js';
import { useDark } from '@vueuse/core';
import { platformList as allPlatform } from '@/api/amazon/platform/platform.js';
import downloadFile from "@/utils/download-handler";
import { handleMaybeAsyncExport } from "@/utils/download-center-export.js";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import { CheckInputFloat, CheckInputIntLGZero } from "@/utils";
import { deleteDept } from "@/api/sys/admin/dept";


// 黑夜模式状态
const isDark = useDark();

const emit = defineEmits(['refreshTable', "downloadOrderlist", "changePlatform", "manualOrder"]);


/**
 * websocket 相关代码
 */
// let jsessionid = localStorage.getItem("jsessionid");
//
// if (jsessionid){
// let websocketService = inject("websocketService")
//
//   console.log(websocketService)
//
//
//   const handleMsg = (event) => {
//     console.log('Received:', event.data);
//   }; // 处理消息方法示例，根据需要实现具体逻辑
//
//   // const sendMessage = () => { websocketService.send('Hello Server'); }; // 发送消息方法示例
//   const listener = { onOpen: () => console.log('Connected'), onMessage: handleMsg };
//   websocketService.addListener(listener)
//
//
// }








const props = defineProps({
	platformCode: {
		type: String,
		default: ''
	},
	selectedOrderIds: {
		type: Array,
		default: () => []
	},
	totalCount: {
		type: Number,
		default: 0
	},
	selectedCount: {
		type: Number,
		default: 0
	},
	presaleType: {
		type: String,
		default: ''
	},
	accessoryFlag: {
		type: [String, Boolean],
		default: false
	}
})

// 搜索相关的响应式变量
const orderId = ref('')
const platformSku = ref('')
const searchName = ref(null)
const warehouseSku = ref('')
const name = ref('')
const zipcode = ref('')
const orderItemId = ref('')
const shipByDate = ref(null)
const buyerMsgFlag = ref(null)
const warehouseOrderId = ref('')
const trackingNumber = ref('')
const orderTagId = ref('')
const orderDescription = ref('')
const labelStatus = ref('')
const orderType = ref('')
const timeType = ref('0')
const operatorType = ref('')
const syncLoading = ref(false)
const generalSearchParam = ref(null)
const pushLoading = ref(false)
const openSaveSearchValueDialog = ref(false)
const pushStatus = ref(null)
const orderCategory = ref(null)
const dateRange = ref([])
const orderTagList = ref([])
const buyerIdList = ref([])
const advancedExpanded = ref(false)
const warehouseIdList = ref([])
const supplierCodes = ref([])
const selectedLogisticsIds = ref([])
const warehouseId = ref('')
const logisticsId = ref('')
const warehouseList = ref([])
const logisticsTypeList = ref([])
const exportLoading = ref(false)
const exportPodLoading = ref(false)
const erpOrderStatus = ref('')
const uploadDialogRef = ref()
const uploadDialogZipRef = ref()
const timeZoneWorldRef = ref()
const salesChannel = ref('')
const selectedPlatforms = ref([])
const platformCheckAll = ref(false)
const platformIndeterminate = ref(false)
const platformList = ref([])
const countryList = ref([])
const countryOptions = ref([])
const selectBuyerIdList = ref([])
const skuRelationFlag = ref(null)
const uploadTrackingFlag = ref(null)
const shopNameAndAlias = ref([])
const saveSearchLoading = ref(false)
const generalSearchList = ref([])
const searchLoading = ref(false)
const freightRatioStart = ref(null)
const freightRatioEnd = ref(null)
const tnwWarehouseCodes = ref([])
const allPlatformList = ref([])


let { proxy } = getCurrentInstance();

// 整合搜索相关变量
const searchType = ref('orderId')
const searchValue = ref('')

// 搜索字段映射
const searchFieldMap = {
	orderId: ref(orderId),
	orderItemId: ref(orderItemId),
	platformSku: ref(platformSku),
	warehouseSku: ref(warehouseSku),
	warehouseOrderId: ref(warehouseOrderId),
	trackingNumber: ref(trackingNumber)
}

const deliveryTimeDeadLine = ref([
	{
		name: '1天',
		value: 1,
	},
	{
		name: '2天',
		value: 2,
	},
	{
		name: '3天',
		value: 3,
	},
	{
		name: '4天',
		value: 4,
	},
	{
		name: '5天',
		value: 5,
	},
	{
		name: '6天',
		value: 6,
	},
	{
		name: '7天',
		value: 7,
	},
	{
		name: '逾期',
		value: -1
	}
])

// 计算当前使用的平台代码（多选时返回数组，单选时返回字符串）
const currentPlatformCode = computed(() => {
	// 如果是ALL平台，根据选择情况返回
	if (props.platformCode === 'ALL') {
		if (selectedPlatforms.value && selectedPlatforms.value.length > 0) {
			return selectedPlatforms.value.length === 1 ? selectedPlatforms.value[0] : selectedPlatforms.value
		} else {
			// ALL平台下未选择时返回空数组
			return []
		}
	}
	// 否则使用props传入的平台代码
	return props.platformCode
})

// 判断是否包含某个平台（用于特殊平台的UI显示判断）
const containsPlatform = (platformCode) => {
	if (props.platformCode === 'ALL' && selectedPlatforms.value && selectedPlatforms.value.length > 0) {
		return selectedPlatforms.value.includes(platformCode)
	}
	return props.platformCode === platformCode
}

// 检查是否需要显示统一的细分站点选择器
const shouldShowCombinedSubsites = computed(() => {
	if (props.platformCode === 'ALL' && selectedPlatforms.value && selectedPlatforms.value.length > 0) {
		const hasHRN = selectedPlatforms.value.includes('AU_HRN')
		const hasSHEIN = selectedPlatforms.value.includes('SHEIN')
		return hasHRN && hasSHEIN
	}
	return false
})

// 检查是否只显示HRN细分平台（不与SHEIN同时选择）
const shouldShowHRNOnly = computed(() => {
	if (props.platformCode === 'ALL' && selectedPlatforms.value && selectedPlatforms.value.length > 0) {
		const hasHRN = selectedPlatforms.value.includes('AU_HRN')
		const hasSHEIN = selectedPlatforms.value.includes('SHEIN')
		return hasHRN && !hasSHEIN
	}
	return props.platformCode === 'AU_HRN'
})

// 检查是否只显示SHEIN细分站点（不与HRN同时选择）
const shouldShowSHEINOnly = computed(() => {
	if (props.platformCode === 'ALL' && selectedPlatforms.value && selectedPlatforms.value.length > 0) {
		const hasHRN = selectedPlatforms.value.includes('AU_HRN')
		const hasSHEIN = selectedPlatforms.value.includes('SHEIN')
		return hasSHEIN && !hasHRN
	}
	return props.platformCode === 'SHEIN'
})

// 合并的细分站点选项
const combinedSubsiteOptions = computed(() => {
	const options = []

	// 添加HRN选项
	if (containsPlatform('AU_HRN')) {
		options.push(
			{ label: 'AU_HRN', value: 'AU_HRN', platform: 'AU_HRN' },
			{ label: 'IE_HRN', value: 'IE_HRN', platform: 'AU_HRN' },
			{ label: 'UK_HRN', value: 'UK_HRN', platform: 'AU_HRN' }
		)
	}

	// 添加SHEIN选项
	if (containsPlatform('SHEIN') && shopNameAndAlias.value && shopNameAndAlias.value.length > 0) {
		shopNameAndAlias.value.forEach(site => {
			options.push({
				label: site.name,
				value: site.value,
				platform: 'SHEIN'
			})
		})
	}

	return options
})

// 时间快速选择选项
const dateShortcuts = [
	{
		text: '今天',
		value: () => {
			const today = new Date()
			const start = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0)
			const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)
			return [start, end]
		}
	},
	{
		text: '昨天',
		value: () => {
			const yesterday = new Date()
			yesterday.setDate(yesterday.getDate() - 1)
			const start = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 0, 0, 0)
			const end = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59)
			return [start, end]
		}
	},
	{
		text: '近7天',
		value: () => {
			const start = new Date()
			start.setDate(start.getDate() - 7)
			const end = new Date()
			return [start, end]
		}
	},
	{
		text: '近一个月',
		value: () => {
			const start = new Date()
			start.setMonth(start.getMonth() - 1)
			const end = new Date()
			return [start, end]
		}
	},
	{
		text: '近两个月',
		value: () => {
			const start = new Date()
			start.setMonth(start.getMonth() - 2)
			const end = new Date()
			return [start, end]
		}
	},
	{
		text: '近三个月',
		value: () => {
			const start = new Date()
			start.setMonth(start.getMonth() - 3)
			const end = new Date()
			return [start, end]
		}
	},
	{
		text: '本月',
		value: () => {
			const today = new Date()
			const start = new Date(today.getFullYear(), today.getMonth(), 1, 0, 0, 0)
			const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59)
			return [start, end]
		}
	},
	{
		text: '上月',
		value: () => {
			const today = new Date()
			const start = new Date(today.getFullYear(), today.getMonth() - 1, 1, 0, 0, 0)
			const end = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59)
			return [start, end]
		}
	}
]

// 订单类型列表
const orderTypeList = [
	// { id: "-1", name: "平台订单" },
	// { id: "1", name: "待发货审核" },
	// { id: "2", name: "待发货" },
	// { id: "3", name: "已发货" },
	// { id: "6", name: "冻结" },
	// { id: "5", name: "缺货" },
	// { id: "4", name: "问题件" },
	// { id: "7", name: "作废" },
	{ id: "", name: "订单列表" }
]

const orderStatusCountMap = {
	// "-1": "notPushOrderCount",
	// "1": "waitAuditCount",
	// "2": "waitShippingCount",
	// "3": "shippedCount",
	// "4": "questionOrderCount",
	// "5": "lowStockCount",
	// "6": "freezeCount",
	// "7": "cancalOrderCount",
	"": "totalOrder"
}

const orderStatusMap = ref({})

async function saveSearch() {
	searchName.value = null;
	openSaveSearchValueDialog.value = true
}
async function handleClose() {
	openSaveSearchValueDialog.value = false
}

async function delData(id) {

	ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning',
	})
		.then(() => {
			orderListApi.delGeneralSearch(id).then(res => {
				if (res.code === '201') {
					ElMessage.success("操作成功")
				} else {
					ElMessage.error(res.msg)
				}
				getGeneralSearch(Array.isArray(currentPlatformCode.value) ? "ALL" : currentPlatformCode.value);
			})
		})
		.catch(() => ElMessage.info('已取消删除'));


}

async function changeGeneralSearch(val) {
	let queryParam = null;
	if (val) {
		queryParam = JSON.parse(val);
		buyerMsgFlag.value = queryParam.buyerMsgFlag;
		orderId.value = queryParam.orderId;
		shipByDate.value = queryParam.shipByDate;
		platformSku.value = queryParam.platformSku;
		warehouseSku.value = queryParam.warehouseSku;
		name.value = queryParam.name;
    zipcode.value = queryParam.zipcode;
		orderItemId.value = queryParam.orderItemId;
		warehouseOrderId.value = queryParam.warehouseOrderId;
		trackingNumber.value = queryParam.trackingNumber;
		orderTagId.value = queryParam.orderTagId;
		currentPlatformCode.value = queryParam.platformCodes;
		orderDescription.value = queryParam.originalWarehouse;
		labelStatus.value = queryParam.labelStatus;
		pushStatus.value = queryParam.pushStatus;
		operatorType.value = queryParam.operatorType;
		orderCategory.value = queryParam.orderCategory;
		timeType.value = queryParam.timeType;
		dateRange.value[0] = queryParam.startTime ? queryParam.startTime : null;
		dateRange.value[1] = queryParam.endTime ? queryParam.endTime : null;
		warehouseIdList.value = queryParam.warehouseIdList;
		selectedLogisticsIds.value = queryParam.logisticsIdList || [];
		supplierCodes.value = queryParam.supplierCodes;
		buyerIdList.value = queryParam.buyerIdList;
		warehouseId.value = queryParam.warehouseId;
		logisticsId.value = queryParam.logisticsId;
		salesChannel.value = queryParam.salesChannel;
		selectedPlatforms.value = queryParam.platformCodes;
		countryList.value = Array.isArray(queryParam.countryList)
			? queryParam.countryList
			: (queryParam.country ? [queryParam.country] : []);
		skuRelationFlag.value = queryParam.skuRelationFlag;
		uploadTrackingFlag.value = queryParam.uploadTrackingFlag;
		freightRatioStart.value = queryParam.freightRatioStart;
		freightRatioEnd.value = queryParam.freightRatioEnd;

		// 设置搜索类型和搜索值，用于回显到搜索输入框
		// 按照优先级顺序检查各个搜索字段（使用已设置的字段值，避免重复赋值）
		if (orderId.value) {
			searchType.value = 'orderId';
			searchValue.value = orderId.value;
		} else if (orderItemId.value) {
			searchType.value = 'orderItemId';
			searchValue.value = orderItemId.value;
		} else if (platformSku.value) {
			searchType.value = 'platformSku';
			searchValue.value = platformSku.value;
		} else if (warehouseSku.value) {
			searchType.value = 'warehouseSku';
			searchValue.value = warehouseSku.value;
		} else if (warehouseOrderId.value) {
			searchType.value = 'warehouseOrderId';
			searchValue.value = warehouseOrderId.value;
		} else if (trackingNumber.value) {
			searchType.value = 'trackingNumber';
			searchValue.value = trackingNumber.value;
		} else {
			// 如果都没有值，重置搜索类型和搜索值
			searchType.value = 'orderId';
			searchValue.value = '';
		}
	}

}

async function saveSearchParam() {
	// 先同步搜索输入框的值到对应字段（如果用户输入了搜索值但还没点击查询）
	if (searchValue.value && searchType.value in searchFieldMap) {
		searchFieldMap[searchType.value].value = searchValue.value
	}
	
	const queryParams = {
		orderId: orderId.value,
		buyerMsgFlag: buyerMsgFlag.value,
		shipByDate: shipByDate.value,
		platformSku: platformSku.value,
		warehouseSku: warehouseSku.value,
		name: name.value,
    zipcode: zipcode.value,
		orderItemId: orderItemId.value,
		warehouseOrderId: warehouseOrderId.value,
		trackingNumber: trackingNumber.value,
		orderTagId: orderTagId.value,
		status: orderType.value === '' && erpOrderStatus.value ? erpOrderStatus.value : orderType.value,
		platformCodes: Array.isArray(currentPlatformCode.value) ? currentPlatformCode.value : [currentPlatformCode.value],
		originalWarehouse: orderDescription.value,
		labelStatus: labelStatus.value,
		currentpage: 1,
		pagesize: 10,
		existOriginalOrder: orderType.value === '-1',
		operatorType: operatorType.value,
		pushStatus: (pushStatus.value === null || pushStatus.value === '') ? undefined : Number(pushStatus.value),
		orderCategory: orderCategory.value === null ? undefined : Number(orderCategory.value),
		timeType: timeType.value,
		startTime: dateRange.value && dateRange.value.length > 0 ? dateRange.value[0] : '',
		endTime: dateRange.value && dateRange.value.length > 1 ? dateRange.value[1] : '',
		warehouseIdList: warehouseIdList.value,
		supplierCodes: supplierCodes.value,
		logisticsIdList: selectedLogisticsIds.value,
		buyerIdList: buyerIdList.value,
		warehouseId: warehouseId.value,
		logisticsId: logisticsId.value,
		salesChannel: salesChannel.value,
		countryList: countryList.value,
		skuRelationFlag: skuRelationFlag.value,
		uploadTrackingFlag: uploadTrackingFlag.value,
		freightRatioStart: freightRatioStart.value,
		freightRatioEnd: freightRatioEnd.value,

		// 添加ALL平台标识
		isAllPlatform: props.platformCode === 'ALL'
	}

	if (freightRatioStart.value && freightRatioEnd.value && parseFloat(freightRatioEnd.value) < parseFloat(freightRatioStart.value)) {
		ElMessage.error("运费占比结束必须大于等于运费占比开始"); return
	}
	if (!searchName.value) {
		ElMessage.error("名称不可为空"); return
	}

	let data = {
		platformCode: !Array.isArray(currentPlatformCode.value) ? currentPlatformCode.value : "ALL",
		searchName: searchName.value,
		orderStatus: orderType.value === '' && erpOrderStatus.value ? erpOrderStatus.value : orderType.value,
		searchValue: JSON.stringify(queryParams),
	}
	saveSearchLoading.value = true
	orderListApi.saveSearchParam(data).then(res => {
		saveSearchLoading.value = false
		if (res.code === "201") {
			ElMessage.success(res.msg)
			openSaveSearchValueDialog.value = false
		} else {
			ElMessage.error(res.msg)
		}
		let platfCode = Array.isArray(currentPlatformCode.value) ? "ALL" : currentPlatformCode.value;
		getGeneralSearch(platfCode);
	}).catch(e => {
		saveSearchLoading.value = false
	})



}

// 获取订单标记列表
async function fetchOrderTagList() {
	try {
		const res = await orderListApi.getOrderTagList()
		if (res.code === '200' || res.code === '201') {
			orderTagList.value = res.data || []
		}
	} catch (error) {
		// console.error('获取订单标记列表失败:', error)
	}
}

// async function remoteMethod(val) {

// 	await orderListApi.getOrderBuyId({
// 		buyerId: val,
// 		platformCode: currentPlatformCode.value,
// 	}).then(res => {
// 		selectBuyerIdList.value = res.data
// 	})

// }

// 获取买家ID列表
async function fetchOrderBuyerIdList() {
	try {
		// 对于多平台选择，使用第一个平台

		let platformCodes = Array.isArray(currentPlatformCode.value) ? currentPlatformCode.value : [currentPlatformCode.value]

		const res = await orderListApi.getOrderBuyId({
			platformCodes: platformCodes,
		})
		if (res.code === '200' || res.code === '201') {
			selectBuyerIdList.value = res.data
		}
	} catch (error) {
		console.error('获取买家ID列表失败:', error)
	}
}


// 获取国家列表
async function fetchCountryList() {
	try {
		const res = await orderListApi.getCountryList()
		if (res.code === '200' || res.code === '201') {
			countryOptions.value = res.data || []
		}
	} catch (error) {
		// console.error('获取国家列表失败:', error)
	}
}



// 获取平台列表
async function fetchPlatformList() {
	try {
		const res = await orderListApi.getUserPlatformSortList()
		if (res.code === '200' || res.code === '201') {
			platformList.value = res.data || []
		}
	} catch (error) {
		console.error('获取平台列表失败:', error)
	}
}

// 获取仓库列表
async function fetchWarehouseList() {
	try {
		const res = await orderListApi.getOrderWarehouseList()
		if (res.code === '200' || res.code === '201') {
			warehouseList.value = res.data || []
		}
	} catch (error) {
		console.error('获取仓库列表失败:', error)
	}
}

function onLogisticsChange() {
	supplierCodes.value = selectedLogisticsIds.value
		.map(id => logisticsTypeList.value.find(item => item.logisticsId === id)?.shoppingCode)
		.filter(Boolean)
}

// 获取运输方式列表
async function fetchLogisticsTypeList(data) {
	try {
		const res = await orderListApi.getLogisticsTypeListByOther(data)
		if (res.code === '200' || res.code === '201') {
			const list = res.data || []
			selectedLogisticsIds.value.forEach(id => {
				if (!list.some(item => item.logisticsId === id)) {
					const selected = logisticsTypeList.value.find(item => item.logisticsId === id)
					if (selected) list.unshift(selected)
				}
			})
			logisticsTypeList.value = list
		}
	} catch (error) {
		console.error('获取运输方式列表失败:', error)
	}
}

// 获取TNW仓库代码列表
async function fetchTnwWarehouseCodes() {
	try {
		const res = await orderListApi.getTnwWarehouseCodes()
		if (res.code === '200' || res.code === '201') {
			tnwWarehouseCodes.value = res.data || []
		}
	} catch (error) {
		console.error('获取TNW仓库代码列表失败:', error)
	}
}

// 仓库变化时的处理
async function onWarehouseChange(value) {
	// 清空运输方式选择
	selectedLogisticsIds.value = []
	supplierCodes.value = []
	let data = {}
	// 根据选择的仓库获取对应的运输方式
	if (value && value.length > 0) {
		data = {
			warehouseIdStr: value.join(','),
			logisticsName: '',
		}
		// 将多个仓库ID用逗号连接传递给接口
		await fetchLogisticsTypeList(data)
	} else {
		// 如果取消选择仓库，获取所有运输方式列表
		await fetchLogisticsTypeList(data)
	}
}

// 运输方式远程搜索方法
async function onLogisticsRemoteMethod(query) {
	console.log('运输方式远程搜索:', query)

	const data = {}

	// 如果有查询字符串，添加搜索条件
	if (query) {
		data.logisticsName = query
	}

	// 如果有选择的仓库，添加仓库条件
	if (warehouseIdList.value && warehouseIdList.value.length > 0) {
		data.warehouseIdStr = warehouseIdList.value.join(',')
	}

	// 根据筛选条件获取运输方式列表
	await fetchLogisticsTypeList(data)
}

// 平台勾选只更新条件，订单列表等到点击查询按钮再请求
function applyPlatformSelection(value) {
	operatorType.value = ''
	orderDescription.value = ''
	labelStatus.value = ''
	getGeneralSearch(value)
	emit("changePlatform", value)
}

function onPlatformChange(value) {
	applyPlatformSelection(value)
}

function handlePlatformCheckAll(checked) {
	platformIndeterminate.value = false
	const codes = checked ? platformList.value.map((item) => item.platformCode) : []
	selectedPlatforms.value = codes
	applyPlatformSelection(codes)
}

// 切换高级搜索展开状态
function toggleAdvanced() {
	advancedExpanded.value = !advancedExpanded.value
}

// 初始化搜索条件
function initSearchParams() {
	orderId.value = ''
	platformSku.value = ''
	warehouseSku.value = ''
	name.value = ''
  zipcode.value = ''
	orderItemId.value = ''
	warehouseOrderId.value = ''
	trackingNumber.value = ''
	orderTagId.value = ''
	orderDescription.value = ''
	labelStatus.value = ''
	orderType.value = ''
	operatorType.value = ''
	pushStatus.value = null
	orderCategory.value = null
	dateRange.value = []
	buyerIdList.value = []
	warehouseIdList.value = []
	selectedLogisticsIds.value = []
	supplierCodes.value = []
	warehouseId.value = ''
	logisticsId.value = ''
	erpOrderStatus.value = ''
	selectedPlatforms.value = []
	salesChannel.value = ''
	countryList.value = []
	skuRelationFlag.value = null
	buyerMsgFlag.value = null
	shipByDate.value = null
	uploadTrackingFlag.value = null
	// 重置整合搜索
	searchType.value = 'orderId'
	searchValue.value = ''
	timeType.value = null
}

// 监听平台变化，重置所有搜索条件
watch(() => props.platformCode, (newVal, oldVal) => {
	if (newVal !== oldVal) {
		initSearchParams()

		// 如果变化后是ALL平台，获取平台列表
		if (newVal === 'ALL') {
			fetchPlatformList()
		}

		// if (newVal === 'SHEIN') {
		// 	fetchShopNameAndAlias(newVal)
		// }

		// 重新获取国家列表
		fetchCountryList()
		// 重新获取买家ID列表
		fetchOrderBuyerIdList()
		getGeneralSearch(newVal)
		resetSearchNotRefresh();
		// 如果有平台代码，刷新表格
		// if (newVal) {
		refreshTable()
		// }
	}
}, { immediate: true })

watch(
	() => [selectedPlatforms.value, platformList.value],
	() => {
		const selected = selectedPlatforms.value || []
		const total = platformList.value.length
		if (!total || selected.length === 0) {
			platformCheckAll.value = false
			platformIndeterminate.value = false
			return
		}
		const allSelected = platformList.value.every((item) => selected.includes(item.platformCode))
		platformCheckAll.value = allSelected
		platformIndeterminate.value = !allSelected
	},
	{ deep: true }
)

// 监听平台选择变化，处理SHEIN店铺数据
watch(() => selectedPlatforms.value, (newVal, oldVal) => {
	if (props.platformCode === 'ALL') {
		// 检查是否选择了SHEIN
		if (newVal && newVal.includes('SHEIN')) {
			// 如果之前没有选择SHEIN，现在选择了，获取店铺数据
			if (!oldVal || !oldVal.includes('SHEIN')) {
				fetchShopNameAndAlias('SHEIN')
			}
		} else {
			// 如果取消选择SHEIN，清空店铺数据
			if (oldVal && oldVal.includes('SHEIN')) {
				shopNameAndAlias.value = []
			}
		}
	}
}, { deep: true })

function getAllPlatform() {
	allPlatform({}).then(res => {
		allPlatformList.value = res.data
	})
}
// 组件挂载时初始化
onMounted(() => {
	// 获取基础数据列表
	// getAllPlatform()
	getGeneralSearch()
	fetchOrderTagList()
	fetchWarehouseList() // 初始化仓库列表
	fetchLogisticsTypeList({}) // 初始化所有运输方式列表
	fetchTnwWarehouseCodes() // 获取TNW仓库代码列表
	// 如果是ALL平台，获取平台列表
	if (props.platformCode === 'ALL') {
		fetchPlatformList()
	}
	// nextTick(() => {
	// 	pushOrderStatusCount({ platformCodes: Array.isArray(currentPlatformCode.value) ? currentPlatformCode.value : (currentPlatformCode.value ? [currentPlatformCode.value] : []) });
	// })
	// 如果没有平台代码，进行初始化
	if (!props.platformCode) {
		initSearchParams()
		fetchCountryList()
		fetchOrderBuyerIdList()
	}
})



// 重置搜索
function resetSearch() {
	// 保存当前的orderType值
	const currentOrderType = orderType.value

	// 重置所有搜索条件，但保持当前的orderType
	orderId.value = ''
	platformSku.value = ''
	warehouseSku.value = ''
	name.value = ''
  zipcode.value = ''
	orderItemId.value = ''
	warehouseOrderId.value = ''
	trackingNumber.value = ''
	orderTagId.value = ''
	orderDescription.value = ''
	labelStatus.value = ''
	operatorType.value = ''
	pushStatus.value = null
	orderCategory.value = null
	dateRange.value = []
	buyerIdList.value = []
	warehouseId.value = ''
	logisticsId.value = ''
	warehouseIdList.value = []
	selectedLogisticsIds.value = []
	supplierCodes.value = []
	erpOrderStatus.value = ''
	selectedPlatforms.value = []
	salesChannel.value = ''
	countryList.value = []
	skuRelationFlag.value = null
	buyerMsgFlag.value = null
	shipByDate.value = null
	uploadTrackingFlag.value = null
	// 重置整合搜索
	searchType.value = 'orderId'
	searchValue.value = ''
	freightRatioEnd.value = null;
	freightRatioStart.value = null
	// 保持当前的orderType不变
	orderType.value = currentOrderType
	generalSearchParam.value = null;

	fetchCountryList()
	fetchOrderBuyerIdList()
	// 重置时获取所有运输方式列表
	fetchLogisticsTypeList({})
	refreshTable()
}

function resetSearchNotRefresh() {
	// 保存当前的orderType值
	// 重置所有搜索条件，但保持当前的orderType
	orderId.value = ''
	platformSku.value = ''
	warehouseSku.value = ''
	name.value = ''
  zipcode.value = ''
	orderItemId.value = ''
	warehouseOrderId.value = ''
	trackingNumber.value = ''
	orderTagId.value = ''
	orderDescription.value = ''
	labelStatus.value = ''
	operatorType.value = ''
	pushStatus.value = null
	orderCategory.value = null
	dateRange.value = []
	buyerIdList.value = []
	warehouseId.value = ''
	logisticsId.value = ''
	warehouseIdList.value = []
	selectedLogisticsIds.value = []
	supplierCodes.value = []
	erpOrderStatus.value = ''
	selectedPlatforms.value = []
	salesChannel.value = ''
	countryList.value = []
	skuRelationFlag.value = null
	buyerMsgFlag.value = null
	shipByDate.value = null
	uploadTrackingFlag.value = null
	// 重置整合搜索
	searchType.value = 'orderId'
	searchValue.value = ''
	freightRatioEnd.value = null;
	freightRatioStart.value = null
	generalSearchParam.value = null;
}

//导出订单
async function handleExport() {
	exportLoading.value = true
	try {
		// 重置所有搜索字段
		Object.values(searchFieldMap).forEach(field => field.value = '')

		// 如果有搜索值，设置对应字段
		if (searchValue.value && searchType.value in searchFieldMap) {
			searchFieldMap[searchType.value].value = searchValue.value
		}

		// 构建搜索参数
		const queryParams = {
			timeType: timeType.value,
			orderId: orderId.value,
			platformSku: platformSku.value,
			warehouseSku: warehouseSku.value,
			name: name.value,
      zipcode: zipcode.value,
			orderItemId: orderItemId.value,
			warehouseOrderId: warehouseOrderId.value,
			trackingNumber: trackingNumber.value,
			orderTagId: orderTagId.value,
			status: orderType.value === '' && erpOrderStatus.value ? erpOrderStatus.value : orderType.value,
			platformCodes: null,
			originalWarehouse: orderDescription.value,
			labelStatus: labelStatus.value,
			currentpage: 1,
			pagesize: 10,
			existOriginalOrder: orderType.value === '-1',
			operatorType: operatorType.value,
			pushStatus: (pushStatus.value === null || pushStatus.value === '') ? undefined : Number(pushStatus.value),
			orderCategory: orderCategory.value === null ? undefined : Number(orderCategory.value),
			startTime: dateRange.value && dateRange.value.length > 0 ? dateRange.value[0] : '',
			endTime: dateRange.value && dateRange.value.length > 1 ? dateRange.value[1] : '',
			buyerIdList: buyerIdList.value,
			warehouseId: warehouseId.value,
			logisticsId: logisticsId.value,
			warehouseIdList: warehouseIdList.value,
			supplierCodes: supplierCodes.value,
			salesChannel: salesChannel.value,
			countryList: countryList.value,
			skuRelationFlag: skuRelationFlag.value,
			buyerMsgFlag: buyerMsgFlag.value,
			shipByDate: shipByDate.value,
			uploadTrackingFlag: uploadTrackingFlag.value,
			freightRatioStart: freightRatioStart.value,
			freightRatioEnd: freightRatioEnd.value,
			// 添加ALL平台标识
			isAllPlatform: props.platformCode === 'ALL'
		}
		// AMAOZN平台时添加仓库
		if (containsPlatform('AMAOZN')) {
			queryParams.originalWarehouse = orderDescription.value
		}
		if (freightRatioStart.value && freightRatioEnd.value && parseFloat(freightRatioEnd.value) < parseFloat(freightRatioStart.value)) {
			ElMessage.error("运费占比结束必须大于等于运费占比开始"); return
		}
		// AU_TNW平台时添加仓库和Label状态参数
		if (containsPlatform('AU_TNW')) {
			queryParams.originalWarehouse = orderDescription.value
			queryParams.labelStatus = labelStatus.value
		}
		if (props.selectedOrderIds.length) {
			queryParams.idList = props.selectedOrderIds
		}

		// AU_TNW平台的presale参数处理：根据existOriginalOrder决定是否传递presale参数
		if (props.platformCode === 'AU_TNW') {
			if (queryParams.existOriginalOrder) {
				// orderType为'-1'时的逻辑
				if (props.presaleType === '2') {
					queryParams.presale = null
					queryParams.accessoryFlag = 'true'
				} else {
					queryParams.presale = props.presaleType
				}
			} else {
				// orderType不为'-1'时，presale不传值
				queryParams.presale = null
				// 确保accessoryFlag是布尔值（radio-button的label是字符串，需要转换）
				queryParams.accessoryFlag = props.accessoryFlag === 'true' || props.accessoryFlag === true
			}
		}

		const fileName = orderListApi.buildOrderExportFileName(queryParams)
		await handleMaybeAsyncExport(orderListApi.exportOrderFile(queryParams), (blob) => {
			downloadFile.downloadSuccess(blob, fileName)
		})
	} finally {
		exportLoading.value = false
	}
}

async function handleExportPod() {
	if (!props.selectedOrderIds || props.selectedOrderIds.length === 0) {
		ElMessage.warning('请先选择要导出的订单')
		return
	}
	exportPodLoading.value = true
	try {
		await orderListApi.exportOrderPodFile({
			idList: props.selectedOrderIds
		});
	} finally {
		exportPodLoading.value = false
	}
}

function openUpload() {
	let template = 'platform_order_import_tmp';

	// 处理单个平台的情况
	if (!Array.isArray(currentPlatformCode.value)) {
		if (['CRAZYSALES', 'OTHER'].indexOf(currentPlatformCode.value) !== -1) {
			template = "other_order_import_tmp";
		}
	} else {
		// 处理多平台选择的情况
		const selectedPlatforms = currentPlatformCode.value;
		const hasCrazySalesOrOther = selectedPlatforms.some(platform => ['CRAZYSALES', 'OTHER'].includes(platform));
		const hasOtherPlatforms = selectedPlatforms.some(platform => !['CRAZYSALES', 'OTHER'].includes(platform));

		// 如果同时选择了 CRAZYSALES/OTHER 和其他平台，提示不允许下载
		if (hasCrazySalesOrOther && hasOtherPlatforms) {
			ElMessage.warning('CRAZYSALES或OTHER平台不能与其他平台同时选择进行导入操作');
			return;
		}

		// 如果只选择了 CRAZYSALES 或 OTHER，使用 other_order_import_tmp
		if (hasCrazySalesOrOther) {
			template = "other_order_import_tmp";
		}
	}

	uploadDialogRef.value.show({
		action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
		'template': template,
		'title': "导入平台订单"
	});
}

function handleUploadZip(formDatas) {
	orderListApi.handleUploadZip(formDatas).then(res => {
		uploadDialogZipRef.value.hide();
		if (res.code == '201') {
			ElMessage.success("操作成功")
		} else {
			ElMessage.error(res.msg)
		}
		refreshTable();
	})


}


function pushMsg() {
	// let ws = proxy.$ws;
	// ws.send("Hello World");
}

function uploadZip() {
	uploadDialogZipRef.value.show({
		action: "/erp/api/v1/orderItem/upladFFLabelZip",
		'title': "导入ZIP"
	})
}

function handleUpload(formDatas) {
	if (!(currentPlatformCode.value instanceof Array)) {
		formDatas.append("platformCode", currentPlatformCode.value)
	}
	orderListApi.orderUpload(formDatas).then(res => {
		if ("error" === res.headers.flag) {
			ElMessage.error("上传有误,详情请看Excel附件 ！")
			downloadFile.downloadError(res.data, "errorinfo.xlsx")
		} else {
			ElMessage.success("上传成功！");
		}
		refreshTable();
		uploadDialogRef.value.hide();
	}).catch(e => {
		refreshTable();
		uploadDialogRef.value.hide();
	});

}

// 搜索确认
function searchConfirm() {
	searchLoading.value = true
	try {
		// 重置所有搜索字段
		Object.values(searchFieldMap).forEach(field => field.value = '')

		// 如果有搜索值，设置对应字段
		if (searchValue.value && searchType.value in searchFieldMap) {
			searchFieldMap[searchType.value].value = searchValue.value
		}

		refreshTable()
	} finally {
		nextTick(() => {
			searchLoading.value = false
		})
	}
}


// 刷新表格
function refreshTable() {
	// 重置所有搜索字段
	Object.values(searchFieldMap).forEach(field => field.value = '')
	// 如果有搜索值，设置对应字段
	if (searchValue.value && searchType.value in searchFieldMap) {
		searchFieldMap[searchType.value].value = searchValue.value
	}
	// 构建搜索参数
	let queryParams = {
		orderId: orderId.value,
		buyerMsgFlag: buyerMsgFlag.value,
		shipByDate: shipByDate.value,
		platformSku: platformSku.value,
		warehouseSku: warehouseSku.value,
		name: name.value,
    zipcode: zipcode.value,
		orderItemId: orderItemId.value,
		warehouseOrderId: warehouseOrderId.value,
		trackingNumber: trackingNumber.value,
		orderTagId: orderTagId.value,
		status: orderType.value === '' && erpOrderStatus.value ? erpOrderStatus.value : orderType.value,
		platformCodes: Array.isArray(currentPlatformCode.value) ? currentPlatformCode.value : (currentPlatformCode.value ? [currentPlatformCode.value] : []),
		originalWarehouse: orderDescription.value,
		labelStatus: labelStatus.value,
		currentpage: 1,
		pagesize: 10,
		existOriginalOrder: orderType.value === '-1',
		operatorType: operatorType.value,
		pushStatus: (pushStatus.value === null || pushStatus.value === '') ? undefined : Number(pushStatus.value),
		orderCategory: orderCategory.value === null ? undefined : Number(orderCategory.value),
		timeType: timeType.value,
		startTime: dateRange.value && dateRange.value.length > 0 ? dateRange.value[0] : '',
		endTime: dateRange.value && dateRange.value.length > 1 ? dateRange.value[1] : '',
		warehouseIdList: warehouseIdList.value,
		supplierCodes: supplierCodes.value,
		buyerIdList: buyerIdList.value,
		warehouseId: warehouseId.value,
		logisticsId: logisticsId.value,
		salesChannel: salesChannel.value,
		countryList: countryList.value,
		skuRelationFlag: skuRelationFlag.value,
		uploadTrackingFlag: uploadTrackingFlag.value,
		freightRatioStart: freightRatioStart.value,
		freightRatioEnd: freightRatioEnd.value,
		// 添加ALL平台标识
		isAllPlatform: props.platformCode === 'ALL'
	}

	// debugger
	if (freightRatioStart.value && freightRatioEnd.value && parseFloat(freightRatioEnd.value) < parseFloat(freightRatioStart.value)) {
		ElMessage.error("运费占比结束必须大于等于运费占比开始"); return
	}
	// AMAOZN平台时添加仓库
	if (containsPlatform('AMAOZN')) {
		queryParams.originalWarehouse = orderDescription.value
	}

	// AU_TNW平台时添加仓库和Label状态参数
	if (containsPlatform('AU_TNW')) {
		queryParams.originalWarehouse = orderDescription.value
		queryParams.labelStatus = labelStatus.value
	}

	emit("refreshTable", queryParams)

	// pushOrderStatusCount(queryParams)

}

function getGeneralSearch(platformCode) {
	platformCode = platformCode ? platformCode : 'ALL';
	orderListApi.getGeneralSearch(platformCode).then(res => {
		if (res.code === '201') {
			generalSearchList.value = res.data
		} else {
			generalSearchList.value = []
		}
	})
}

let counter = 0;

// function pushOrderStatusCount(queryParams) {
// 	orderListApi.orderStatusCount(queryParams).then(res => {
// 		orderStatusMap.value = res.data
// 		counter++;
// 	})
// }

// 同步订单
async function syncOrders() {
	syncLoading.value = true
	try {
		// 确定要传递的平台代码
		let platformCode
		if (props.platformCode === 'ALL') {
			// ALL平台模式下直接传递ALL
			platformCode = 'ALL'
		} else {
			// 单平台模式下传递具体平台代码
			platformCode = props.platformCode
		}

		const res = await orderListApi.syncOrders({
			platformCode: platformCode
		})
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('同步订单成功')
			refreshTable()
		} else {
			ElMessage.error(res.msg || '同步订单失败')
		}
	} catch (error) {
		console.error('同步订单失败:', error)
		ElMessage.error('同步订单失败')
	} finally {
		syncLoading.value = false
	}
}

// 推送订单
async function pushOrders() {
	if (!props.selectedOrderIds || props.selectedOrderIds.length === 0) {
		ElMessage.warning('请先选择要推送的订单')
		return
	}
	try {
		pushLoading.value = true
		const res = await orderListApi.pushOrders({
			idList: props.selectedOrderIds
		})
		if (res.code === '200' || res.code === '201') {
			if (res.data && res.data.length > 0) {
				ElMessage.warning(res.data)
			} else {
				ElMessage.success('操作成功')
			}
			refreshTable()
		} else {
			ElMessage.error(res.msg || '推送订单失败')
		}
	} catch (error) {
		console.error('推送订单失败:', error)
		ElMessage.error('推送订单失败')
	} finally {
		pushLoading.value = false
	}
}

// 处理手工建单
function handleManualOrder() {
	emit("manualOrder")
}

async function fetchShopNameAndAlias(platformCode) {
	try {
		let platformId = platformList.value.filter(item => item.platformCode === platformCode)[0].platformId
		const res = await orderListApi.getShopNameAndAliasByPlatformId(platformId);
		shopNameAndAlias.value = res.data;
	} catch (error) {
		console.error('获取店铺名称和别名失败:', error);
		ElMessage.error('获取店铺名称和别名失败');
	}
}

// 暴露方法给父组件
defineExpose({
	orderId,
	platformSku,
	warehouseSku,
	name,
	orderItemId,
	warehouseOrderId,
	trackingNumber,
	orderTagId,
	orderDescription,
	labelStatus,
	orderType,
	operatorType,
	pushStatus,
	orderCategory,
	dateRange,
	warehouseIdList,
	supplierCodes,
	buyerIdList,
	warehouseId,
	logisticsId,
	erpOrderStatus,
	selectedPlatforms,
	platformList,
	currentPlatformCode,
	containsPlatform,
	shouldShowCombinedSubsites,
	shouldShowHRNOnly,
	shouldShowSHEINOnly,
	combinedSubsiteOptions,
	advancedExpanded,
	dateShortcuts,
	salesChannel,
	countryList,
	skuRelationFlag,
	buyerMsgFlag,
	shipByDate,
	searchType,
	searchValue,
	uploadTrackingFlag,
	initSearchParams,
	resetSearch,
	refreshTable,
	toggleAdvanced,
	fetchWarehouseList,
	fetchLogisticsTypeList,
	fetchCountryList,
	fetchOrderBuyerIdList,
	fetchPlatformList,
	onWarehouseChange,
	onPlatformChange,
	onLogisticsRemoteMethod
})
</script>

<style scoped>
.con-header {
	padding: 0px 0px 0px 8px;
	background: var(--el-bg-color);
	border-radius: 4px;
	box-shadow: var(--el-box-shadow-light);
	margin-bottom: 4px;
	height: auto;
}

.el-row {
	margin-top: 4px;
}

.el-space {
	width: 100%;
	flex-wrap: wrap;
	gap: 4px !important;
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

.advanced-search {
	overflow: hidden;
	max-height: 0;
	transition: max-height 0.3s ease, padding 0.3s ease;
	background: var(--el-fill-color-extra-light);
	border-radius: 4px;
	margin-top: 6px;
}

.advanced-search--expanded {
	max-height: 120px;
	padding: 8px 0;
}

.advanced-search__content {
	opacity: 0;
	transition: opacity 0.2s ease 0.1s;
}

.advanced-search--expanded .advanced-search__content {
	opacity: 1;
}

:deep(.el-tabs__header) {
	margin-bottom: 4px;
	background: var(--el-bg-color);
}

:deep(.el-tabs__nav) {
	height: 32px;
	background: var(--el-bg-color);
}

:deep(.el-tabs__item) {
	height: 32px;
	line-height: 32px;
	font-size: 14px;
	font-weight: 500;
	background: var(--el-bg-color);
	color: var(--el-text-color-primary);
	border-bottom: 2px solid transparent;
}

:deep(.el-tabs__item.is-active) {
	background: var(--el-bg-color);
	color: var(--el-color-primary);
	border-bottom-color: var(--el-color-primary);
}

:deep(.el-tabs__item:hover) {
	background: var(--el-fill-color-light);
	color: var(--el-color-primary);
}

:deep(.el-tabs__nav-wrap::after) {
	display: none;
}

:deep(.el-tabs__active-bar) {
	display: none;
}

:deep(.el-input--small .el-input__wrapper) {
	padding: 0 8px;
}

:deep(.el-input--small .el-input__inner) {
	height: 28px;
	font-size: 14px;
}

:deep(.el-button--small) {
	height: 28px;
	padding: 0 12px;
	font-size: 13px;
}

:deep(.el-button--small .el-icon) {
	font-size: 13px;
	margin-right: 2px;
}

:deep(.el-select--small .el-input__wrapper) {
	padding: 0 8px;
}

:deep(.el-select--small .el-input__inner) {
	height: 28px;
	font-size: 14px;
}

:deep(.el-date-editor--small .el-input__wrapper) {
	padding: 0 8px;
}

:deep(.el-date-editor--small .el-input__inner) {
	height: 28px;
	font-size: 14px;
}

/* 时间筛选组合组件样式 */
.time-filter-group {
	display: flex;
	align-items: center;
	border: 1px solid var(--el-border-color);
	border-radius: var(--el-border-radius-base);
	overflow: hidden;
	background: var(--el-bg-color);
}

.time-filter-group .time-type-select {
	width: 120px;
	border-right: 1px solid var(--el-border-color);
}

.time-filter-group .time-range-picker {
	width: 360px;
}

/* 移除内部组件的边框，让它们看起来像一个整体 */
.time-filter-group :deep(.el-input__wrapper) {
	border: none !important;
	box-shadow: none !important;
	border-radius: 0 !important;
}

.time-filter-group :deep(.el-select .el-input__wrapper) {
	border: none !important;
	box-shadow: none !important;
	border-radius: 0 !important;
}

/* 确保内部输入框的高度一致 */
.time-filter-group :deep(.el-input__inner) {
	height: 28px;
}

/* 整合搜索组件样式 */
.integrated-search-group {
	display: flex;
	align-items: center;
	border: 1px solid var(--el-border-color);
	border-radius: var(--el-border-radius-base);
	overflow: hidden;
	background: var(--el-bg-color);
}

.integrated-search-group .search-type-select {
	width: 120px;
	border-right: 1px solid var(--el-border-color);
}

.integrated-search-group .search-value-input {
	width: 260px;
}

/* 移除内部组件的边框，让它们看起来像一个整体 */
.integrated-search-group :deep(.el-input__wrapper) {
	border: none !important;
	box-shadow: none !important;
	border-radius: 0 !important;
}

.integrated-search-group :deep(.el-select .el-input__wrapper) {
	border: none !important;
	box-shadow: none !important;
	border-radius: 0 !important;
}

/* 确保内部输入框的高度一致 */
.integrated-search-group :deep(.el-input__inner) {
	height: 28px;
}
</style>
