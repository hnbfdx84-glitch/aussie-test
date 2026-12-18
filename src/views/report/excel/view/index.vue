<template>
  <div class="main-sty" :class="popup ? 'popup-view' : 'excel-sheet-page'" v-loading="loading">
    <div v-if="!popup" class="excel-bar">
      <el-button @click="back">返回</el-button>
      <el-button v-if="can('report:excel:export')" @click="download">导出</el-button>
      <el-button v-if="can('report:excel:download')" @click="download">下载</el-button>
      <span class="sheet-name">{{ meta.name }}</span>
    </div>
    <el-alert v-if="historyLabel" :title="historyLabel + '。返回历史版本后可以恢复，这里不会替换当前报表。'" type="warning" :closable="false" show-icon />
    <ReportWorkbench v-if="workbook" :workbook="workbook" readonly :allow-formula="false" :allow-style="false" :regions="meta.regions || []" />
  </div>
</template>

<script>
export default { name: 'ReportExcelView' };
</script>
<script setup>
import { computed, markRaw, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { excelReportApi } from '@/api/report/excelApi.js';
import ReportWorkbench from '@/views/report/excel/components/ReportWorkbench.vue';
import { backToExcelList, closeExcelPopup, excelTitles, guardReport } from '@/views/report/excel/lib/nav.js';

const route = useRoute();
const router = useRouter();
const loading = ref(false);
const workbook = ref(null);
const meta = reactive({ name: '', regions: [] });
const historyLabel = ref('');
const popup = computed(() => route.query.popup === '1');
function can(code) {
  return excelReportApi.canOn(meta.permissions, code);
}

onMounted(load);
watch(() => route.params.id + '|' + (route.query.history || ''), (id, prev) => {
  if (prev && id !== prev) load();
});
async function load() {
  historyLabel.value = '';
  workbook.value = null;
  loading.value = true;
  try {
    const info = await excelReportApi.getMeta(route.params.id);
    if (!guardReport(router, info, (row) => {
      return excelReportApi.canOn(row.permissions, 'report:excel:query')
        || excelReportApi.canOn(row.permissions, 'report:excel:design')
        || excelReportApi.canOn(row.permissions, 'report:excel:update')
        || excelReportApi.canOn(row.permissions, 'report:excel:publish')
        || excelReportApi.canOn(row.permissions, 'report:excel:history')
        || excelReportApi.canOn(row.permissions, 'report:excel:rollback');
    }, '当前角色不能查看这张报表')) return;
    Object.assign(meta, info);
    if (route.query.history) {
      const canHistory = excelReportApi.canOn(info.permissions, 'report:excel:history')
        || excelReportApi.canOn(info.permissions, 'report:excel:rollback');
      if (!canHistory) {
        ElMessage.warning('当前角色不能查看历史版本');
        if (popup.value) closeExcelPopup();
        else backToExcelList(router);
        return;
      }
      const row = await excelReportApi.historyRow(route.query.history);
      if (!row || row.reportId !== route.params.id || !row.workbook) {
        ElMessage.error('历史版本不存在');
        if (popup.value) closeExcelPopup();
        else back();
        return;
      }
      const who = [row.user, row.dept].filter(Boolean).join(' / ');
      historyLabel.value = '正在查看 v' + row.version + (who ? '，编辑人 ' + who : '');
      workbook.value = markRaw(row.workbook);
      return;
    }
    const book = await excelReportApi.getBook(route.params.id);
    if (!book) {
      ElMessage.error('报表不存在');
      if (popup.value) closeExcelPopup();
      else backToExcelList(router);
      return;
    }
    workbook.value = markRaw(book);
  } catch (error) {
    ElMessage.error(error.message || '报表打开失败');
    if (route.query.popup !== '1') backToExcelList(router);
  } finally {
    loading.value = false;
  }
}
function back() {
  if (route.query.history) {
    const path = '/report/excel/history/' + route.params.id;
    const query = { title: excelTitles(meta.name).history, path };
    if (route.query.from) query.from = route.query.from;
    router.push({ path, query });
    return;
  }
  backToExcelList(router);
}
async function download() {
  try {
    if (route.query.history) await excelReportApi.exportHistory(route.params.id, route.query.history);
    else await excelReportApi.exportReport(route.params.id);
  } catch (error) {
    ElMessage.error(error.message || '导出失败');
  }
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.excel-bar { flex: none; }
.excel-sheet-page { display: flex; flex-direction: column; overflow: hidden; box-sizing: border-box; height: calc(100vh - 140px); min-height: 0 !important; }
.excel-sheet-page :deep(.workbench) { flex: 1; height: auto !important; min-height: 0; }
.popup-view { margin: 0; padding: 8px; height: 100vh; min-height: 100vh !important; box-sizing: border-box; display: flex; flex-direction: column; overflow: hidden; border-radius: 0; box-shadow: none; }
.popup-view :deep(.workbench) { flex: 1; height: auto !important; min-height: 0; }
</style>
