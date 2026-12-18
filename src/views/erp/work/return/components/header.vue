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
          <el-form-item label="ERP订单号">
            <el-input
                v-model="searchParams.orderItemId"
                placeholder="请输入ERP订单号"
                clearable
                @keyup.enter="fetchData"
            />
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
        <el-form-item label="买家ID">
          <el-select
              v-model="searchParams.buyerIds"
              clearable filterable
              placeholder="请选择买家ID"
              multiple collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
              @change="fetchData"
              style="width: 100%"
          >
            <el-option
                v-for="item in buyerIds"
                :key="item"
                :label="item"
                :value="item"/>
          </el-select>
        </el-form-item>
        <el-col :span="4">
          <el-form-item label="退件跟踪号">
            <el-input
                v-model="searchParams.trackingNum"
                placeholder="请输入退件跟踪号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="退达仓库">
            <el-select
                v-model="searchParams.warehouse"
                placeholder="请选择退达仓库" multiple filterable clearable @change="fetchData"
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                style="width: 100%"
            >
              <el-option v-for="(item, index) in warehouseOptions" :key="index" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="退件状态">
            <el-select
                v-model="searchParams.status" @change="fetchData"
                placeholder="请选择退件状态" clearable
                style="width: 100%"
            >
              <el-option :key="1" label="外箱完好" :value="1"/>
              <el-option :key="2" label="外箱破损" :value="2"/>
              <el-option :key="3" label="无原包装箱" :value="3"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="处理方式">
            <el-select
                v-model="searchParams.handleType" @change="fetchData"
                placeholder="请选择处理方式" clearable
                style="width: 100%"
            >
              <el-option :key="1" label="原SKU 上架" :value="1"/>
              <el-option :key="7" label="换SKU转正常销售" :value="7"/>
              <el-option :key="8" label="二手折价上架" :value="8"/>
              <el-option :key="3" label="留作配件" :value="3"/>
              <el-option :key="4" label="销毁" :value="4"/>
              <el-option :key="5" label="二手商保留" :value="5"/>
              <el-option :key="6" label="二手SKU待创建/绑定" :value="6"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="创建人">
            <el-select
                v-model="searchParams.createId" placeholder="请选择创建人"
                style="width: 100%;" filterable clearable @change="fetchData">
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="退达时间">
            <el-date-picker
                v-model="searchParams.arrivedDates"
                type="daterange"
                value-format="YYYY-MM-DD"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                @change="handleDateChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="创建时间">
            <el-date-picker
                v-model="searchParams.createDates"
                type="daterange"
                value-format="YYYY-MM-DD"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                style="width: 100%"
                @change="handleCreateDateChange"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-button type="primary" @click="fetchData" :icon="Search" :loading="searchLoading">
            查询
          </el-button>
          <el-button @click="clearSearch" :icon="Refresh">
            重置
          </el-button>
          <el-button @click="addRecords" type="danger" :icon="Plus" v-hasPerm="'erp:returnRecords:add'">
            新增
          </el-button>
          <el-button type="warning" :icon="Upload" v-hasPerm="'erp:returnRecords:add'" :loading="uploadLoading"
                     @click.stop="openUpload">
            导入
          </el-button>
          <el-button @click="exportRecords" type="success" :icon="Download" :loading="downloadLoading"
                     v-hasPerm="'erp:returnRecords:download'">
            导出
          </el-button>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
</template>

<script setup>
import {inject, onMounted, onUnmounted, reactive, ref, toRefs, watch} from "vue";
import {Download, Plus, Refresh, Search, Upload} from '@element-plus/icons-vue';
import {useRouter} from "vue-router";
import {getWarehouseItems, exportReturnRecords, uploadReturnRecordsFile} from "@/api/amazon/order/returnRecord.js";
import {getServiceUser} from "@/api/amazon/order/workOrder.js";
import {ElMessage} from "element-plus";
import downloadhandler from "@/utils/download-handler.js";
import {handleMaybeAsyncExport} from "@/utils/download-center-export.js";
import {getBuyerIds} from "@/api/amazon/order/returnLabel.js";
import UploadDialog from "@/views/erp/work/order/components/uploadDialog.vue";

const router = useRouter();
const emit = defineEmits(['getData', 'addRecords']);
const uploadDialogRef = ref();
const state = reactive({
  types: [],
  accounts: [],
  claimStatuses: [],
  selectRows: [],
  searchLoading: false,
  downloadLoading: false,
  uploadLoading: false,
  warehouseOptions: [],
  buyerIds: [],
  serviceUserOptions: [],
})
const {
  selectRows,
  searchLoading,
  downloadLoading,
  uploadLoading,
  warehouseOptions,
  buyerIds,
  serviceUserOptions,
} = toRefs(state);

const props = defineProps({
  routeOrderId: {
    type: [String, Array],
    default: ''
  },
  routeOrderItemId: {
    type: [String, Array],
    default: ''
  }
})

const emitter = inject('emitter')

const searchParams = reactive({
  orderId: '',
  orderItemId: '',
  materialSku: '',
  buyerIds: [],
  trackingNum: '',
  warehouse: [],
  status: '',
  handleType: '',
  arrivedDates: [],
  claimStatuses: [],
  startDate: '',
  endDate: '',
  createId: '',
  createDates: [],
  createStartDate: '',
  createEndDate: '',
})

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

watch(() => props.routeOrderId, (newOrderId) => {
  if (!newOrderId)
    return

  resetSearch()
  searchParams.orderId = Array.isArray(newOrderId) ? newOrderId[0] : (newOrderId || '')
  fetchData()
}, {immediate: true})

watch(() => props.routeOrderItemId, (newOrderItemId) => {
  if (!newOrderItemId)
    return

  resetSearch()
  searchParams.orderItemId = Array.isArray(newOrderItemId) ? newOrderItemId[0] : (newOrderItemId || '')
  fetchData()
}, {immediate: true})

onMounted(() => {
  initWarehouseItems();
  fetchServiceUsers()
  fetchBuyerIds()
  emitter.on('refreshRecordsListPage', fetchData)
})

onUnmounted(() => {
  emitter.off('refreshRecordsListPage', fetchData)
})

function initWarehouseItems() {
  getWarehouseItems().then(res => {
    state.warehouseOptions = res.data || [];
  });
}

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
  })
}

async function fetchBuyerIds() {
  getBuyerIds().then(res => {
    state.buyerIds = res.data || [];
  });
}

function handleDateChange(val) {
  if (val && val.length === 2) {
    searchParams.startDate = val[0]
    searchParams.endDate = val[1]
  } else {
    searchParams.startDate = ''
    searchParams.endDate = ''
  }
  fetchData()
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
  emit('getData', searchParams);
}


// 新增退件记录
function addRecords() {
  emit('addRecords');
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/work/return/records/downloadTemp",
    template: "return_records_import",
    title: "退件记录批量导入",
  });
}

function handleUpload(formData) {
  state.uploadLoading = true;
  uploadReturnRecordsFile(formData).then(res => {
    if (res && res.headers && res.headers.flag === 'error') {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadhandler.downloadError(res.data, "错误列表.xlsx");
    } else {
      ElMessage.success("上传成功！");
    }
  }).catch(e => {
    const errorMsg = e.response?.data?.message || e.message || '未知错误';
    ElMessage.error("导入失败: " + errorMsg);
  }).finally(() => {
    state.uploadLoading = false;
    uploadDialogRef.value?.hide();
    fetchData();
  });
}

async function exportRecords() {
  state.downloadLoading = true;
  const params = {...searchParams}
  if (state.selectRows && state.selectRows.length > 0) {
    params.ids = state.selectRows.map(item => item.id);
  }
  await handleMaybeAsyncExport(exportReturnRecords(params), (blob) => {
    downloadhandler.downloadSuccess(blob, `退件记录_${Date.now()}.xlsx`);
  });
  state.downloadLoading = false;
}


function resetSearch() {
  // 清空查询条件
  Object.assign(searchParams, {
    orderId: '',
    orderItemId: '',
    buyerIds: [],
    materialSku: '',
    trackingNum: '',
    warehouse: [],
    status: '',
    handleType: '',
    arrivedDates: [],
    claimStatuses: [],
    startDate: '',
    endDate: '',
    createId: '',
    createDates: [],
    createStartDate: '',
    createEndDate: '',
  });
}

function clearSearch() {
  resetSearch()
  const nextQuery = {...router.currentRoute.value.query}
  delete nextQuery.wOrderId
  delete nextQuery.rOId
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
</style>
