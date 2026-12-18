<template>
	<div class="con-header">
		<el-row>
			<el-space>
				<!-- 统一的细分站点选择器 - 当同时选择HRN和SHEIN时显示 -->
<!--				<el-select v-if="shouldShowCombinedSubsites" v-model="operatorType" clearable placeholder="细分站点"-->
<!--					style="width: 115px" @change="searchConfirm">-->
<!--					<el-option-group v-if="containsPlatform('AU_HRN')" label="HRN平台">-->
<!--						<el-option label="AU_HRN" value="AU_HRN"></el-option>-->
<!--						<el-option label="IE_HRN" value="IE_HRN"></el-option>-->
<!--						<el-option label="UK_HRN" value="UK_HRN"></el-option>-->
<!--					</el-option-group>-->
<!--					<el-option-group v-if="containsPlatform('SHEIN') && shopNameAndAlias.length > 0" label="SHEIN站点">-->
<!--						<el-option v-for="site in shopNameAndAlias" :key="site.value" :label="site.name"-->
<!--							:value="site.value" />-->
<!--					</el-option-group>-->
<!--				</el-select>-->

				<!-- 只在HRN平台显示（不与SHEIN同时选择） -->
<!--				<el-select v-else-if="shouldShowHRNOnly" v-model="operatorType" clearable placeholder="细分站点"-->
<!--					style="width: 115px" @change="searchConfirm">-->
<!--					<el-option label="AU_HRN" value="AU_HRN"></el-option>-->
<!--					<el-option label="IE_HRN" value="IE_HRN"></el-option>-->
<!--					<el-option label="UK_HRN" value="UK_HRN"></el-option>-->
<!--				</el-select>-->

				<!-- 只在SHEIN平台显示（不与HRN同时选择） -->
<!--				<el-select v-else-if="shouldShowSHEINOnly" v-model="operatorType" clearable placeholder="细分站点"-->
<!--					style="width: 115px" @change="searchConfirm">-->
<!--					<el-option v-for="site in shopNameAndAlias" :key="site.value" :label="site.name"-->
<!--						:value="site.value" />-->
<!--				</el-select>-->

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

<!--				<el-select v-if="orderType === '-1'" v-model="pushStatus" clearable placeholder="推送状态"-->
<!--					style="width: 115px" @change="searchConfirm">-->
<!--					&lt;!&ndash; <el-option label="推送状态" :value="null" /> &ndash;&gt;-->
<!--					<el-option label="未推送" :value="0" />-->
<!--					<el-option label="已推送" :value="1" />-->
<!--				</el-select>-->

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
						<el-option v-if="containsPlatform('EBAY')" label="eBay ID" value="thirdBuyerId"></el-option>
					</el-select>
					<el-input v-model="searchValue" clearable placeholder="多个请使用空格或逗号分隔" class="search-value-input"
						@keyup.enter="searchConfirm" />
				</div>



				<el-select v-if="containsPlatform('AMAZON') && orderType === '-1'" v-model="orderDescription" clearable
					filterable placeholder="配运仓库" style="width: 150px" @change="searchConfirm">
					<el-option v-for="code in wiWarehouseCodes" :key="code" :label="code" :value="code"></el-option>
				</el-select>

				<el-select v-if="containsPlatform('AMAZON')" v-model="orderClassification" clearable
					filterable placeholder="订单分类" style="width: 110px" @change="searchConfirm">
					<el-option label="WI" value="WI"></el-option>
					<el-option label="FBA" value="AMAZON"></el-option>
					<el-option label="FBM" value="MERCHANT"></el-option>
				</el-select>

				<!-- 仓库搜索 - 只在AU_TNW平台显示 -->
				<el-select v-if="containsPlatform('AU_TNW') && orderType === '-1'" v-model="orderDescription" clearable
					filterable placeholder="配运仓库" style="width: 150px" @change="searchConfirm">
					<el-option v-for="code in tnwWarehouseCodes" :key="code" :label="code" :value="code"></el-option>
				</el-select>

        <el-select v-if="orderType === '3'" v-model="track718LastStatusCodeList" clearable multiple
                   filterable placeholder="最新物流状态" style="width: 150px" @change="searchConfirm">
          <el-option v-for="dict in dictList" :key="dict.value" :label="dict.name" :value="dict.value"></el-option>
        </el-select>

				<el-button type="primary" @click="searchConfirm" size="small" :loading="searchLoading">
					<el-icon style="font-size: 14px;">
						<search />
					</el-icon>
					<span>查询</span>
				</el-button>
				<el-button @click="resetSearch" :icon="Refresh" size="small">重置</el-button>
				<el-button @click="toggleAdvanced" size="small" plain>
					<el-icon style="font-size: 14px;">
						<component :is="advancedExpanded ? ArrowUp : ArrowDown" />
					</el-icon>
					<span>{{ advancedExpanded ? '收起' : '高级搜索' }}</span>
				</el-button>

				<el-button v-hasPerm="'erp:order:export'" @click="handleExport" :icon="Download" type="danger"
					size="small" :loading="exportLoading">导出</el-button>
			</el-space>
		</el-row>
		<UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
		<UploadDialog ref="uploadDialogZipRef" @upload="handleUploadZip"></UploadDialog>
		<UploadDialog ref="uploadCustomerRemarkRef" @upload="doUploadCustomerRemark"></UploadDialog>
		<!-- 高级搜索区域 -->
		<div class="advanced-search" :class="{ 'advanced-search--expanded': advancedExpanded }">
			<div class="advanced-search__content">
				<el-space wrap size="small">

					<!-- 仓库下拉 -->
					<el-select v-if="orderType !== '-1'" v-model="warehouseIdList" multiple filterable clearable
						collapse-tags collapse-tags-tooltip placeholder="配运仓库" style="width: 200px"
						@change="onWarehouseChange">
						<el-option v-for="warehouse in warehouseList" :key="warehouse.warehouseId"
							:label="warehouse.warehouseName" :value="warehouse.warehouseId"></el-option>
					</el-select>

					<!-- 运输方式下拉 -->
					<el-select v-if="orderType !== '-1'" v-model="erpOrderStatus"  clearable
						 placeholder="订单状态" style="width: 200px"
						@change="searchConfirm" >
						<el-option v-for="item in [{'code': 3,'name':'已发货'},{'code': 7,'name':'已作废'}]" :key="item.code"
							:label="item.name" :value="item.code"></el-option>
					</el-select>

					<!-- 买家ID搜索 -->
					<el-select v-model="buyerIdList" filterable remote multiple clearable reserve-keyword collapse-tags
						collapse-tags-tooltip placeholder="买家ID" style="width: 200px" @change="searchConfirm">
						<el-option v-for="item in selectBuyerIdList" :key="item" :label="item" :value="item" />
					</el-select>

					<!-- 收件人搜索 -->
					<el-input v-model="name" clearable placeholder="收件人" style="width: 200px"
						@keyup.enter="searchConfirm" />

					<!-- 销售渠道搜索 -->
					<el-input v-model="salesChannel" clearable placeholder="销售渠道" style="width: 200px"
						@keyup.enter="searchConfirm" />

          <!-- 时间区间范围查询 -->
          <div class="time-filter-group">
            <el-select v-model="timeType" @change="searchConfirm" placeholder="时间类型"
                       class="time-type-select">
              <el-option label="创建时间" value="0"></el-option>
              <el-option label="发货时间" value="2"></el-option>
            </el-select>
            <el-date-picker v-model="dateRange" type="datetimerange" range-separator="至"
                            start-placeholder="开始时间" end-placeholder="结束时间" format="YYYY-MM-DD HH:mm:ss"
                            value-format="YYYY-MM-DD HH:mm:ss" class="time-range-picker" :shortcuts="dateShortcuts"
                            @change="searchConfirm" />
          </div>
<!--					&lt;!&ndash; 国家搜索 &ndash;&gt;-->
<!--					<el-select v-model="country" filterable clearable placeholder="国家" style="width: 200px"-->
<!--						@change="searchConfirm">-->
<!--						<el-option v-for="item in countryList" :key="item.code" :label="item.name"-->
<!--							:value="item.code"></el-option>-->
<!--					</el-select>-->

<!--          &lt;!&ndash; 邮编搜索 &ndash;&gt;-->
<!--          <el-input v-model="zipcode" clearable placeholder="邮编" style="width: 200px"-->
<!--                    @keyup.enter="searchConfirm" />-->



					<!-- 承运商名称下拉 - 仅非ALL平台显示 -->
<!--					<el-select v-if="props.platformCode && props.platformCode !== 'ALL' && orderType !== '-1'" v-model="supplierName" clearable filterable-->
<!--						placeholder="承运商名称" style="width: 200px" @change="searchConfirm">-->
<!--						<el-option v-for="item in supplierNameList" :key="item" :label="item" :value="item" />-->
<!--					</el-select>-->

				</el-space>
			</div>
		</div>
	</div>



</template>

<script setup>
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue'
import {
  ArrowDown,
  ArrowUp,
  Delete,
  DocumentAdd,
  Download,
  Lock,
  Refresh,
  Search,
  Upload,
  Promotion,
  Edit
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import orderListApi, {exportOrderBakFile} from '@/api/amazon/order/orderListApi.js';
import { useDark } from '@vueuse/core';
import {useRouter} from 'vue-router';
import downloadFile from "@/utils/download-handler";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import { CheckInputFloat } from "@/utils";
import { getDictItemsByTypeCode } from '@/api/sys/admin/dict.js'

// 黑夜模式状态
const isDark = useDark();
const router = useRouter();

const emit = defineEmits(['refreshTable', "downloadOrderlist", "changePlatform", "manualOrder", "openEbaySiteMessage", "clearSelection"]);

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
  },
  routeOrderId: {
    type: [String, Array],
    default: ''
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
const track718LastStatusCodeList = ref([])
const shipByDate = ref(null)
const buyerMsgFlag = ref(null)
const warehouseOrderId = ref('')
const trackingNumber = ref('')
const thirdBuyerId = ref('')
const orderTagId = ref('')
const orderDescription = ref('')
const labelStatus = ref('')
const orderType = ref('1')
const timeType = ref('0')
const uploadCustomerRemarkRef = ref()
const operatorType = ref('')
const syncLoading = ref(false)
const syncLabelLoading = ref(false)
const generalSearchParam = ref(null)
const pushLoading = ref(false)
const openSaveSearchValueDialog = ref(false)
const pushStatus = ref(null)
const orderCategory = ref(null)
const dateRange = ref([])
const orderTagList = ref([])
const buyerIdList = ref([])
const advancedExpanded = ref(true)
const warehouseIdList = ref([])
const supplierCodes = ref([])
const warehouseId = ref('')
const logisticsId = ref('')
const warehouseList = ref([])
const logisticsTypeList = ref([])
const exportLoading = ref(false)
const exportByShopLoading = ref(false)
const exportLabelLoading = ref(false)
const exportInvoiceLoading = ref(false)
const exportPodLoading = ref(false)
const deleteOrderLoading = ref(false)
const erpOrderStatus = ref('')
const uploadDialogRef = ref()
const uploadDialogZipRef = ref()
const timeZoneWorldRef = ref()
const salesChannel = ref('')
const selectedPlatforms = ref([])
const platformList = ref([])
const country = ref('')
const countryList = ref([])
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
const wiWarehouseCodes = ref([])
const orderClassification = ref('')
const supplierName = ref('')
const supplierNameList = ref([])
const ws = ref({})
const promotion = ref('')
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
	trackingNumber: ref(trackingNumber),
	thirdBuyerId: ref(thirdBuyerId)
}

const syncRouteOrderId = (value) => {
  const nextOrderId = Array.isArray(value) ? value[0] : (value || '')
  orderId.value = nextOrderId
  searchType.value = 'orderId'
  searchValue.value = nextOrderId
}

const dictList = ref([])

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
		text: '近三个月',
		value: () => {
			const start = new Date()
			start.setMonth(start.getMonth() - 3)
			const end = new Date()
			return [start, end]
		}
	}
]

// 订单类型列表
const orderTypeList = [
	{ id: "-1", name: "平台订单" },
	{ id: "1", name: "待发货审核" },
	{ id: "2", name: "待发货" },
	{ id: "3", name: "已发货" },
	{ id: "6", name: "冻结" },
	{ id: "5", name: "缺货" },
	{ id: "4", name: "问题件" },
	{ id: "7", name: "作废" },
	{ id: "", name: "ERP历史订单" }
]

const orderStatusCountMap = {
	"-1": "notPushOrderCount",
	"1": "waitAuditCount",
	"2": "waitShippingCount",
	"3": "shippedCount",
	"4": "questionOrderCount",
	"5": "lowStockCount",
	"6": "freezeCount",
	"7": "cancalOrderCount",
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
		thirdBuyerId.value = queryParam.thirdBuyerId;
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
		supplierCodes.value = queryParam.supplierCodes;
		buyerIdList.value = queryParam.buyerIdList;
		warehouseId.value = queryParam.warehouseId;
		logisticsId.value = queryParam.logisticsId;
		salesChannel.value = queryParam.salesChannel;
		selectedPlatforms.value = queryParam.platformCodes;
		country.value = queryParam.country;
		skuRelationFlag.value = queryParam.skuRelationFlag;
		uploadTrackingFlag.value = queryParam.uploadTrackingFlag;
		freightRatioStart.value = queryParam.freightRatioStart;
		freightRatioEnd.value = queryParam.freightRatioEnd;
		orderClassification.value = queryParam.orderClassification;
		supplierName.value = queryParam.supplierName;
    promotion.value = queryParam.promotion;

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
		} else if (thirdBuyerId.value) {
			searchType.value = 'thirdBuyerId';
			searchValue.value = thirdBuyerId.value;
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
		thirdBuyerId: thirdBuyerId.value,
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
		buyerIdList: buyerIdList.value,
		warehouseId: warehouseId.value,
		logisticsId: logisticsId.value,
		salesChannel: salesChannel.value,
		country: country.value,
		skuRelationFlag: skuRelationFlag.value,
		uploadTrackingFlag: uploadTrackingFlag.value,
		freightRatioStart: freightRatioStart.value,
		freightRatioEnd: freightRatioEnd.value,
		orderClassification: orderClassification.value,
		supplierName: supplierName.value,
    promotion: promotion.value,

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
async function fetchOrderTagList(queryParams = {}) {
  // 订单状态是-1（平台订单），不触发查询
	const status = queryParams?.status ?? (orderType.value === '' && erpOrderStatus.value ? erpOrderStatus.value : orderType.value)
	if (String(status) === '-1') {
		return
	}

  if(queryParams?.orderTagId){
    queryParams.orderTagId = null
  }

	try {
		const res = await orderListApi.getOrderTagListWithCount(queryParams)
		if (res.code === '200' || res.code === '201') {
			orderTagList.value = res.data || []
		}
	} catch (error) {
		// console.error('获取订单标记列表失败:', error)
	}
}

function formatOrderTagLabel(tag) {
	const name = tag?.name ?? ''
	const count = tag?.count ?? 0
	return `${name} (${count})`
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

		const res = await orderListApi.getOrderBakBuyId({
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
			countryList.value = res.data || []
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

// 获取运输方式列表
async function fetchLogisticsTypeList(data) {
	try {
		const res = await orderListApi.getLogisticsTypeListByOther(data)
		if (res.code === '200' || res.code === '201') {
			logisticsTypeList.value = res.data || []
		}
	} catch (error) {
		console.error('获取运输方式列表失败:', error)
	}
}

// 获取承运商名称列表（非ALL平台用）
async function fetchSupplierNameList(platformCode) {
	try {
		const res = await orderListApi.getSupplierNameList({
			platformCode: platformCode || ''
		})
		if (res.code === '200' || res.code === '201') {
			supplierNameList.value = Array.isArray(res.data) ? res.data : []
		} else {
			supplierNameList.value = []
		}
	} catch (error) {
		console.error('获取承运商名称列表失败:', error)
		supplierNameList.value = []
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

// 获取WI仓库代码列表
async function fetchWIWarehouseCodes() {
	try {
		const res = await orderListApi.getWIWarehouseCodes()
		if (res.code === '200' || res.code === '201') {
			wiWarehouseCodes.value = res.data || []
		}
	} catch (error) {
		console.error('获取WI仓库代码列表失败:', error)
	}
}

// 仓库变化时的处理
async function onWarehouseChange(value) {
	// 清空运输方式选择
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
	// 触发搜索
	searchConfirm()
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

// 平台变化时的处理
function onPlatformChange(value) {
	console.log('onPlatformChange', value)
	let platformCode = value ? 'ALL' : value;

	// 清空特殊平台相关的选择
	operatorType.value = ''
	orderDescription.value = ''
	labelStatus.value = ''

	// 如果选择了SHEIN平台，获取店铺数据
	// if (value && value.includes && value.includes('SHEIN')) {
	// 	fetchShopNameAndAlias('SHEIN')
	// } else {
	// 	// 如果取消选择SHEIN，清空店铺数据
	// 	shopNameAndAlias.value = []
	// }
	// 触发平台变化事件通知父组件
	getGeneralSearch(platformCode);
	emit("changePlatform", platformCode)
	// 触发搜索
	searchConfirm()
}

// 切换高级搜索展开状态
function toggleAdvanced() {
	advancedExpanded.value = !advancedExpanded.value
}

// 初始化搜索条件
function initSearchParams() {
  resetSearchNotRefresh()
  orderType.value = '1'
}

watch(() => props.routeOrderId, (newOrderId) => {
  syncRouteOrderId(newOrderId)
  if (props.platformCode && newOrderId !== '') {
    refreshTable()
  }
})

// 监听平台变化，重置所有搜索条件
watch(() => props.platformCode, (newVal, oldVal) => {
	if (newVal !== oldVal) {
    initSearchParams()
    if (newVal && newVal !== 'ALL') {
      resetRouter()
    }

		// 如果变化后是ALL平台，获取平台列表
		if (newVal === 'ALL') {
			fetchPlatformList()
			supplierNameList.value = []
      if (props.routeOrderId) {
        syncRouteOrderId(props.routeOrderId)
      }
		} else if (newVal) {
			// 非ALL平台加载承运商名称下拉选项
			fetchSupplierNameList(newVal)
		}

		if (newVal === 'SHEIN') {
			fetchShopNameAndAlias(newVal)
		}

		// 重新获取国家列表
		fetchCountryList()
		// 重新获取买家ID列表
		fetchOrderBuyerIdList()
		getGeneralSearch(newVal)
		// 如果有平台代码，刷新表格
		if (newVal) {
			refreshTable()
		}
	}
}, { immediate: true })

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

// 组件挂载时初始化
onMounted(() => {
	// 获取基础数据列表
  getDictItemsByTypeCode('TRACK718_LAST_STATUS_DIC_KEY').then(res => {
    // 处理返回的字典数据
    dictList.value = res.data
  });
	fetchWarehouseList() // 初始化仓库列表
	fetchLogisticsTypeList({}) // 初始化所有运输方式列表
	if (props.platformCode && props.platformCode !== 'ALL') {
		fetchSupplierNameList(props.platformCode)
	}
	fetchTnwWarehouseCodes() // 获取TNW仓库代码列表
	fetchWIWarehouseCodes() // 获取WI仓库代码列表

	// 如果没有平台代码，进行初始化
	if (!props.platformCode) {
		initSearchParams()
		fetchCountryList()
		fetchOrderBuyerIdList()
	}
})



// 重置搜索
function resetSearch() {
  resetRouter()
  // 保存当前的orderType值
  const currentOrderType = orderType.value
  // 重置所有搜索条件，但保持当前的orderType
  resetSearchNotRefresh()
  // 保持当前的orderType不变
  orderType.value = currentOrderType

	fetchCountryList()
	fetchOrderBuyerIdList()
	// 重置时获取所有运输方式列表
	fetchLogisticsTypeList({})
  refreshTable()
}

function resetRouter() {
  const nextQuery = {...router.currentRoute.value.query}
  if (nextQuery.wOrderId) {
    delete nextQuery.wOrderId
    router.replace({
      path: router.currentRoute.value.path,
      query: nextQuery,
    })
  }
}

function resetSearchNotRefresh() {
  // 保存当前的orderType值
  // 重置所有搜索条件，但保持当前的orderType
  // 重置所有搜索条件
  orderId.value = ''
  platformSku.value = ''
  warehouseSku.value = ''
  name.value = ''
  zipcode.value = ''
  orderItemId.value = ''
  warehouseOrderId.value = ''
  trackingNumber.value = ''
  thirdBuyerId.value = ''
  track718LastStatusCodeList.value = []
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
  supplierCodes.value = []
  erpOrderStatus.value = ''
  selectedPlatforms.value = []
  salesChannel.value = ''
  country.value = ''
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
  orderClassification.value = '';
  supplierName.value = '';
  promotion.value = '';
}


function uploadCustomerRemark(){

  uploadCustomerRemarkRef.value.show({
    'title': "批量导入客服备注",
    template: 'note_temp',
    radioVisible: true
  })

}

function doUploadCustomerRemark(formDatas) {
  orderListApi.uploadCustomerRemark(formDatas).then(res => {
    uploadCustomerRemarkRef.value.hide();
    // 检查是否有错误标记（返回Excel错误文件）
    if (res && res.headers && res.headers.flag === "error") {
      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data, "错误列表.xlsx")
    } else {
      // 成功（可能无数据返回或者返回成功消息）
      ElMessage.success("上传成功！");
    }
    refreshTable();
  }).catch(error => {
    uploadCustomerRemarkRef.value.hide();
    ElMessage.error("上传失败：" + (error.message || "未知错误"));
    console.error("上传客户备注失败：", error);
  })
}

// 推送到track718
const pushToTrack718Loading = ref(false)
async function pushToTrack718() {
  if (!props.selectedOrderIds || props.selectedOrderIds.length === 0) {
    ElMessage.warning('请先选择要推送的订单')
    return
  }
  
  ElMessageBox.confirm(`确认将选中的 ${props.selectedOrderIds.length} 个订单的运单号推送到track718?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info',
  }).then(async () => {
    pushToTrack718Loading.value = true
    try {
      const res = await orderListApi.pushToTrack718(props.selectedOrderIds)
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('推送成功！')
        refreshTable()
      } else {
        ElMessage.error(res.msg || '推送失败')
      }
    } catch (error) {
      ElMessage.error('推送失败：' + (error.message || '未知错误'))
      console.error('推送到track718失败：', error)
    } finally {
      pushToTrack718Loading.value = false
    }
  }).catch(() => {
    ElMessage.info('已取消推送')
  })
}

// 删除track718运单号
const deleteTrack718Loading = ref(false)
async function deleteTrack718TrackingNo() {
  if (!props.selectedOrderIds || props.selectedOrderIds.length === 0) {
    ElMessage.warning('请先选择要删除运单号的订单')
    return
  }
  
  ElMessageBox.confirm(`确认将选中的 ${props.selectedOrderIds.length} 个订单的 Track718 运单号删除?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    deleteTrack718Loading.value = true
    try {
      const res = await orderListApi.deleteTrack718TrackingNo(props.selectedOrderIds)
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('删除成功！')
        refreshTable()
      } else {
        ElMessage.error(res.msg || '删除失败')
      }
    } catch (error) {
      ElMessage.error('删除失败：' + (error.message || '未知错误'))
      console.error('删除Track718运单号失败：', error)
    } finally {
      deleteTrack718Loading.value = false
    }
  }).catch(() => {
    ElMessage.info('已取消删除')
  })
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

		if (!validateFreightRatioRange()) {
			return
		}

		const queryParams = buildQueryParams()
		if (props.selectedOrderIds.length) {
			queryParams.idList = props.selectedOrderIds
		}

		appendTnwExportParams(queryParams)

		await orderListApi.exportOrderBakFile(queryParams);
	} finally {
		exportLoading.value = false
	}
}


//导出指定店铺订单
async function handleExportByShop() {
	exportByShopLoading.value = true
	try {
		// 重置所有搜索字段
		Object.values(searchFieldMap).forEach(field => field.value = '')

		// 如果有搜索值，设置对应字段
		if (searchValue.value && searchType.value in searchFieldMap) {
			searchFieldMap[searchType.value].value = searchValue.value
		}

		if (!validateFreightRatioRange()) {
			return
		}

		const queryParams = buildQueryParams()
		if (props.selectedOrderIds.length) {
			queryParams.idList = props.selectedOrderIds
		}

		await orderListApi.exportOrderByShopFile(queryParams);
	} finally {
		exportByShopLoading.value = false
	}
}

async function handleExportLabel() {
	exportLabelLoading.value = true
	try {
		// 重置所有搜索字段
		Object.values(searchFieldMap).forEach(field => field.value = '')

		// 如果有搜索值，设置对应字段
		if (searchValue.value && searchType.value in searchFieldMap) {
			searchFieldMap[searchType.value].value = searchValue.value
		}

		if (!validateFreightRatioRange()) {
			return
		}

		const queryParams = buildQueryParams()
		if (props.selectedOrderIds.length) {
			queryParams.idList = props.selectedOrderIds
		}

		appendTnwExportParams(queryParams)

		await orderListApi.downLoadLabel(queryParams);
	} finally {
		exportLabelLoading.value = false
	}
}

async function handleExportInvoice() {
	exportInvoiceLoading.value = true
	try {
		// 重置所有搜索字段
		Object.values(searchFieldMap).forEach(field => field.value = '')

		// 如果有搜索值，设置对应字段
		if (searchValue.value && searchType.value in searchFieldMap) {
			searchFieldMap[searchType.value].value = searchValue.value
		}

		if (!validateFreightRatioRange()) {
			return
		}

		const queryParams = buildQueryParams()
		if (props.selectedOrderIds.length) {
			queryParams.idList = props.selectedOrderIds
		}

		appendTnwExportParams(queryParams)

		await orderListApi.downLoadInvoice(queryParams);
	} finally {
		exportInvoiceLoading.value = false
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

function validateFreightRatioRange() {
	if (freightRatioStart.value && freightRatioEnd.value && parseFloat(freightRatioEnd.value) < parseFloat(freightRatioStart.value)) {
		ElMessage.error("运费占比结束必须大于等于运费占比开始")
		return false
	}
	return true
}

function buildQueryParams() {
	const queryParams = {
		orderId: orderId.value,
		buyerMsgFlag: buyerMsgFlag.value,
		shipByDate: shipByDate.value,
		platformSku: platformSku.value,
		warehouseSku: warehouseSku.value,
		name: name.value,
    zipcode: zipcode.value,
		orderItemId: orderItemId.value,
    track718LastStatusCodeList: track718LastStatusCodeList.value,
		warehouseOrderId: warehouseOrderId.value,
		trackingNumber: trackingNumber.value,
		thirdBuyerId: thirdBuyerId.value,
		orderTagId: orderTagId.value,
		status:  erpOrderStatus.value,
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
		country: country.value,
		skuRelationFlag: skuRelationFlag.value,
		uploadTrackingFlag: uploadTrackingFlag.value,
		freightRatioStart: freightRatioStart.value,
		freightRatioEnd: freightRatioEnd.value,
		orderClassification: orderClassification.value,
		supplierName: supplierName.value,
    promotion: promotion.value,

		// 添加ALL平台标识
		isAllPlatform: props.platformCode === 'ALL'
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

	return queryParams
}

function appendTnwExportParams(queryParams) {
	if (props.platformCode !== 'AU_TNW') {
		return
	}

	if (queryParams.existOriginalOrder) {
		if (props.presaleType === '2') {
			queryParams.presale = null
			queryParams.accessoryFlag = 'true'
		} else {
			queryParams.presale = props.presaleType
		}
	} else {
		queryParams.presale = null
		queryParams.accessoryFlag = props.accessoryFlag === 'true' || props.accessoryFlag === true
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

	if (!validateFreightRatioRange()) {
		return
	}

	const queryParams = buildQueryParams()


  console.log(queryParams)
	emit("refreshTable", queryParams)
	// fetchOrderTagList(queryParams)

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

// 同步面单
async function syncLabel() {
	if (!props.selectedOrderIds || props.selectedOrderIds.length === 0) {
		ElMessage.warning('请先选择要同步面单的订单')
		return
	}
	try {
		syncLabelLoading.value = true
		const res = await orderListApi.syncLabel({
			idList: props.selectedOrderIds
		})
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('同步面单成功')
			refreshTable()
		} else {
			ElMessage.error(res.msg || '同步面单失败')
		}
	} catch (error) {
		console.error('同步面单失败:', error)
		ElMessage.error('同步面单失败')
	} finally {
		syncLabelLoading.value = false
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

// 删除平台订单
async function handleDeleteOrder() {
	if (!props.selectedOrderIds || props.selectedOrderIds.length === 0) {
		ElMessage.warning('请选择要删除的订单')
		return
	}
	try {
		const idList = props.selectedOrderIds
		await ElMessageBox.confirm('确定要删除选中的 ' + idList.length + ' 条订单吗？', '删除订单确认', {
			confirmButtonText: '确定',
			cancelButtonText: '取消',
			type: 'warning'
		})
		deleteOrderLoading.value = true
		const res = await orderListApi.deleteOrder({ idList: idList })
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('删除订单成功')
			// 清空勾选
			emit("clearSelection")
			// 刷新表格，保持所有搜索条件
			refreshTable()
		} else {
			ElMessage.error(res.msg || '删除订单失败')
		}
	} catch (error) {
		if (error !== 'cancel') {
			console.error('删除订单失败:', error)
			ElMessage.error(error.message || '删除订单失败')
		}
	} finally {
		deleteOrderLoading.value = false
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

function openEbaySiteMessage() {
	emit("openEbaySiteMessage")
}

function freezeOrders() {
	ElMessageBox.confirm('请检查选中的 ' + props.selectedOrderIds.length + ' 条订单SKU, 确认是否为DSZ订单？', 'DSZ订单确认', {
		confirmButtonText: '确定',
		cancelButtonText: '取消',
		type: 'warning'
	}).then(async () => {
		orderListApi.freezeOrders({
			idList: props.selectedOrderIds
		}).then(res => {
			if (res.code === '200' || res.code === '201') {
				ElMessage.success('冻结订单成功')
				searchConfirm()
			} else {
				ElMessage.error(res.msg || '冻结订单失败')
			}
		})
	})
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
	thirdBuyerId,
	orderTagId,
	orderDescription,
	labelStatus,
	orderType,
	timeType,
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
	country,
	skuRelationFlag,
	buyerMsgFlag,
	shipByDate,
	searchType,
	searchValue,
	uploadTrackingFlag,
	orderClassification,
	supplierName,
  promotion,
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

.order-tag-option {
	display: inline-flex;
	align-items: center;
	gap: 6px;
}

.order-tag-option__color {
	width: 14px;
	height: 14px;
	border-radius: 2px;
	border: 1px solid #dcdfe6;
	flex-shrink: 0;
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

/* 选中标签样式：浅蓝色背景，字体加深，垂直居中 */
:deep(.el-select__tags .el-tag) {
	background-color: #e6f3ff;
	border-color: #b3d9ff;
	color: #333;
	font-weight: 500;
	display: inline-flex;
	align-items: center;
	line-height: 1;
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
