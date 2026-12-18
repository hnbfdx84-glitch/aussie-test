<template>
  <div class="search-header">
    <el-form :model="searchParams" class="search-form">
      <el-row :gutter="20" style="width: 100%;">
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
                  :key="item.number"
                  :label="item.number"
                  :value="item.number"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="仓库单号">
            <el-input
                v-model="searchParams.warehouseOrderId"
                placeholder="仓库单号"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="到账日期">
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
        <el-col :span="10">
          <el-button type="primary" @click="fetchData" :icon="Search" :loading="searchLoading">
            查询
          </el-button>
          <el-button @click="clearSearch" :icon="Refresh">
            重置
          </el-button>
          <el-button @click="addClaimRecords" type="danger" :icon="Plus" v-hasPerm="'erp:claimActualRecords:add'">
            新增
          </el-button>
          <el-button type="success" :loading="exportLoading"
                     @click="exportData" :icon="Download" v-hasPerm="'erp:claimActualRecords:export'">
            导出
          </el-button>
          <el-button v-hasPerm="'erp:claimActualRecords:import'"
                     type="info" :loading="uploadLoading" @click.stop="openUpload" :icon="Upload">导入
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

import {ElMessage} from "element-plus";
import UploadDialog from "./uploadDialog.vue";
import downloadFile from "@/utils/download-handler";
import {handleMaybeAsyncExport} from "@/utils/download-center-export.js";
import {exportFile, uploadFile} from "@/api/amazon/order/claimActualRecord";
import {getServiceUser} from "@/api/amazon/order/workOrder";
import {getWarehouseList} from "@/api/amazon/order/claimRecord";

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
  warehouses,
  searchLoading,
  exportLoading,
  uploadLoading,
} = toRefs(state);

const emitter = inject('emitter')

const searchParams = reactive({
  warehouses: [],
  warehouseOrderId: '',
  startDate: '',
  endDate: '',
})

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

onMounted(() => {
  fetchWarehouses()
  fetchServiceUsers()
  emitter.on('refreshClaimActualListPage', fetchData)
})

onUnmounted(() => {
  emitter.off('refreshClaimActualListPage', fetchData)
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
  getWarehouseList().then(res => {
    state.warehouses = Object.values(res.data).flat()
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
    warehouses: [],
    warehouseOrderId: '',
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
    downloadFile.downloadSuccess(blob, "仓库索赔到账记录_" + Date.now() + ".xlsx")
  })
  state.exportLoading = false
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/claim/actual/records/downloadTemp", 'template':
        "import_claim_actual_record", 'title': "索赔到账记录批量导入"
  });
}

function handleUpload(formData) {
  // 方法1：使用 get() 检查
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
  warehouses,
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
