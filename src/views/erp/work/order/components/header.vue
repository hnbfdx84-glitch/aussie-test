<template>
  <div class="search-header">
    <el-form :model="searchParams" class="search-form">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-form-item label="归属">
            <el-select
                v-model="searchParams.buyerId"
                class="platform-select"
                placeholder="请选择归属"
                clearable
                multiple filterable collapse-tags collapse-tags-tooltip
                @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in platformList"
                  :key="item"
                  :label="item"
                  :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="订单号">
            <el-input
                v-model="searchParams.orderId"
                placeholder="请输入订单号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="SKU">
            <el-input
                v-model="searchParams.sku"
                placeholder="请输入产品/仓库SKU"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="处理方式">
            <el-select
                v-model="searchParams.handleType"
                class="platform-select"
                placeholder="请选择处理方式"
                multiple
                clearable collapse-tags collapse-tags-tooltip
                @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in handleTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="工单状态">
            <el-select
                v-model="searchParams.statusList"
                class="platform-select"
                placeholder="请选择工单状态"
                clearable multiple collapse-tags collapse-tags-tooltip
                style="width: 100%"
                @change="fetchData"
            >
              <el-option
                  v-for="item in statusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="审核状态">
            <el-select
                v-model="searchParams.approveStatus"
                placeholder="审核状态"
                clearable
                style="width: 45%"
                @change="handleApproveStatusChange"
            >
              <el-option
                  v-for="item in approveStatusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
            -
            <el-select
                v-model="searchParams.approveUserId"
                placeholder="审核人"
                clearable
                style="width: 50%"
                @change="fetchData"
            >
              <el-option
                  v-for="item in approveUserOptions"
                  :key="item.id"
                  :label="item.account"
                  :value="item.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="创建时间">
            <el-date-picker
                v-model="searchParams.createTimes"
                type="daterange"
                :disabled-date="disabledDate"
                value-format="YYYY-MM-DD"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                @change="handleDateChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="产品线">
            <el-select
                v-model="searchParams.productLines"
                class="platform-select"
                placeholder="请选择产品线"
                multiple filterable collapse-tags collapse-tags-tooltip
                clearable @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in productLineOptions"
                  :key="item"
                  :label="item"
                  :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="投诉类型一级">
            <el-select
                v-model="searchParams.complaintTypes" placeholder="请选择投诉类型一级" multiple clearable
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1" @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in complaintTypes"
                  :key="item"
                  :label="item"
                  :value="item"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="投诉类型二级">
            <el-input
                v-model="searchParams.complaintType2"
                placeholder="请输入投诉类型二级"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="优先级">
            <el-select
                v-model="searchParams.priority"
                placeholder="请选择优先级"
                clearable @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in priorityOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="BuyerID">
            <el-input
                v-model="searchParams.thirdBuyerId"
                placeholder="请输入买家ID"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="处理人">
            <el-select
                v-model="searchParams.handler" placeholder="请选择处理人"
                style="width: 100%;" filterable clearable @change="fetchData">
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="负责人">
            <el-input
                v-model="searchParams.leader"
                placeholder="请输入采购/运营负责人"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="">
            <div class="sku-filter">
              <el-select
                  v-model="skuType"
                  style="width: 42%"
                  @change="handleSkuTypeChange"
              >
                <el-option
                    v-for="item in skuTypeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
              <el-input
                  v-if="skuType === 'resendMaterialSku'"
                  v-model="searchParams.resendMaterialSku"
                  placeholder="请输入重发仓库SKU"
                  clearable
                  style="width: 58%"
                  @keyup.enter="fetchData"
              />
              <el-input
                  v-else
                  v-model="searchParams.accessoriesSku"
                  placeholder="请输入配件SKU"
                  clearable
                  style="width: 58%"
                  @keyup.enter="fetchData"
              />
            </div>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="">
            <div class="warehouse-filter">
              <el-select
                  v-model="warehouseType"
                  style="width: 42%"
                  @change="handleWarehouseTypeChange"
              >
                <el-option
                    v-for="item in warehouseTypeOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
              <el-select
                  v-if="warehouseType === 'warehouse'"
                  v-model="searchParams.warehouses"
                  placeholder="请选择仓库"
                  multiple filterable clearable
                  collapse-tags collapse-tags-tooltip :max-collapse-tags="1" @change="fetchData"
                  style="width: 58%"
              >
                <el-option
                    v-for="item in warehouses"
                    :key="item.warehouseId"
                    :label="item.warehouse"
                    :value="item.warehouse"
                />
              </el-select>
              <el-select
                  v-else
                  v-model="searchParams.accessoriesWarehouses"
                  placeholder="请选择配件仓库"
                  multiple filterable clearable
                  collapse-tags collapse-tags-tooltip :max-collapse-tags="1" @change="fetchData"
                  style="width: 58%"
              >
                <el-option
                    v-for="item in accessoriesWarehouses"
                    :key="item"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </div>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="配件发货状态">
            <el-select
                v-model="searchParams.accStatus"
                placeholder="请选择配件发货状态"
                clearable
                @change="fetchData"
                style="width: 100%"
            >
              <el-option
                  v-for="item in accStatusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="配件来源">
            <el-select
                v-model="searchParams.accessoriesSource"
                placeholder="请选择配件来源"
                clearable
                @change="fetchData"
                style="width: 100%"
            >
              <el-option label="单件" value="1"/>
              <el-option label="开新箱" value="2"/>
              <el-option label="现有拆箱" value="3"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="配件批次号">
            <el-input
                v-model="searchParams.accessoriesBatchNo"
                placeholder="请输入配件批次号"
                @clear="fetchData"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="跟踪号">
            <el-input
                v-model="searchParams.shippingNum"
                placeholder="重发单号；退件/补发等跟踪号"
                @clear="fetchData"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col v-if="showMoreSearch" :span="4">
          <el-form-item label="Safety Issue">
            <el-select
                v-model="searchParams.isSafeProblem"
                placeholder="请选择是否安规问题"
                clearable
                @change="fetchData"
                style="width: 100%"
            >
              <el-option :key="0" label="否" :value="0"/>
              <el-option :key="1" label="是" :value="1"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-button type="primary" @click="fetchData" :icon="Search" :loading="searchLoading">
            查询
          </el-button>
          <CommonUseSearchPanel
              ref="commonUseSearchRef"
              :type="1"
              :payload="getSavedSearchPayload"
              @apply="changeGeneralSearch"
          />
          <el-button @click="toggleMoreSearch" :icon="showMoreSearch ? ArrowUp : ArrowDown" plain>
            {{ showMoreSearch ? '收起' : '更多查询' }}
          </el-button>
          <el-button @click="clearSearch" :icon="Refresh">
            重置
          </el-button>
          <el-button type="success" @click="exportData" :icon="Download" v-hasPerm="'erp:workOrder:export'"
                     :loading="exportLoading">
            导出
          </el-button>
          <el-button type="primary" @click="exportAttachmentsData" :icon="Download"
                     v-hasPerm="'erp:workOrder:exportAttachment'"
                     :loading="exportAttachmentLoading">
            导出附件
          </el-button>
          <el-button @click="addNewWorkerOrder" type="danger" :icon="Plus" v-hasPerm="'erp:workOrder:add'">
            新增
          </el-button>
          <el-button v-if="false" @click="approveWorkerOrders" :disabled="!selectRows.length > 0"
                     v-hasPerm="'erp:workOrder:batchAudit'" type="primary">
            批量审核
          </el-button>
          <el-button v-hasPerm="'erp:workOrder:import'" type="info" :loading="uploadLoading" @click.stop="openUpload"
                     :icon="Upload">导入
          </el-button>
          <el-button type="danger" @click="exportApproveData" :icon="Download"
                     v-hasPerm="'erp:workOrder:approve:export'"
                     :loading="exportApproveLoading">
            导出审核记录
          </el-button>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
</template>

<script setup>
import {inject, onMounted, onUnmounted, reactive, ref, toRefs, watch} from "vue";
import {ArrowDown, ArrowUp, Download, Plus, Refresh, Search, Upload} from '@element-plus/icons-vue';
import {
  approveWorkerOrder,
  exportFile, exportAttachments, getAccessoriesWarehouse,
  getBuyerIdList, getCM,
  getHandleType,
  getServiceUser, uploadFile, getProductLines, exportApproveFile
} from '@/api/amazon/order/workOrder.js';
import {listSelectComplaint} from '@/api/sys/admin/complaint.js';
import orderListApi from "@/api/amazon/order/orderListApi";
import {ElMessage} from "element-plus";
import UploadDialog from "./uploadDialog.vue";
import CommonUseSearchPanel from "@/views/erp/components/common_use_search_panel.vue";
import downloadFile from "@/utils/download-handler";
import {notifyAsyncSubmitted as notifyDownloadCenterSubmitted} from "@/utils/download-center-export.js";
// 导入storage工具
import {storage} from '@/utils/storage';
import {useRouter} from "vue-router";

const router = useRouter();
const uploadDialogRef = ref();
const commonUseSearchRef = ref();
const warehouseTypeOptions = [
  {label: '仓库', value: 'warehouse'},
  {label: '配件仓库', value: 'accessoriesWarehouse'},
]
const warehouseType = ref('warehouse')
const props = defineProps({
  routeOrderId: {
    type: [String, Array],
    default: ''
  }
})
const emit = defineEmits(['getData', 'addWorkerOrder']);
const skuTypeOptions = [
  {label: '重发仓库SKU', value: 'resendMaterialSku'},
  {label: '配件SKU', value: 'accessoriesSku'},
]
const skuType = ref('resendMaterialSku')
const state = reactive({
  platformList: [],
  statusOptions: [],
  warehouses: [],
  handleTypes: [],
  complaintTypes: [],
  accStatusOptions: [
    {label: '立即发出', value: 1},
    {label: '暂时无货', value: 2},
  ],
  priorityOptions: [
    {label: '高', value: 1},
    {label: '中', value: 2},
    {label: '低', value: 3},
  ],
  approveStatusOptions: [
    {label: '无需审核', value: 0},
    {label: '待审核', value: 1},
    {label: '已通过', value: 2},
    {label: '已拒绝', value: 3},
  ],
  selectRows: [],
  accessoriesWarehouses: [],
  showMoreSearch: false,
  serviceUserOptions: [],
  approveUserOptions: [],
  searchLoading: false,
  uploadLoading: false,
  exportLoading: false,
  exportApproveLoading: false,
  exportAttachmentLoading: false,
  productLineOptions: [],
})
const {
  handleTypes,
  selectRows,
  accStatusOptions,
  platformList,
  statusOptions,
  warehouses,
  approveStatusOptions,
  complaintTypes,
  priorityOptions,
  accessoriesWarehouses,
  showMoreSearch,
  serviceUserOptions,
  approveUserOptions,
  searchLoading,
  uploadLoading,
  exportLoading,
  exportApproveLoading,
  productLineOptions,
} = toRefs(state);

const emitter = inject('emitter')

const searchParams = reactive({
  orderId: '',
  sku: '',
  handleType: [],
  accStatus: '',
  statusList: [],
  platform: '',
  handler: '',
  buyerId: [],
  thirdBuyerId: '',
  accessoriesWarehouses: [],
  complaintTypes: [],
  complaintType2: '',
  priority: null,
  leader: '',
  warehouses: [],
  approveStatus: null,
  approveUserId: '',
  createTimes: [],
  startDate: '',
  endDate: '',
  shippingNum: '',
  accessoriesSource: '',
  resendMaterialSku: '',
  accessoriesSku: '',
  accessoriesBatchNo: '',
  isSafeProblem: null,
  productLines: [],
})

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

const refreshPage = async () => {
  fetchData();
}

watch(() => props.routeOrderId, (newOrderId) => {
  if (!newOrderId)
    return

  searchParams.orderId = Array.isArray(newOrderId) ? newOrderId[0] : (newOrderId || '')
  fetchData()
}, {immediate: true})

onMounted(() => {
  fetchHandleType();
  fetchPlatformList();
  fetchStatusType();
  fetchWarehouseList();
  fetchWarehouses()
  fetchComplaintTypes()
  fetchServiceUsers()
  fetchCM()
  fetchProductLines()
  if (!props.routeOrderId) {
    fetchData()
  }
  emitter.on('refreshListPage', refreshPage)
})

onUnmounted(() => {
  emitter.off('refreshListPage', refreshPage)
})

function handleDateChange(val) {
  if (val && val.length === 2) {
    searchParams.startDate = val[0]
    searchParams.endDate = val[1]
    fetchData()
  } else {
    searchParams.startDate = ''
    searchParams.endDate = ''
  }
}

function handleSkuTypeChange(type) {
  if (type === 'resendMaterialSku') {
    searchParams.accessoriesSku = ''
  } else {
    searchParams.resendMaterialSku = ''
  }
}

function toggleMoreSearch() {
  state.showMoreSearch = !state.showMoreSearch
}

function handleWarehouseTypeChange(type) {
  if (type === 'warehouse') {
    searchParams.accessoriesWarehouses = []
  } else {
    searchParams.warehouses = []
  }
}

function handleApproveStatusChange() {
  if (searchParams.approveStatus === 1) {
    searchParams.approveUserId = state.approveUserOptions.filter(i => i.isDefault === "1")[0]?.id || ''
  }
  fetchData()
}

async function fetchHandleType() {
  getHandleType("rma_handle_type").then(res => {
    state.handleTypes = res.data;
  })
}

// 获取平台列表
async function fetchPlatformList() {
  getBuyerIdList().then(res => {
    Object.assign(state.platformList, res.data);
  })
}

async function fetchStatusType() {
  getHandleType("rma_work_order_status").then(res => {
    state.statusOptions = res.data;
  })
}

async function fetchWarehouseList() {
  getAccessoriesWarehouse().then(res => {
    // 获取所有国家的仓库列表
    const allWarehouses = Object.values(res.data);
    // 扁平化为一维数组
    const flattenedWarehouses = allWarehouses.flat();
    Object.assign(state.accessoriesWarehouses, [...new Set(flattenedWarehouses)]);
  })
}

async function fetchWarehouses() {
  orderListApi.getWarehouseListByCountry().then(res => {
    state.warehouses = res.data || []
  })
}

async function fetchComplaintTypes() {
  listSelectComplaint().then(res => {
    const uniqueNames = new Set();
    res.data.forEach(i => {
      uniqueNames.add(i.label)
    })
    state.complaintTypes = Array.from(uniqueNames)
  })
}

async function fetchCM() {
  getCM().then(res => {
    state.approveUserOptions = res.data
  })
}

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
  })
}

async function fetchProductLines() {
  getProductLines().then(res => {
    state.productLineOptions = res.data
  })
}

function getSavedSearchPayload() {
  return {
    ...searchParams,
    warehouseType: warehouseType.value,
  };
}

function changeGeneralSearch(savedSearch) {
  const {warehouseType: savedWarehouseType, ...savedSearchParams} = savedSearch || {}
  Object.assign(searchParams, savedSearchParams)
  warehouseType.value = savedWarehouseType || 'warehouse'
  fetchData();
}

function fetchData() {
  // 在这里添加查询逻辑
  state.searchLoading = true;
  emit('getData', searchParams);
}

function approveWorkerOrders() {
  if (state.selectRows && state.selectRows.length) {
    approveWorkerOrder(state.selectRows.map(s => s.id)).then(res => {
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('审核成功');
        fetchData();
      }
    })
  }
}

// 新增工单
function addNewWorkerOrder() {
  removeFormData()
  emit('addWorkerOrder', null);
}

function removeFormData() {
  const STORAGE_KEY = 'workOrderAddFormData';
  storage.removeItem(STORAGE_KEY);
}

function clearSearch() {
  // 清空查询条件
  Object.assign(searchParams, {
    orderId: '',
    sku: '',
    handleType: [],
    accStatus: '',
    statusList: [],
    platform: '',
    handler: '',
    buyerId: [],
    thirdBuyerId: '',
    accessoriesWarehouses: [],
    complaintTypes: [],
    complaintType2: '',
    priority: null,
    leader: '',
    warehouses: [],
    approveStatus: null,
    approveUserId: '',
    createTimes: [],
    startDate: '',
    endDate: '',
    shippingNum: '',
    accessoriesSource: '',
    resendMaterialSku: '',
    accessoriesSku: '',
    accessoriesBatchNo: '',
    isSafeProblem: null,
    productLines: [],
  });
  warehouseType.value = 'warehouse'
  skuType.value = 'resendMaterialSku'
  commonUseSearchRef.value?.clearSelection()
  const nextQuery = {...router.currentRoute.value.query}
  delete nextQuery.wOId
  router.replace({
    path: router.currentRoute.value.path,
    query: nextQuery,
  })
  fetchData();
}

/**
 * 解析导出接口：同步为文件流；异步为 JSON（data.async=true）。
 * 注意：自定义响应头可能读不到，故对较小 blob 做 JSON 嗅探。
 */
function parseMaybeAsyncBlob(res) {
  const headers = (res && res.headers) || {}
  const mode = String(headers['x-download-mode'] || headers['X-Download-Mode'] || headers['flag'] || '').toLowerCase()
  const contentType = String(headers['content-type'] || headers['Content-Type'] || '')
  const blob = res && res.data instanceof Blob ? res.data : (res instanceof Blob ? res : null)

  const tryParseJson = (text) => {
    if (!text || typeof text !== 'string') return null
    const trimmed = text.trim()
    if (!trimmed.startsWith('{')) return null
    try {
      return JSON.parse(trimmed)
    } catch (e) {
      return null
    }
  }

  const readBlobText = (b) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsText(b)
  })

  return (async () => {
    const headerSaysAsync = mode === 'async' || contentType.indexOf('application/json') >= 0
    if (blob) {
      // 异步回包很小；真实 xlsx 很大且不以 { 开头
      if (headerSaysAsync || blob.size < 4096 || (blob.type && blob.type.indexOf('json') >= 0)) {
        const text = await readBlobText(blob)
        const json = tryParseJson(text)
        if (json && json.data && json.data.async) {
          return json
        }
        if (headerSaysAsync) {
          return json
        }
      }
      return null
    }
    if (headerSaysAsync && res && res.data) {
      if (typeof res.data === 'string') {
        return tryParseJson(res.data)
      }
      if (res.data.async || (res.data.data && res.data.data.async)) {
        return res.data.async ? res : res.data
      }
    }
    return null
  })()
}

function resolveExportBlob(res) {
  return res && res.data instanceof Blob ? res.data : res
}

function notifyAsyncSubmitted() {
  notifyDownloadCenterSubmitted()
}

function isAsyncSubmitResult(json) {
  if (!json) return false
  // Result.success(DownloadSubmitResult) → { code, data: { async, taskId } }
  if (json.data && (json.data.async === true || json.data.taskId)) return true
  if (json.async === true && json.taskId) return true
  return false
}

/** 导出接口可能因历史问题返回非 2xx，仍尝试从错误 blob 中识别异步成功 */
async function handleExportError(err) {
  const data = err && err.response && err.response.data
  if (data instanceof Blob) {
    try {
      const text = await data.text()
      const json = JSON.parse(text)
      if (isAsyncSubmitResult(json)) {
        notifyAsyncSubmitted()
        return true
      }
      if (json && json.msg) {
        ElMessage.error(json.msg)
        return true
      }
    } catch (e) {
      // ignore
    }
  } else if (data && isAsyncSubmitResult(data)) {
    notifyAsyncSubmitted()
    return true
  } else if (data && data.msg) {
    ElMessage.error(data.msg)
    return true
  }
  return false
}

function exportData() {
  state.exportLoading = true
  let params = {
    ...searchParams
  }
  if (state.selectRows && state.selectRows.length) {
    params.ids = state.selectRows.map(s => s.id)
  }
  exportFile(params).then(async res => {
    try {
      const json = await parseMaybeAsyncBlob(res)
      if (isAsyncSubmitResult(json)) {
        notifyAsyncSubmitted()
        return
      }
    } catch (e) {
      // fall through to sync download
    }
    let time = new Date().getTime();
    downloadFile.downloadSuccess(resolveExportBlob(res), "工单记录_" + time + ".xlsx")
  }).catch(async err => {
    const handled = await handleExportError(err)
    if (!handled) {
      ElMessage.error('导出失败')
    }
  }).finally(() => {
    state.exportLoading = false
  })
}

function exportAttachmentsData() {
  state.exportAttachmentLoading = true
  let params = {
    ...searchParams
  }
  if (state.selectRows && state.selectRows.length) {
    params.ids = state.selectRows.map(s => s.id)
  }
  exportAttachments(params).then(() => {
    notifyAsyncSubmitted()
  }).finally(() => {
    state.exportAttachmentLoading = false
  })
}

function exportApproveData() {
  state.exportApproveLoading = true
  let params = {
    ...searchParams
  }
  if (state.selectRows && state.selectRows.length) {
    params.ids = state.selectRows.map(s => s.id)
  }
  exportApproveFile(params).then(async res => {
    try {
      const json = await parseMaybeAsyncBlob(res)
      if (isAsyncSubmitResult(json)) {
        notifyAsyncSubmitted()
        return
      }
    } catch (e) {
      // fall through to sync download
    }
    let time = new Date().getTime();
    downloadFile.downloadSuccess(resolveExportBlob(res), "工单审核记录_" + time + ".xlsx")
  }).catch(async err => {
    const handled = await handleExportError(err)
    if (!handled) {
      ElMessage.error('导出失败')
    }
  }).finally(() => {
    state.exportApproveLoading = false
  })
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/work/order/downloadTemp", 'template':
        "import_work_order", 'title': "工单批量导入"
  });
}

function handleUpload(formData) {
  state.uploadLoading = true
  uploadFile(formData).then(res => {
    // 检查是否有错误标记（返回Excel错误文件）
    if (res && res.headers && res.headers.flag === "error") {
      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data, "错误列表.xlsx")
      uploadDialogRef.value.hide();
    } else {
      // 成功（可能无数据返回或者返回成功消息）
      ElMessage.success("上传成功！");
      uploadDialogRef.value.hide();
    }
  }).catch(e => {
    const errorMsg = e.response?.data?.message || e.message || '未知错误';
    ElMessage.error("导入失败: " + errorMsg);
    uploadDialogRef.value.hide();
  }).finally(() => {
    state.uploadLoading = false;
    setTimeout(() => {
      fetchData();
    }, 500);
  });
}

defineExpose({
  selectRows,
  searchLoading,
  searchParams,
})
</script>

<style scoped>
.search-header {
  width: 100%;
}

.search-form {
  width: 100%;
}

.warehouse-filter,
.sku-filter {
  display: flex;
  width: 100%;
  gap: 4px;
}

.search-form .el-form-item {
  margin-bottom: 16px;
}

.search-form .el-form-item__label {
  font-weight: 500;
  color: #606266;
}

.action-form-item {
  margin-bottom: 16px;
}

.action-form-item :deep(.el-form-item__content) {
  display: flex;
  align-items: center;
  height: 32px;
}

.action-buttons {
  display: flex;
  gap: 6px;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-start;
}

.action-buttons .el-button {
  flex: 1;
  min-width: 50px;
  font-size: 13px;
  height: 32px;
  padding: 0 8px;
}

/* 响应式布局 */
@media (max-width: 1200px) {
  .el-col {
    margin-bottom: 8px;
  }

  .action-buttons {
    gap: 6px;
  }

  .action-buttons .el-button {
    min-width: 60px;
    font-size: 12px;
  }
}

@media (max-width: 768px) {
  .action-buttons {
    justify-content: center;
    width: 100%;
  }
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
