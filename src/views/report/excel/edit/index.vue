<template>
  <div class="main-sty">
    <el-form class="excel-form" label-width="100px" @submit.prevent="save">
      <el-form-item label="报表名称" required>
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="编码">
        <el-input v-model="form.code" placeholder="留空则自动生成" />
      </el-form-item>
      <el-form-item label="模板来源">
        <el-input v-model="form.sourceName" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="form.status">
          <el-option label="草稿" value="draft" />
          <el-option label="已发布" value="published" :disabled="!canPublish()" />
          <el-option label="已停用" value="disabled" />
        </el-select>
      </el-form-item>
      <el-form-item label="作为模板">
        <div class="excel-switch">
          <el-switch v-model="form.template" />
          <span class="form-tip">打开后只出现在报表模板，主列表不显示。</span>
        </div>
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item>
        <div class="excel-actions">
          <el-button type="primary" native-type="submit">保存</el-button>
          <el-button native-type="button" @click="back">返回</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
export default { name: 'ReportExcelEdit' };
</script>
<script setup>
import { onMounted, reactive, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi } from '@/api/report/excelApi.js';
import { backToExcelList, guardReport, openReportSheet } from '@/views/report/excel/lib/nav.js';

const route = useRoute();
const router = useRouter();
const form = reactive({ name: '', code: '', sourceName: '空白 / Sheet1', status: 'draft', template: false, remark: '' });
let savedStatus = 'draft';
let allowLeave = false;
function formShot() {
  return JSON.stringify({
    name: String(form.name || '').trim(),
    code: String(form.code || '').trim(),
    sourceName: String(form.sourceName || '').trim(),
    status: form.status || 'draft',
    template: !!form.template,
    remark: String(form.remark || ''),
  });
}
const initial = ref(formShot());

onBeforeRouteLeave(async () => {
  if (allowLeave || formShot() === initial.value) return true;
  try {
    await ElMessageBox.confirm('报表信息还没保存，离开后这次修改会丢掉。', '离开页面');
    return true;
  } catch {
    return false;
  }
});

onMounted(load);
watch(() => route.params.id || '', (id, prev) => {
  if (prev !== undefined && id !== prev) load();
});
async function load() {
  if (!route.params.id) {
    form.name = '';
    form.code = '';
    form.sourceName = '空白 / Sheet1';
    form.status = 'draft';
    form.template = false;
    form.remark = '';
    savedStatus = 'draft';
    initial.value = formShot();
    return;
  }
  try {
    const meta = await excelReportApi.getMeta(route.params.id);
    if (!guardReport(router, meta, (row) => excelReportApi.canOn(row.permissions, 'report:excel:update'), '当前角色不能修改这张报表')) return;
    Object.assign(form, meta);
    form.name = String(form.name || '').trim();
    form.code = String(form.code || '').trim();
    form.template = !!meta.template;
    savedStatus = meta.status || 'draft';
    initial.value = formShot();
  } catch (error) {
    ElMessage.error(error.message || '报表打开失败');
    allowLeave = true;
    backToExcelList(router);
  }
}

function back() {
  backToExcelList(router);
}
function canPublish() {
  return excelReportApi.canOn(form.permissions, 'report:excel:publish') || savedStatus === 'published';
}
async function save() {
  form.name = String(form.name || '').trim();
  form.code = String(form.code || '').trim();
  if (!form.name) {
    ElMessage.warning('请填写报表名称');
    return;
  }
  if (route.params.id && !excelReportApi.canOn(form.permissions, 'report:excel:update')) {
    ElMessage.warning('当前角色不能修改这张报表');
    return;
  }
  if (!route.params.id && !(await excelReportApi.may('report:excel:add'))) {
    ElMessage.warning('当前角色不能新增报表');
    return;
  }
  if (form.status === 'published' && savedStatus !== 'published' && !excelReportApi.canOn(form.permissions, 'report:excel:publish')) {
    ElMessage.warning('当前角色不能把报表改成已发布');
    return;
  }
  if (route.params.id && form.status === 'disabled' && savedStatus !== 'disabled') {
    try {
      await ElMessageBox.confirm('停用后，表格不能再改。只有能修改这张报表的人还能在列表里看到它。', '停用');
    } catch {
      return;
    }
  }
  try {
    if (route.params.id) {
      if (!form.code) {
        ElMessage.warning('请填写编码');
        return;
      }
      const saved = await excelReportApi.saveInfo({
        id: route.params.id,
        name: form.name,
        code: form.code,
        sourceName: form.sourceName,
        status: form.status,
        template: !!form.template,
        remark: form.remark,
      }, ['name', 'code', 'sourceName', 'status', 'template', 'remark']);
      ElMessage.success(form.status === 'published' && savedStatus !== 'published' ? '已发布' : '已保存');
      savedStatus = form.status;
      allowLeave = true;
      if (!openReportSheet(router, saved)) backToExcelList(router);
      return;
    }
    const row = await excelReportApi.createEmpty({
      name: form.name,
      code: form.code,
      sourceName: form.sourceName,
      status: form.status,
      template: !!form.template,
      remark: form.remark,
    });
    ElMessage.success('已创建');
    allowLeave = true;
    if (!openReportSheet(router, row)) backToExcelList(router);
  } catch (error) {
    ElMessage.error(error.message || '保存失败');
  }
}
</script>

<style src="../excel-ui.css"></style>
