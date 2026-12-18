<template>
  <div class="main-sty supply-price-page">
    <div class="con-header">
      <el-form ref="queryFormRef" class="query-bar" :model="queryParams" :inline="true">
        <el-form-item label="卖家ID" prop="buyerIdList">
          <el-select v-model="queryParams.buyerIdList" class="platform-select" multiple clearable filterable
                     collapse-tags collapse-tags-tooltip placeholder="请选择卖家ID" @change="handleQuery">
            <el-option v-for="item in buyerIdList" :key="item" :label="item" :value="item"/>
          </el-select>
        </el-form-item>
        <el-form-item label="平台SKU" prop="platformSku" class="sku-item">
          <el-input v-model="queryParams.platformSku" clearable placeholder="空格/回车/逗号分隔" style="width: 220px"/>
        </el-form-item>
        <el-form-item label="查询时间" prop="startTime" class="query-start-item">
          <el-date-picker v-model="queryParams.startTime" class="query-date" type="date" value-format="YYYY-MM-DD"
                          placeholder="开始时间" clearable/>
        </el-form-item>
        <el-form-item prop="endTime" class="query-end-item">
          <span class="range-split">-</span>
          <el-date-picker v-model="queryParams.endTime" class="query-date" type="date" value-format="YYYY-MM-DD"
                          placeholder="结束时间" clearable :disabled="queryParams.endTimeEmpty"/>
        </el-form-item>
        <el-form-item prop="endTimeEmpty" class="empty-item">
          <el-checkbox v-model="queryParams.endTimeEmpty" @change="handleEndTimeEmptyChange">结束时间为空</el-checkbox>
        </el-form-item>
        <el-form-item class="action-item">
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button type="primary" class="im-but-one" @click="handleAdd">
            <plus theme="outline" size="16" fill="#fff" :strokeWidth="4"/>
            <span>添加</span>
          </el-button>
          <el-button :disabled="multiple" type="danger" @click="handleDelete">删除</el-button>
          <el-button :disabled="multiple" type="warning" @click="openBatchTime">设置供货价时间</el-button>
          <el-button :disabled="multiple" type="success" @click="openBatchPrice">设置供货价</el-button>
          <el-button type="primary" plain @click="openImport">导入</el-button>
          <el-button type="success" plain :loading="exportLoading" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>
    </div>
    <div class="table-panel">
    <GlobalTable ref="globalTable" height="calc(100vh - 320px)" :tableData="tableData" @loadTable="loadTableData"
                 border @selectionChange="handleSelectionChange">
      <template #field>
        <el-table-column type="selection" width="55"/>
        <el-table-column prop="buyerId" label="卖家ID" width="250" show-overflow-tooltip sortable="custom">
          <template #default="scope">
            {{ scope.row.buyerId || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="platformSku" label="平台SKU" width="350" show-overflow-tooltip sortable="custom">
          <template #default="scope">
            {{ scope.row.platformSku || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="supplyPrice" label="供货价" width="120">
          <template #default="scope">
            <span class="price-text">{{ formatPrice(scope.row.supplyPrice) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="startTime" label="开始时间" width="150" sortable="custom">
          <template #default="scope">
            {{ formatDate(scope.row.startTime) || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="endTime" label="结束时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.endTime) || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="effective" label="当前生效" width="90" align="center">
          <template #header>
            <el-tooltip content="同一卖家ID + 平台SKU中，覆盖今天且开始时间最晚的一条。结束时间为空视为一直有效。" placement="top">
              <span>当前生效</span>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-tag v-if="isEffective(scope.row)" type="success" size="small">生效中</el-tag>
            <el-tag v-else type="info" size="small" effect="plain">未生效</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operatorName" label="最后操作人" width="120" show-overflow-tooltip>
          <template #default="scope">
            {{ scope.row.operatorName || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" sortable="custom">
          <template #default="scope">
            {{ dateTimesFormat(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="170">
          <template #default="scope">
            {{ scope.row.updateTime ? dateTimesFormat(scope.row.updateTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="operate" label="操作" width="210" fixed="right">
          <template #default="scope">
            <div class="row-actions">
              <el-button type="primary" size="small" @click="handleUpdate(scope.row)">编辑</el-button>
              <el-button size="small" @click="openLog(scope.row)">日志</el-button>
              <el-popconfirm confirm-button-text="Yes" cancel-button-text="No" icon-color="#626AEF"
                             title="是否要删除当前记录?" @confirm="confirmDelete(scope.row)">
                <template #reference>
                  <el-button type="danger" size="small" plain>删除</el-button>
                </template>
              </el-popconfirm>
            </div>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
    </div>
  </div>

  <el-dialog v-model="dialog.visible" :title="formData.id ? '编辑供货价' : '添加供货价'" destroy-on-close width="780px">
    <el-form ref="dataFormRef" :model="formData" :rules="rules" class="form-width-fill" label-width="auto">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="卖家ID" prop="buyerId">
            <el-select v-model="formData.buyerId" clearable filterable placeholder="请选择卖家ID" style="width: 100%">
              <el-option v-for="item in formBuyerIdList" :key="item" :label="item" :value="item"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="平台SKU" prop="platformSku">
            <el-input v-model="formData.platformSku" maxlength="128" placeholder="请输入平台SKU"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="开始时间" prop="startTime">
            <el-date-picker v-model="formData.startTime" type="date" value-format="YYYY-MM-DD"
                            placeholder="请选择开始时间" style="width: 100%"/>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="结束时间" prop="endTime">
            <el-date-picker v-model="formData.endTime" type="date" value-format="YYYY-MM-DD"
                            placeholder="请选择结束时间，若不填则视为永久" style="width: 100%"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="供货价" prop="supplyPrice">
            <el-input-number v-model="formData.supplyPrice" :min="0" :precision="2" :step="0.01"
                             :controls="true" controls-position="right"
                             placeholder="请输入供货价" style="width: 100%"/>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
			<span class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" :loading="saveLoading" @click="submitForm">提交</el-button>
			</span>
    </template>
  </el-dialog>

  <el-dialog v-model="batchTimeDialog.visible" title="设置供货价起始时间" destroy-on-close width="520px">
    <el-alert class="batch-tip" type="info" :closable="false" show-icon>
      <template #title>已选 {{ ids.length }} 条。只更新已填写的时间，未填写的保持原值。</template>
    </el-alert>
    <el-form :model="batchTimeForm" label-width="90px">
      <el-form-item label="开始时间">
        <el-date-picker v-model="batchTimeForm.startTime" type="date" value-format="YYYY-MM-DD"
                        placeholder="不填则不更新" clearable style="width: 100%"/>
      </el-form-item>
      <el-form-item label="结束时间">
        <el-date-picker v-model="batchTimeForm.endTime" type="date" value-format="YYYY-MM-DD"
                        placeholder="不填则不更新" clearable style="width: 100%"/>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="batchTimeDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="batchTimeLoading" @click="submitBatchTime">确定</el-button>
      </span>
    </template>
  </el-dialog>

  <el-dialog v-model="batchPriceDialog.visible" title="设置供货价" destroy-on-close width="480px">
    <el-alert class="batch-tip" type="info" :closable="false" show-icon>
      <template #title>已选 {{ ids.length }} 条，将统一修改为填写的供货价。</template>
    </el-alert>
    <el-form ref="batchPriceFormRef" :model="batchPriceForm" :rules="batchPriceRules" label-width="80px">
      <el-form-item label="供货价" prop="supplyPrice">
        <el-input-number v-model="batchPriceForm.supplyPrice" :min="0" :precision="2" :step="0.01"
                         :controls="true" controls-position="right"
                         placeholder="请输入供货价" style="width: 100%"/>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="batchPriceDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="batchPriceLoading" @click="submitBatchPrice">确定</el-button>
      </span>
    </template>
  </el-dialog>

  <UploadDialog ref="uploadDialogRef" @upload="handleImport"/>
  <SupplyPriceLogDialog ref="logDialogRef"/>
</template>
<script>
export default {
  name: "平台SKU供货价"
};
</script>
<script setup>
import {Plus, Search, Refresh, Delete, Upload, Download} from '@icon-park/vue-next';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus';
import {computed, onMounted, reactive, ref, toRefs} from 'vue';
import {dateTimesFormat} from '@/utils/index.js';
import supplyPriceApi from '@/api/erp/supply_price/supplyPriceApi.js';
import UploadDialog from '@/components/Upload/uploadDialog.vue';
import SupplyPriceLogDialog from './components/log_dialog.vue';
import downloadFile from '@/utils/download-handler';

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const batchPriceFormRef = ref(ElForm);
const globalTable = ref();
const uploadDialogRef = ref();
const logDialogRef = ref();

function emptyForm() {
  return {
    id: undefined,
    platformCode: '',
    buyerId: '',
    platformSku: '',
    supplyPrice: undefined,
    startTime: '',
    endTime: '',
  };
}

const state = reactive({
  ids: [],
  multiple: true,
  saveLoading: false,
  uploadLoading: false,
  exportLoading: false,
  batchTimeLoading: false,
  batchPriceLoading: false,
  buyerIdList: [],
  tableData: {records: [], total: 0},
  dialog: {visible: false},
  batchTimeDialog: {visible: false},
  batchPriceDialog: {visible: false},
  batchTimeForm: {startTime: null, endTime: null},
  batchPriceForm: {supplyPrice: undefined},
  queryParams: {
    buyerIdList: [],
    platformSku: '',
    startTime: null,
    endTime: null,
    endTimeEmpty: false,
  },
  formData: emptyForm(),
  rules: {
    buyerId: [{required: true, message: '请选择卖家ID', trigger: 'change'}],
    platformSku: [{required: true, message: '请输入平台SKU', trigger: 'blur'}],
    supplyPrice: [{required: true, message: '请输入供货价', trigger: 'blur'}],
    startTime: [{required: true, message: '请输入开始时间', trigger: 'blur'}],
    endTime: [{
      validator: (rule, value, callback) => {
        if (value && state.formData.startTime && value < state.formData.startTime) {
          callback(new Error('结束时间不能早于开始时间'));
          return;
        }
        callback();
      },
      trigger: 'change',
    }],
  },
  batchPriceRules: {
    supplyPrice: [{required: true, message: '请输入供货价', trigger: 'blur'}],
  },
});

const {
  ids,
  multiple,
  saveLoading,
  exportLoading,
  batchTimeLoading,
  batchPriceLoading,
  buyerIdList,
  tableData,
  queryParams,
  formData,
  rules,
  dialog,
  batchTimeDialog,
  batchPriceDialog,
  batchTimeForm,
  batchPriceForm,
  batchPriceRules,
} = toRefs(state);

const formBuyerIdList = computed(() => {
  const list = state.buyerIdList.slice();
  const current = state.formData.buyerId;
  if (current && !list.includes(current)) {
    list.unshift(current);
  }
  return list;
});

onMounted(() => {
  loadBuyerIds();
  handleQuery();
});

function loadBuyerIds() {
  supplyPriceApi.getSupplyPriceBuyerIdList().then(res => {
    const list = Array.isArray(res.data) ? res.data : [];
    state.buyerIdList = list.filter(item => item);
  });
}

function handleQuery() {
  const {startTime, endTime, endTimeEmpty} = state.queryParams;
  if (!endTimeEmpty && startTime && endTime && endTime < startTime) {
    ElMessage.warning('结束时间不能早于开始时间');
    return;
  }
  globalTable.value.loadTable(state.queryParams);
}

function handleEndTimeEmptyChange(checked) {
  if (checked) {
    state.queryParams.endTime = null;
  }
}

function resetQuery() {
  queryFormRef.value.resetFields();
  globalTable.value.clearSort();
  handleQuery();
}

function splitSkuList(value) {
  if (!value) {
    return [];
  }
  return String(value)
      .split(/[\s,，]+/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
}

function buildQueryBody() {
  const skuList = splitSkuList(state.queryParams.platformSku);
  const endTimeEmpty = !!state.queryParams.endTimeEmpty;
  return {
    buyerIdList: state.queryParams.buyerIdList && state.queryParams.buyerIdList.length
        ? state.queryParams.buyerIdList : undefined,
    platformSkuList: skuList.length ? skuList.join(',') : undefined,
    startTime: state.queryParams.startTime || undefined,
    endTime: endTimeEmpty ? undefined : (state.queryParams.endTime || undefined),
    endTimeIsExist: endTimeEmpty ? false : undefined,
  };
}

function loadTableData(data) {
  supplyPriceApi.page({
    ...buildQueryBody(),
    currentpage: data.currentpage,
    pagesize: data.pagesize,
    sort: data.sort,
    order: data.order,
  }).then(res => {
    const page = res.data || {};
    state.tableData.records = page.records || [];
    state.tableData.total = page.total || 0;
  }).catch(() => {
    state.tableData.records = [];
    state.tableData.total = 0;
  });
}

function handleSelectionChange(selection) {
  state.ids = selection.map(item => item.id);
  state.multiple = !selection.length;
}

function handleAdd() {
  state.formData = emptyForm();
  state.dialog.visible = true;
}

function handleUpdate(row) {
  state.formData = {
    id: row.id,
    platformCode: row.platformCode || '',
    buyerId: row.buyerId || '',
    platformSku: row.platformSku || '',
    supplyPrice: row.supplyPrice,
    startTime: formatDate(row.startTime),
    endTime: formatDate(row.endTime),
  };
  state.dialog.visible = true;
}

function cancel() {
  state.dialog.visible = false;
  state.formData = emptyForm();
}

function buildPayload() {
  return {
    id: state.formData.id,
    platformCode: (state.formData.platformCode || '').trim(),
    buyerId: (state.formData.buyerId || '').trim(),
    platformSku: (state.formData.platformSku || '').trim(),
    supplyPrice: state.formData.supplyPrice,
    startTime: state.formData.startTime || null,
    endTime: state.formData.endTime || null,
  };
}

function submitForm() {
  dataFormRef.value.validate((isValid) => {
    if (!isValid) {
      return;
    }
    state.saveLoading = true;
    const payload = buildPayload();
    const request = payload.id ? supplyPriceApi.update(payload) : supplyPriceApi.save(payload);
    request.then(() => {
      ElMessage.success('保存成功');
      state.dialog.visible = false;
      handleQuery();
    }).catch(() => {
      // 错误提示由 axios 拦截器统一处理（如重复记录提醒），此处仅吞掉避免未捕获拒绝
    }).finally(() => {
      state.saveLoading = false;
    });
  });
}

function confirmDelete(row) {
  supplyPriceApi.remove(row.id).then(() => {
    ElMessage.success('删除成功');
    handleQuery();
  });
}

function handleDelete() {
  if (!state.ids.length) {
    ElMessage.warning('请选择要删除的记录');
    return;
  }
  ElMessageBox.confirm(
      `确定要删除选中的 ${state.ids.length} 条记录吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(() => {
    return Promise.all(state.ids.map(id => supplyPriceApi.remove(id)));
  }).then(() => {
    ElMessage.success('删除成功');
    handleQuery();
  }).catch((err) => {
    if (err === 'cancel' || err === 'close') {
      ElMessage.info('已取消删除');
      return;
    }
    handleQuery();
  });
}

function queryBody() {
  return buildQueryBody();
}

function openBatchTime() {
  if (!state.ids.length) {
    ElMessage.warning('请选择要修改的记录');
    return;
  }
  state.batchTimeForm = {startTime: null, endTime: null};
  state.batchTimeDialog.visible = true;
}

function submitBatchTime() {
  const startTime = state.batchTimeForm.startTime || null;
  const endTime = state.batchTimeForm.endTime || null;
  if (!startTime && !endTime) {
    ElMessage.warning('请至少填写开始时间或结束时间');
    return;
  }
  if (startTime && endTime && endTime < startTime) {
    ElMessage.warning('结束时间不能早于开始时间');
    return;
  }
  state.batchTimeLoading = true;
  supplyPriceApi.batchUpdate({
    idList: state.ids,
    startTime,
    endTime,
  }).then(() => {
    ElMessage.success('修改成功');
    state.batchTimeDialog.visible = false;
    handleQuery();
  }).catch(() => {
  }).finally(() => {
    state.batchTimeLoading = false;
  });
}

function openBatchPrice() {
  if (!state.ids.length) {
    ElMessage.warning('请选择要修改的记录');
    return;
  }
  state.batchPriceForm = {supplyPrice: undefined};
  state.batchPriceDialog.visible = true;
}

function submitBatchPrice() {
  batchPriceFormRef.value.validate((isValid) => {
    if (!isValid) {
      return;
    }
    state.batchPriceLoading = true;
    supplyPriceApi.batchUpdate({
      idList: state.ids,
      supplyPrice: state.batchPriceForm.supplyPrice,
    }).then(() => {
      ElMessage.success('修改成功');
      state.batchPriceDialog.visible = false;
      handleQuery();
    }).catch(() => {
    }).finally(() => {
      state.batchPriceLoading = false;
    });
  });
}

function handleExport() {
  const selected = state.ids.length ? {idList: state.ids} : queryBody();
  state.exportLoading = true;
  supplyPriceApi.exportExcel(selected).then(res => {
    const file = res && res.data instanceof Blob ? res.data : res;
    downloadFile.downloadSuccess(file, '平台SKU供货价.xlsx');
  }).catch(e => {
    downloadFile.downloadFail(e);
  }).finally(() => {
    state.exportLoading = false;
  });
}

function openLog(row) {
  logDialogRef.value.show(row);
}

function openImport() {
  uploadDialogRef.value.show({
    title: '导入平台SKU供货价',
    tips: '导入说明：\n' +
        '1、开始时间和结束时间格式为 yyyy-MM-dd，若结束时间不填则视为永久有效。\n' +
        '2、【是否删除】 填 0 或 1，1表示删除，0表示不删除，若不填则视为不删除。\n' +
        '3、按卖家ID+平台SKU+开始时间比对数据：没有则新增，若已存在则更新原记录并记录变更日志。\n' +
        '4、只处理上传的Excel文件数据。',
    tipsType: 'error',
    templateCallback: downloadTemplate,
  });
}

function downloadTemplate() {
  supplyPriceApi.downloadTemplate().then(res => {
    const file = res && res.data instanceof Blob ? res.data : res;
    downloadFile.downloadError(file, '平台SKU供货价.xlsx');
    ElMessage.success('模板已下载');
  }).catch(e => {
    downloadFile.downloadFail(e);
  });
}

function handleImport(formData) {
  state.uploadLoading = true;
  supplyPriceApi.importExcel(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "平台SKU供货价异常信息.xlsx");
    } else {
      ElMessage.success("导入成功！");
    }
    uploadDialogRef.value.hide();
    handleQuery();
  }).catch(e => {
    ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
    uploadDialogRef.value.hide();
  }).finally(() => {
    state.uploadLoading = false;
  });
}

function formatDate(value) {
  if (!value) {
    return '';
  }
  if (Array.isArray(value)) {
    const [year, month, day] = value;
    const pad = (num) => String(num).padStart(2, '0');
    return year + '-' + pad(month) + '-' + pad(day);
  }
  return String(value).slice(0, 10);
}

function isEffective(row) {
  return row && (row.effective === true || row.effective === 1 || row.effective === '1');
}

function formatPrice(value) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    return value;
  }
  return num.toFixed(2);
}
</script>
<style scoped>
.con-header {
  background: #fff;
  padding: 8px 12px 4px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 12px;
  overflow-x: auto;
}

.query-bar {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}

.con-header .el-form--inline .el-form-item {
  margin-right: 8px;
  margin-bottom: 4px;
  flex: 0 0 auto;
}

.con-header .el-form--inline .query-start-item {
  margin-right: 0;
}

.platform-select {
  width: 180px;
}

.con-header .el-form--inline .sku-item {
  flex: 0 0 auto;
}

.query-date {
  width: 140px !important;
}

.query-end-item {
  margin-right: 8px;
}

.range-split {
  display: inline-block;
  margin: 0 4px;
  color: #909399;
}

.empty-item {
  margin-right: 4px;
}

.action-item {
  margin-right: 0;
  margin-bottom: 4px;
}

.action-item :deep(.el-form-item__content) {
  flex-wrap: nowrap;
  gap: 6px;
}

.action-item :deep(.el-button) {
  margin-left: 0;
}

.action-item :deep(.im-but-one) {
  padding: 4px 10px;
}

.batch-tip {
  margin-bottom: 16px;
}

.batch-tip :deep(.el-alert__title) {
  font-size: 13px;
  font-weight: 400;
  line-height: 1.6;
}

.con-header .el-form-item__label {
  font-weight: 500;
  color: #606266;
  min-width: 0;
  padding-right: 6px;
}

.price-text {
  font-variant-numeric: tabular-nums;
  color: #303133;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row-actions :deep(.el-button) {
  margin-left: 0;
}

.table-panel :deep(.el-table) {
  height: calc(100vh - 320px) !important;
}

.table-panel :deep(.el-pagination) {
  position: relative;
  z-index: 2;
  margin-top: 12px;
  background: #fff;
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
