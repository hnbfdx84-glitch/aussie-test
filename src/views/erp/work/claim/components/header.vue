<template>
  <div class="search-header">
    <el-form :model="searchParams" class="search-form">
      <el-row :gutter="20">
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
          <el-form-item label="仓库SKU">
            <el-input
                v-model="searchParams.sku"
                placeholder="请输入仓库SKU"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="仓库">
            <el-select
                v-model="searchParams.warehouses"
                placeholder="请选择仓库" multiple filterable clearable
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                style="width: 100%"
            >
              <el-option
                  v-for="item in warehouses"
                  :key="item.warehouseId"
                  :label="item.warehouse"
                  :value="item.warehouse"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="仓库单号">
            <el-input
                v-model="searchParams.warehouseOrderNo"
                placeholder="仓库单号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="物流号">
            <el-input
                v-model="searchParams.trackingNum"
                placeholder="物流号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="赔付类型">
            <el-select
                v-model="searchParams.claimType"
                placeholder="请选择赔付类型"
                clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option label="发错货" :value="1"/>
              <el-option label="妥投未收到" :value="2"/>
              <el-option label="在途丢件" :value="3"/>
              <el-option label="破损/少件" :value="4"/>
              <el-option label="超时无上网" :value="5"/>
              <el-option label="延迟发货" :value="6"/>
              <el-option label="其他" :value="99"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="是否需要退货">
            <el-select
                v-model="searchParams.returnType"
                placeholder="请选择是否需要退货"
                clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option label="是" :value="1"/>
              <el-option label="否" :value="0"/>
              <el-option label="待定" :value="2"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="退货面单归属">
            <el-select
                v-model="searchParams.labelOwner"
                placeholder="请选择退货面单归属"
                clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option label="我方label" :value="1"/>
              <el-option label="仓库label" :value="2"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="处理人">
            <el-select
                v-model="searchParams.handlerIds" placeholder="请选择处理人"
                style="width: 100%;" multiple collapse-tags collapse-tags-tooltip filterable clearable @change="fetchData">
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="赔付情况">
            <el-select
                v-model="searchParams.status"
                placeholder="请选择赔付情况"
                clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option label="待确认" :value="0"/>
              <el-option label="赔付成功" :value="1"/>
              <el-option label="赔付失败" :value="2"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="汇款流水号">
            <el-input
                v-model="searchParams.payFlowNo"
                placeholder="汇款流水号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="赔付日期">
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
        <el-col :span="12">
          <el-button type="primary" @click="fetchData" :icon="Search" :loading="searchLoading">
            查询
          </el-button>
          <el-button @click="clearSearch" :icon="Refresh">
            重置
          </el-button>
          <el-button type="success" :loading="exportLoading" @click="exportData" :icon="Download"
                     v-hasPerm="'erp:claimRecords:export'">
            导出
          </el-button>
          <el-button @click="addClaimRecords" type="danger" :icon="Plus" v-hasPerm="'erp:claimRecords:add'">
            新增
          </el-button>
          <el-button v-hasPerm="'erp:claimRecords:import'" type="info" :loading="uploadLoading" @click.stop="openUpload"
                     :icon="Upload">导入
          </el-button>
        </el-col>
      </el-row>
    </el-form>
  </div>
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>
</template>

<script setup>
import {inject, onMounted, onUnmounted, reactive, ref, toRefs} from "vue";
import {Download, Plus, Refresh, Search, Upload} from '@element-plus/icons-vue';

import orderListApi from "@/api/amazon/order/orderListApi";
import {ElMessage} from "element-plus";
import UploadDialog from "./uploadDialog.vue";
import downloadFile from "@/utils/download-handler";
import {handleMaybeAsyncExport} from "@/utils/download-center-export.js";
import {exportFile, uploadFile} from "@/api/amazon/order/claimRecord";
import {getServiceUser} from "@/api/amazon/order/workOrder";

const uploadDialogRef = ref();
const emit = defineEmits(['getData', 'addClaimRecords']);
const state = reactive({
  platformList: [],
  warehouses: [],
  selectRows: [],
  searchLoading: false,
  uploadLoading: false,
  exportLoading: false,
  serviceUserOptions: [],
})
const {
  selectRows,
  platformList,
  warehouses,
  searchLoading,
  serviceUserOptions,
  exportLoading,
  uploadLoading,
} = toRefs(state);

const emitter = inject('emitter')

const searchParams = reactive({
  orderId: '',
  sku: '',
  warehouses: [],
  handlerIds: [],
  warehouseOrderNo: '',
  trackingNum: '',
  claimType: '',
  returnType: '',
  labelOwner: '',
  status: '',
  payFlowNo: '',
  startDate: '',
  endDate: '',
})

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

onMounted(() => {
  fetchWarehouses()
  fetchServiceUsers()
  emitter.on('refreshClaimListPage', fetchData)
})

onUnmounted(() => {
  emitter.off('refreshClaimListPage', fetchData)
})

function handleDateChange(val) {
  if (val && val.length === 2) {
    searchParams.startDate = val[0]
    searchParams.endDate = val[1]
  } else {
    searchParams.startDate = ''
    searchParams.endDate = ''
  }
}

async function fetchWarehouses() {
  orderListApi.getWarehouseListByCountry().then(res => {
    state.warehouses = res.data || []
  })
}

function fetchData() {
  // 在这里添加查询逻辑
  state.searchLoading = true;
  emit('getData', searchParams);
}


// 新增索赔记录
function addClaimRecords() {
  emit('addClaimRecords');
}

function clearSearch() {
  // 清空查询条件
  Object.assign(searchParams, {
    orderId: '',
    sku: '',
    warehouses: [],
    handlerIds: [],
    warehouseOrderNo: '',
    trackingNum: '',
    claimType: '',
    returnType: '',
    labelOwner: '',
    status: '',
    payFlowNo: '',
    startDate: '',
    endDate: '',
  });
  fetchData();
}

async function exportData() {
  state.exportLoading = true
  let params = {
    ...searchParams
  }
  if (state.selectRows && state.selectRows.length) {
    params.ids = state.selectRows.map(s => s.id)
  }
  await handleMaybeAsyncExport(exportFile(params), (blob) => {
    downloadFile.downloadSuccess(blob, "仓库索赔记录_" + Date.now() + ".xlsx")
  })
  state.exportLoading = false
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/claim/records/downloadTemp", 'template':
        "import_claim_record", 'title': "索赔记录批量导入"
  });
}

function handleUpload(formData) {
  // 方法1：使用 get() 检查
  console.log('formData.get("file"):', formData.get("file")); // 应该显示 [object File]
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

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
  })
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
