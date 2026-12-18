<template>
  <div class="main-sty excel-sheet-page" v-loading="loading">
    <el-alert v-if="meta.status === 'disabled'" title="报表已停用，表格不能改。有修改权限时，点“修改信息”可以把状态改回草稿或已发布。" type="warning" :closable="false" />
    <el-alert v-if="meta.template" title="这是报表模板，主列表里不显示。可在“报表模板”中查看，或用“生成报表”做一份正式报表。" type="info" :closable="false" />
    <div class="excel-bar">
      <el-button @click="back">返回</el-button>
      <el-button v-if="meta.status === 'disabled' && can('report:excel:update')" type="primary" @click="openInfo">修改信息</el-button>
      <el-button v-if="canSaveSheet && meta.status !== 'disabled'" type="primary" :disabled="!workbook" :loading="saving" @click="save('draft')">{{ can('report:excel:update') ? '保存草稿' : '保存' }}</el-button>
      <el-button v-if="can('report:excel:publish') && meta.status !== 'disabled'" type="success" :disabled="!workbook" :loading="saving" @click="save('published')">发布</el-button>
      <el-button v-if="can('report:excel:export')" :disabled="!workbook" @click="download">导出</el-button>
      <el-button v-if="can('report:excel:download')" :disabled="!workbook" @click="download">下载</el-button>
      <el-button v-if="can('report:excel:config')" :disabled="!workbook" @click="openConfig">区域配置</el-button>
      <el-button v-if="can('report:excel:history') || can('report:excel:rollback')" :disabled="!meta.id" @click="openHistory">历史版本</el-button>
      <span class="sheet-name">{{ meta.name }} · v{{ meta.version }}</span>
    </div>
    <ReportWorkbench
      v-if="workbook"
      :workbook="workbook"
      :readonly="meta.status === 'disabled' || !can('report:excel:design')"
      :allow-formula="can('report:excel:design') && can('report:excel:formula')"
      :allow-style="can('report:excel:design') && can('report:excel:style')"
      :regions="meta.regions || []"
      :unsaved="dirty"
      @change="dirty = true"
      @save="save('draft')"
      @regions="onRegions"
    />
  </div>
</template>

<script>
export default { name: 'ReportExcelDesign' };
</script>
<script setup>
import { computed, markRaw, onMounted, reactive, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi } from '@/api/report/excelApi.js';
import { whenSheetIdle } from '@/views/report/excel/lib/formula.js';
import { backToExcelList, excelTitles, guardReport, openExcel } from '@/views/report/excel/lib/nav.js';
import ReportWorkbench from '@/views/report/excel/components/ReportWorkbench.vue';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const saving = ref(false);
const dirty = ref(false);
const regionsTouched = ref(false);
const workbook = ref(null);
const meta = reactive({ name: '', version: 1, status: 'draft', regions: [] });

onMounted(load);
watch(() => route.params.id, (id, prev) => {
  if (prev && id && id !== prev) load();
});

function can(code) {
  return excelReportApi.canOn(meta.permissions, code);
}
const canSaveSheet = computed(() => can('report:excel:design') || can('report:excel:update'));
async function load() {
  dirty.value = false;
  regionsTouched.value = false;
  loading.value = true;
  try {
    const info = await excelReportApi.getMeta(route.params.id);
    if (!guardReport(router, info, (row) => {
      return excelReportApi.canOn(row.permissions, 'report:excel:design')
        || excelReportApi.canOn(row.permissions, 'report:excel:update')
        || excelReportApi.canOn(row.permissions, 'report:excel:publish');
    }, '当前角色不能打开这张报表')) return;
    const book = await excelReportApi.getBook(route.params.id);
    if (!book) {
      ElMessage.error('报表不存在');
      backToExcelList(router);
      return;
    }
    Object.assign(meta, info);
    workbook.value = markRaw(book);
  } catch (error) {
    ElMessage.error(error.message || '报表打开失败');
    backToExcelList(router);
  } finally {
    loading.value = false;
  }
}
function openInfo() {
  openExcel(router, '/report/excel/edit/' + route.params.id, (meta.name || '报表') + ' 资料');
}
function onRegions(next) {
  meta.regions = next;
  regionsTouched.value = true;
}
onBeforeRouteLeave(async () => {
  if (!dirty.value && !regionsTouched.value) return true;
  try {
    await ElMessageBox.confirm('表格已修改，离开后未保存的内容会丢失。', '离开页面');
    return true;
  } catch {
    return false;
  }
});
function back() {
  backToExcelList(router);
}
function openHistory() {
  const path = '/report/excel/history/' + route.params.id;
  router.push({
    path,
    query: {
      title: excelTitles(meta.name).history,
      path,
      from: 'design',
    },
  });
}
function openConfig() {
  const sheets = workbook.value && workbook.value.sheets;
  const sheet = sheets && (sheets.find((item) => String(item.name || '').toLowerCase() === 'sheet1') || sheets[0]);
  const path = '/report/excel/config/' + route.params.id;
  router.push({
    path,
    query: {
      title: excelTitles(meta.name).config,
      path,
      rows: sheet ? sheet.rowCount : '',
      cols: sheet ? sheet.colCount : '',
    },
  });
}
async function flushCalc() {
  const sheets = workbook.value && workbook.value.sheets;
  if (!sheets) return;
  for (let i = 0; i < sheets.length; i++) await whenSheetIdle(sheets[i]);
}
async function save(status) {
  if (!workbook.value || saving.value) {
    if (!workbook.value) ElMessage.warning('表格还没加载完成');
    return;
  }
  const canUpdate = can('report:excel:update');
  const canPublish = can('report:excel:publish');
  if (status === 'published' && !canPublish) {
    ElMessage.warning('当前角色不能发布');
    return;
  }
  if (status === 'draft' && !canSaveSheet.value) {
    ElMessage.warning('当前角色不能保存');
    return;
  }
  let nextStatus = status;
  if (status === 'draft' && !canUpdate) nextStatus = meta.status;
  if (!dirty.value && !regionsTouched.value && meta.status === nextStatus) {
    ElMessage.info(nextStatus === 'published' ? '已经是发布状态，没有新的修改' : '没有新的修改');
    return;
  }
  if (nextStatus === 'draft' && meta.status === 'published') {
    try {
      await ElMessageBox.confirm('这张报表当前是已发布。保存草稿后会变回草稿，需要再次发布才算正式版本。', '保存草稿');
    } catch {
      return;
    }
  }
  saving.value = true;
  const mask = ElLoading.service({ text: '正在保存工作簿…' });
  try {
    await flushCalc();
    const options = {
      status: nextStatus,
      remark: nextStatus === 'published' ? '发布' : '保存草稿',
      keepSource: !dirty.value,
    };
    if (regionsTouched.value) options.regions = meta.regions || [];
    const saved = await excelReportApi.saveWorkbook(route.params.id, workbook.value, options);
    Object.assign(meta, saved);
    dirty.value = false;
    regionsTouched.value = false;
    ElMessage.success(nextStatus === 'published' ? '已发布' : '已保存');
  } catch (error) {
    ElMessage.error(error.message || '保存失败');
  } finally {
    saving.value = false;
    mask.close();
  }
}
async function download() {
  try {
    if (dirty.value) {
      await flushCalc();
      await excelReportApi.exportWorkbook(meta, workbook.value);
      return;
    }
    await excelReportApi.exportReport(meta.id);
  } catch (error) {
    ElMessage.error(error.message || '导出失败');
  }
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.excel-bar { flex: none; margin-top: 0; }
.excel-sheet-page { display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box; height: calc(100vh - 140px); min-height: 0 !important; }
.excel-sheet-page :deep(.workbench) { flex: 1; height: auto !important; min-height: 0; }
</style>
