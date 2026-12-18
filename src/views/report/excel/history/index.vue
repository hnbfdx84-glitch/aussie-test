<template>
  <div class="main-sty excel-page">
    <el-alert
      title="有“历史”权限可以查看最近 8 次保存，有“回滚”权限可以恢复。恢复前会先保留当前内容，恢复后报表变为草稿。已停用的报表不能恢复。"
      type="info"
      :closable="false"
      show-icon
    />
    <el-table :data="rows" border empty-text="还没有可恢复的历史版本。保存草稿或发布后会记在这里。">
      <el-table-column prop="version" label="版本" align="center" width="120" />
      <el-table-column prop="remark" label="说明" min-width="160" />
      <el-table-column prop="user" label="编辑人" align="center" width="160" />
      <el-table-column label="部门" align="center" width="200">
        <template #default="scope">{{ scope.row.dept || '—' }}</template>
      </el-table-column>
      <el-table-column label="时间" align="center" width="220">
        <template #default="scope">{{ formatUpdatedAt(scope.row.createdAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" :width="canRestore ? 140 : 80" class-name="excel-op-col">
        <template #default="scope">
          <el-button link type="primary" @click="preview(scope.row)">查看</el-button>
          <el-button v-if="canRestore" link type="primary" :loading="restoring" @click="rollback(scope.row)">恢复</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="excel-toolbar">
      <el-button @click="back">返回</el-button>
    </div>
  </div>
</template>

<script>
export default { name: 'ReportExcelHistory' };
</script>
<script setup>
import { computed, inject, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi, formatUpdatedAt } from '@/api/report/excelApi.js';
import { backToExcelList, excelTitles, guardReport, openReportSheet } from '@/views/report/excel/lib/nav.js';

const route = useRoute();
const router = useRouter();
const emitter = inject('emitter', null);
const rows = ref([]);
const meta = ref(null);
const restoring = ref(false);
const canRestore = computed(() => {
  const permissions = meta.value && meta.value.permissions;
  if (meta.value && meta.value.status === 'disabled') return false;
  return excelReportApi.canOn(permissions, 'report:excel:rollback');
});

onMounted(load);
watch(() => route.params.id, (id, prev) => {
  if (prev && id && id !== prev) load();
});
async function load() {
  try {
    const info = await excelReportApi.getMeta(route.params.id);
    if (!guardReport(router, info, (row) => {
      const permissions = row.permissions;
      return excelReportApi.canOn(permissions, 'report:excel:history')
        || excelReportApi.canOn(permissions, 'report:excel:rollback');
    }, '当前角色不能查看历史版本')) return;
    meta.value = info;
    rows.value = await excelReportApi.history(route.params.id);
  } catch (error) {
    ElMessage.error(error.message || '历史版本打开失败');
    backToExcelList(router);
  }
}
function back() {
  if (route.query.from === 'design') {
    const name = (meta.value && meta.value.name) || '报表';
    const path = '/report/excel/design/' + route.params.id;
    router.push({ path, query: { title: excelTitles(name).design, path } });
    return;
  }
  backToExcelList(router);
}
function preview(row) {
  const name = (meta.value && meta.value.name) || '报表';
  const path = '/report/excel/view/' + route.params.id;
  const query = {
    title: excelTitles(name).view,
    path,
    history: row.id,
  };
  if (route.query.from) query.from = route.query.from;
  router.push({ path, query });
}
async function rollback(row) {
  if (restoring.value) return;
  const who = [row.user, row.dept].filter(Boolean).join(' / ');
  try {
    await ElMessageBox.confirm(
      '恢复到 v' + row.version + (who ? '（' + who + '）' : '') + '。当前内容会先保留一份，报表变为草稿。',
      '恢复历史版本',
    );
  } catch {
    return;
  }
  restoring.value = true;
  try {
    const saved = await excelReportApi.rollback(route.params.id, row.id);
    ElMessage.success('已恢复到 v' + row.version);
    const name = (saved && saved.name) || (meta.value && meta.value.name) || '报表';
    const title = excelTitles(name).design;
    if (emitter) emitter.emit('removeCache', title);
    if (!openReportSheet(router, saved)) {
      restoring.value = false;
      meta.value = saved;
      rows.value = await excelReportApi.history(route.params.id);
    }
  } catch (error) {
    restoring.value = false;
    ElMessage.error(error.message || '恢复失败');
  }
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.excel-page > .el-table { margin: 4px 0 12px; }
</style>
