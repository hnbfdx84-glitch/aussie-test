<template>
  <div class="main-sty excel-page">
    <el-alert :title="targetId ? '用文件中的全部工作表替换当前报表，源文件仍保存在目录里，名称和编码保持不变。' : '源文件会保存到目录 data/report-excel，并解析其中的全部工作表。发布后，有查看权限的用户才能在列表里打开。'" type="info" show-icon :closable="false" />
    <el-form class="excel-form" label-width="100px" style="margin-top: 16px" @submit.prevent="submit">
      <el-form-item label="报表名称">
        <el-input v-model="form.name" placeholder="默认使用文件名" :disabled="!!targetId" />
      </el-form-item>
      <el-form-item label="编码" >
        <el-input v-model="form.code" placeholder="可留空自动生成" :disabled="!!targetId" />
      </el-form-item>
      <el-form-item v-if="!targetId" label="作为模板">
        <div class="excel-switch">
          <el-switch v-model="form.template" />
          <span class="form-tip">打开后只出现在“报表模板”，报表列表里不显示。</span>
        </div>
      </el-form-item>
      <el-form-item label="Excel">
        <el-upload ref="uploadRef" drag :auto-upload="false" :show-file-list="true" :limit="1" accept=".xls,.xlsx,.xlsm,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" :on-change="onFile" :on-remove="onRemove" :on-exceed="onExceed">
          <div>将 Excel 文件拖到此处，或点击选择</div>
          <template #tip>支持 Excel 格式（.xls、.xlsx）。Sheet1、Sheet2 等任务表会按原顺序全部解析。</template>
        </el-upload>
      </el-form-item>
      <el-form-item>
        <div class="excel-actions">
          <el-button type="primary" native-type="submit" :loading="loading">开始解析</el-button>
          <el-button v-if="created.id && createdAction()" native-type="button" type="success" @click="openCreated">{{ createdAction() === 'edit' ? '进入编辑' : '查看报表' }}</el-button>
          <el-button native-type="button" @click="back">返回</el-button>
        </div>
      </el-form-item>
    </el-form>
    <el-alert v-if="errors.length" type="warning" :closable="false" title="部分单元格未导入">
      <div v-for="(item, index) in errors" :key="index">{{ item.sheet }} {{ item.address }} {{ item.message }}</div>
    </el-alert>
  </div>
</template>

<script>
export default { name: 'ReportExcelUpload' };
</script>
<script setup>
import { nextTick, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElLoading, ElMessage } from 'element-plus';
import { excelReportApi } from '@/api/report/excelApi.js';
import { canBrowseReport } from '@/views/report/excel/lib/access.js';
import { backToExcelList, openReportSheet } from '@/views/report/excel/lib/nav.js';

const route = useRoute();
const router = useRouter();
const targetId = ref('');
const uploadRef = ref();
const form = reactive({ name: '', code: '', template: false });
const file = ref(null);
const loading = ref(false);
const errors = ref([]);
const created = reactive({ id: '', name: '', permissions: null });

let autoName = '';
let clearingFile = false;
function rememberFile(raw) {
  if (!raw || clearingFile) return;
  file.value = raw;
  created.id = '';
  created.name = '';
  created.permissions = null;
  errors.value = [];
  const next = String(raw.name || '').replace(/\.xls[xm]?$/i, '');
  if (!targetId.value && (!form.name || form.name === autoName)) {
    form.name = next;
    autoName = next;
  }
}
function onFile(upload) {
  rememberFile(upload.raw);
}
function onRemove() {
  file.value = null;
}
function onExceed(files) {
  const raw = files && files[0];
  const upload = uploadRef.value;
  if (!raw || !upload) return;
  upload.clearFiles();
  if (typeof upload.handleStart === 'function') upload.handleStart(raw);
  else rememberFile(raw);
  ElMessage.info('已改用新选择的文件');
}

function back() {
  backToExcelList(router);
}
function canUpload() {
  return excelReportApi.may('report:excel:upload');
}
function createdAction() {
  const permissions = created.permissions;
  if (
    excelReportApi.canOn(permissions, 'report:excel:design')
    || excelReportApi.canOn(permissions, 'report:excel:update')
    || excelReportApi.canOn(permissions, 'report:excel:publish')
  ) return 'edit';
  if (excelReportApi.canOn(permissions, 'report:excel:query')) return 'view';
  return '';
}
function openCreated() {
  if (!created.id) return;
  if (!openReportSheet(router, { id: created.id, name: created.name, permissions: created.permissions })) back();
}
onMounted(load);
watch(() => (route.query.id || '') + '|' + (route.query.template || ''), (val, prev) => {
  if (prev !== undefined && val !== prev) load();
});
async function load() {
  const id = route.query.id;
  errors.value = [];
  created.id = '';
  created.name = '';
  created.permissions = null;
  if (!id) {
    targetId.value = '';
    form.name = '';
    form.code = '';
    form.template = route.query.template === '1';
    autoName = '';
    if (!(await canUpload())) {
      ElMessage.warning('当前角色不能上传');
      backToExcelList(router);
    }
    return;
  }
  if (id) {
    try {
      const meta = await excelReportApi.getMeta(id);
      const allowed = meta && canBrowseReport(meta) && (
        excelReportApi.canOn(meta.permissions, 'report:excel:import')
        || excelReportApi.canOn(meta.permissions, 'report:excel:upload')
      );
      if (!meta) {
        ElMessage.error('报表不存在');
        backToExcelList(router);
        return;
      }
      if (!canBrowseReport(meta)) {
        ElMessage.warning(meta.status === 'published' ? '当前账号不能查看这张报表' : '报表还未发布。发布后，有查看权限的用户才能打开');
        backToExcelList(router);
        return;
      }
      if (meta.status === 'disabled') {
        ElMessage.warning('报表已停用，不能导入');
        backToExcelList(router);
        return;
      }
      if (!allowed) {
        ElMessage.warning('当前角色不能导入这张报表');
        backToExcelList(router);
        return;
      }
      targetId.value = meta.id;
      form.name = meta.name || '';
      form.code = meta.code || '';
      form.template = !!meta.template;
      autoName = form.name;
    } catch (error) {
      ElMessage.error(error.message || '报表打开失败');
      backToExcelList(router);
    }
    return;
  }
}
async function submit() {
  if (!targetId.value && !(await canUpload())) {
    ElMessage.warning('当前角色不能上传');
    return;
  }
  if (!file.value) {
    ElMessage.warning('请选择文件');
    return;
  }
  if (!/\.xls[xm]?$/i.test(file.value.name || '')) {
    ElMessage.error('只支持 Excel 格式（.xls、.xlsx）');
    return;
  }
  const mask = ElLoading.service({ text: '正在解析 Excel…' });
  loading.value = true;
  try {
    const result = targetId.value
      ? await excelReportApi.importInto(targetId.value, file.value)
      : await excelReportApi.importFile(file.value, form);
    errors.value = result.errors || [];
    clearingFile = true;
    try {
      file.value = null;
      if (uploadRef.value) uploadRef.value.clearFiles();
      created.id = result.row.id;
      created.name = result.row.name;
      created.permissions = result.row.permissions || null;
      await nextTick();
      file.value = null;
    } finally {
      clearingFile = false;
    }
    if (targetId.value) {
      if (errors.value.length) {
        ElMessage.warning('工作表已替换。请先看下方未导入的单元格');
        return;
      }
      ElMessage.success('工作表已替换');
      openCreated();
      return;
    }
    const where = form.template ? '已记为模板，主列表不显示，可在“报表模板”中查看。' : '';
    if (errors.value.length) {
      ElMessage.warning('工作表已导入。' + where + '请先看下方未导入的单元格，再进入编辑');
      return;
    }
    ElMessage.success(form.template ? '工作表已导入，并记为模板' : '工作表已导入');
    openCreated();
  } catch (error) {
    ElMessage.error(error.message || '上传失败');
  } finally {
    loading.value = false;
    mask.close();
  }
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.excel-form :deep(.el-upload) { width: 100%; }
.excel-form :deep(.el-upload-dragger) { width: 100%; }
</style>
