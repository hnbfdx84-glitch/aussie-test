<template>
  <div class="search-header">
    <el-form :model="searchParams" class="search-form">
      <el-row :gutter="20">
        <el-col :span="4">
          <el-form-item label="Account">
            <el-select
                v-model="searchParams.accounts"
                placeholder="请选择Account" multiple filterable clearable
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                style="width: 100%"
            >
              <el-option
                  v-for="item in accounts"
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
          <el-form-item label="平台sku">
            <el-input
                v-model="searchParams.platformSku"
                placeholder="请输入平台sku"
                clearable
                @keyup.enter="fetchData"
            />
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="Type">
            <el-select
                v-model="searchParams.types"
                placeholder="请选择Type" multiple filterable clearable allow-create
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                style="width: 100%"
            >
              <el-option
                  v-for="item in types"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="Appeal or No">
            <el-select
                v-model="searchParams.appealStatus"
                placeholder="请选择Appeal or No" clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option key="Yes" label="Yes" value="Yes"/>
              <el-option key="No" label="No" value="No"/>
              <el-option key="No need" label="No need" value="No need"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="Defect Counted">
            <el-select
                v-model="searchParams.defectCounted"
                placeholder="请选择Defect Counted" clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option key="Yes" label="Yes" value="Yes"/>
              <el-option key="No" label="No" value="No"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="优先级">
            <el-select
                v-model="searchParams.priority"
                placeholder="请选择优先级" clearable
                style="width: 100%"
                @change="fetchData"
            >
              <el-option key="高" label="高" value="高"/>
              <el-option key="中" label="中" value="中"/>
              <el-option key="低" label="低" value="低"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="4">
          <el-form-item label="Claim Status">
            <el-select
                v-model="searchParams.claimStatuses"
                placeholder="请选择Claim Status" multiple filterable clearable
                collapse-tags collapse-tags-tooltip :max-collapse-tags="1"
                style="width: 100%"
            >
              <el-option
                  v-for="item in claimStatuses"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="Appeal Deadline">
            <el-date-picker
                v-model="searchParams.createTimes"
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
        <el-col :span="10">
          <el-button type="primary" @click="fetchData" :icon="Search" :loading="searchLoading">
            查询
          </el-button>
          <el-button @click="clearSearch" :icon="Refresh">
            重置
          </el-button>
          <el-button type="success" :loading="exportLoading" @click="exportData" :icon="Download"
                     v-hasPerm="'erp:azClaimRecords:export'">
            导出
          </el-button>
          <el-button @click="addClaimRecords" type="danger" :icon="Plus" v-hasPerm="'erp:azClaimRecords:add'">
            新增
          </el-button>
          <el-button v-hasPerm="'erp:azClaimRecords:import'" type="info" :loading="uploadLoading"
                     @click.stop="openUpload"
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

import {ElMessage} from "element-plus";
import UploadDialog from "./uploadDialog.vue";
import downloadFile from "@/utils/download-handler";
import {handleMaybeAsyncExport} from "@/utils/download-center-export.js";
import {exportFile, uploadFile, getDicTypes, getAccounts} from "@/api/amazon/order/azClaimRecord";

const uploadDialogRef = ref();
const emit = defineEmits(['getData', 'addAZClaimRecords']);
const state = reactive({
  types: [],
  accounts: [],
  claimStatuses: [],
  selectRows: [],
  searchLoading: false,
  uploadLoading: false,
  exportLoading: false,
})
const {
  selectRows,
  types,
  accounts,
  claimStatuses,
  searchLoading,
  uploadLoading,
  exportLoading,
} = toRefs(state);

const emitter = inject('emitter')

const searchParams = reactive({
  orderId: '',
  platformSku: '',
  types: [],
  appealStatus: '',
  defectCounted: '',
  priority: '',
  accounts: [],
  claimStatuses: [],
  startDate: '',
  endDate: '',
})

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

onMounted(() => {
  fetchTypes()
  fetchClaimStatuses()
  fetchAccounts()
  emitter.on('refreshAZClaimListPage', fetchData)
})

onUnmounted(() => {
  emitter.off('refreshAZClaimListPage', fetchData)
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

async function fetchTypes() {
  getDicTypes('A_Z_CLAIM_TYPE').then(res => {
    state.types = res.data || []
  })
}

async function fetchClaimStatuses() {
  getDicTypes('A_Z_CLAIM_STATUS').then(res => {
    state.claimStatuses = res.data || []
  })
}

async function fetchAccounts() {
  getAccounts().then(res => {
    state.accounts = res.data || []
  })
}

function fetchData() {
  // 在这里添加查询逻辑
  state.searchLoading = true;
  emit('getData', searchParams);
}


// 新增索赔记录
function addClaimRecords() {
  emit('addAZClaimRecords');
}

function clearSearch() {
  // 清空查询条件
  Object.assign(searchParams, {
    orderId: '',
    platformSku: '',
    types: [],
    appealStatus: '',
    defectCounted: '',
    priority: '',
    accounts: [],
    claimStatuses: [],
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
    downloadFile.downloadSuccess(blob, "AZ索赔记录_" + Date.now() + ".xlsx")
  })
  state.exportLoading = false
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/az/claim/downloadTemp", 'template':
        "import_az_claim_record", 'title': "AZ索赔记录批量导入"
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
