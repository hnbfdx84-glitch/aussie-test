<template>
  <div class="search-header">
    <el-form :model="searchParams" class="search-form">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-form-item label="平台订单号">
            <el-input
                v-model="searchParams.orderId"
                placeholder="请输入平台订单号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="产品线">
            <el-select
                v-model="searchParams.lineNames"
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
        <el-col :span="4">
          <el-form-item label="仓库SKU">
            <el-input
                v-model="searchParams.materialSku"
                placeholder="请输入仓库SKU"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="配件SKU">
            <el-input
                v-model="searchParams.accessoriesSku"
                placeholder="请输入配件SKU"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="采购负责人">
            <el-select
                v-model="searchParams.purchaseManager" placeholder="请选择采购负责人"
                style="width: 100%;" filterable multiple clearable collapse-tags collapse-tags-tooltip @change="fetchData">
              <el-option v-for="item in userOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="售后负责人">
            <el-select
                v-model="searchParams.afterSalesManager" placeholder="请选择售后负责人"
                style="width: 100%;" filterable clearable multiple collapse-tags collapse-tags-tooltip @change="fetchData">
              <el-option v-for="item in userOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="客服处理人">
            <el-select
                v-model="searchParams.handler" placeholder="请选择客服处理人"
                style="width: 100%;" filterable clearable multiple collapse-tags collapse-tags-tooltip @change="fetchData">
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="登记人">
            <el-select
                v-model="searchParams.createIds" placeholder="请选择登记人"
                style="width: 100%;" filterable clearable multiple collapse-tags collapse-tags-tooltip @change="fetchData">
              <el-option v-for="item in userOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="配件批次号">
            <el-input
                v-model="searchParams.accessoriesBatchNo"
                placeholder="请输入配件批次号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="配件仓库">
            <el-select
                v-model="searchParams.warehouse"
                placeholder="请选择配件仓库" multiple filterable clearable @change="fetchData"
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                style="width: 100%"
            >
              <el-option v-for="(item, index) in warehouseOptions" :key="index" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="配件状态">
            <el-select
                v-model="searchParams.status" @change="fetchData"
                placeholder="请选择配件状态" clearable
                style="width: 100%"
            >
              <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4" v-if="searchParams.status === '1'">
          <el-form-item label="是否延期">
            <el-select
                v-model="searchParams.isDelay"
                placeholder="请选择是否延期"
                clearable @change="fetchData"
                style="width: 100%"
            >
              <el-option :key="0" label="否" :value="false"/>
              <el-option :key="1" label="是" :value="true"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="登记日期">
            <el-date-picker
                v-model="searchParams.createDates"
                type="daterange"
                value-format="YYYY-MM-DD"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                :disabled-date="disabledDate"
                @change="handleCreateDateChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-button type="primary" @click="fetchData" :icon="Search" :loading="searchLoading">查询</el-button>
          <CommonUseSearchPanel
              ref="commonUseSearchRef"
              :type="2"
              :payload="getSavedSearchPayload"
              @apply="changeGeneralSearch"
          />
          <el-button @click="clearSearch" :icon="Refresh">重置</el-button>
          <el-button @click="addPurchase" type="danger" :icon="Plus" v-hasPerm="'erp:purchaseTickets:add'">新增</el-button>
          <el-button type="warning" :icon="Upload" v-hasPerm="'erp:purchaseTickets:add'" :loading="uploadLoading"
                     @click.stop="openUpload">导入
          </el-button>
          <el-button type="primary" :icon="Upload" v-hasPerm="'erp:purchaseTickets:add'" :loading="batchUpdateLoading"
                     @click.stop="openBatchUpdate">批量更新
          </el-button>
          <el-button @click="exportPurchase" type="success" :icon="Download" :loading="downloadLoading"
                     v-hasPerm="'erp:purchaseTickets:download'">导出
          </el-button>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
</template>

<script setup>
import {inject, nextTick, onMounted, onUnmounted, reactive, ref, toRefs, watch} from "vue";
import {Download, Plus, Refresh, Search, Upload} from '@element-plus/icons-vue';
import {useRoute, useRouter} from "vue-router";
import {
  getUsers,
  getWarehouse,
  getStatus,
  uploadFile,
  uploadBatchUpdateFile,
  exportPurchaseTicket
} from "@/api/amazon/order/purchaseTicket.js";
import {getProductLines, getServiceUser} from "@/api/amazon/order/workOrder.js";
import {ElMessage} from "element-plus";
import downloadhandler from "@/utils/download-handler.js";
import {handleMaybeAsyncExport} from "@/utils/download-center-export.js";
import UploadDialog from "@/views/erp/work/order/components/uploadDialog.vue";
import CommonUseSearchPanel from "@/views/erp/components/common_use_search_panel.vue";

const router = useRouter();
const emit = defineEmits(['getData', 'addPurchase']);
const uploadDialogRef = ref();
const commonUseSearchRef = ref();
const uploadMode = ref('import');
const state = reactive({
  selectRows: [],
  searchLoading: false,
  downloadLoading: false,
  uploadLoading: false,
  batchUpdateLoading: false,
  warehouseOptions: [],
  userOptions: [],
  statusOptions: [],
  productLineOptions: [],
  serviceUserOptions: [],
})
const {
  selectRows,
  searchLoading,
  downloadLoading,
  uploadLoading,
  batchUpdateLoading,
  warehouseOptions,
  userOptions,
  statusOptions,
  serviceUserOptions,
  productLineOptions,
} = toRefs(state);

const props = defineProps({
  routeDetails: {
    type: [String, Array],
    default: ''
  },
})

const emitter = inject('emitter')

const searchParams = reactive({
  id: '',
  orderId: '',
  materialSku: '',
  accessoriesSku: '',
  purchaseManager: [],
  afterSalesManager: [],
  handler: [],
  createIds: [],
  warehouse: [],
  accessoriesBatchNo: '',
  status: '',
  createDates: [],
  createStartDate: '',
  createEndDate: '',
  lineNames: [],
  isDelay: null
})

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

watch(() => props.routeDetails, (newOrderId) => {
  if (!newOrderId)
    return

  resetSearch()
  searchParams.id = Array.isArray(newOrderId) ? newOrderId[0] : (newOrderId || '')
  fetchData()
}, {immediate: true})

onMounted(() => {
  fetchWarehouse();
  fetchServiceUsers()
  fetchUsers()
  fetchStatus()
  fetchProductLines()
  if (!props.routeDetails) {
    nextTick(() => {
      fetchData()
    })
  }
  emitter.on('refreshPurchaseListPage', fetchData)
})

onUnmounted(() => {
  emitter.off('refreshPurchaseListPage', fetchData)
})

async function fetchUsers() {
  getUsers().then(res => {
    state.userOptions = res.data || [];
  });
}

async function fetchWarehouse() {
  getWarehouse().then(res => {
    state.warehouseOptions = res.data || [];
  });
}

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
  })
}

async function fetchStatus() {
  getStatus().then(res => {
    state.statusOptions = res.data || [];
  });
}

async function fetchProductLines() {
  getProductLines().then(res => {
    state.productLineOptions = res.data
  })
}

function handleCreateDateChange(val) {
  if (val && val.length === 2) {
    searchParams.createStartDate = val[0]
    searchParams.createEndDate = val[1]
  } else {
    searchParams.createStartDate = ''
    searchParams.createEndDate = ''
  }
  fetchData()
}

function fetchData() {
  // 在这里添加查询逻辑
  state.searchLoading = true;
  if (searchParams.status !== '1') {
    searchParams.isDelay = null
  }
  emit('getData', searchParams);
}

function getSavedSearchPayload() {
  return {...searchParams};
}

function changeGeneralSearch(savedSearch) {
  Object.assign(searchParams, savedSearch || {});
  if (searchParams.createDates && searchParams.createDates.length === 2) {
    searchParams.createStartDate = searchParams.createDates[0];
    searchParams.createEndDate = searchParams.createDates[1];
  } else {
    searchParams.createStartDate = '';
    searchParams.createEndDate = '';
  }
  fetchData();
}

// 新增退件记录
function addPurchase() {
  emit('addPurchase');
}

function openUpload() {
  uploadMode.value = 'import';
  uploadDialogRef.value.show({
    action: "/erp/api/v1/work/purchaseTickets/downloadTemp",
    template: "purchase_ticket_import",
    title: "采购配件工单批量导入",
  });
}

function openBatchUpdate() {
  uploadMode.value = 'batchUpdate';
  uploadDialogRef.value.show({
    action: "/erp/api/v1/work/purchaseTickets/downloadBatchUpdateTemp",
    template: "purchase_ticket_batch_update",
    title: "采购配件工单批量更新",
  });
}

function handleUpload(formData) {
  const isBatchUpdate = uploadMode.value === 'batchUpdate';
  if (isBatchUpdate) {
    state.batchUpdateLoading = true;
  } else {
    state.uploadLoading = true;
  }
  const uploadRequest = isBatchUpdate ? uploadBatchUpdateFile(formData) : uploadFile(formData);
  uploadRequest.then(res => {
    // 有错误行时后端直接回写错误 Excel，用 flag 标记
    if (res && res.headers && res.headers.flag === 'error') {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadhandler.downloadError(res.data, "错误列表.xlsx");
    } else {
      ElMessage.success("上传成功！");
    }
  }).catch(e => {
    const errorMsg = e.response?.data?.message || e.message || '未知错误';
    ElMessage.error((isBatchUpdate ? "批量更新失败: " : "导入失败: ") + errorMsg);
  }).finally(() => {
    if (isBatchUpdate) {
      state.batchUpdateLoading = false;
    } else {
      state.uploadLoading = false;
    }
    uploadDialogRef.value?.hide();
    fetchData();
  });
}

async function exportPurchase() {
  state.downloadLoading = true;
  const params = {...searchParams}
  // 勾选了只导勾选行，否则导出全部筛选结果
  if (state.selectRows && state.selectRows.length > 0) {
    params.ids = state.selectRows.map(item => item.id);
  }
  await handleMaybeAsyncExport(exportPurchaseTicket(params), (blob) => {
    downloadhandler.downloadSuccess(blob, `采购配件工单_${Date.now()}.xlsx`);
  });
  state.downloadLoading = false;
}


function resetSearch() {
  // 清空查询条件
  Object.assign(searchParams, {
    id: '',
    orderId: '',
    lineNames: [],
    materialSku: '',
    accessoriesSku: '',
    purchaseManager: [],
    afterSalesManager: [],
    handler: [],
    createIds: [],
    warehouse: [],
    accessoriesBatchNo: '',
    status: '',
    createDates: [],
    createStartDate: '',
    createEndDate: '',
    isDelay: null
  });
}

function clearSearch() {
  resetSearch()
  commonUseSearchRef.value?.clearSelection()
  const nextQuery = {...router.currentRoute.value.query}
  delete nextQuery.details
  router.replace({
    path: router.currentRoute.value.path,
    query: nextQuery,
  })
  fetchData();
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
