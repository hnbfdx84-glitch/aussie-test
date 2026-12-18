<template>
  <div class="main-sty excel-page">
    <div class="excel-toolbar">
      <el-button v-if="canUpload" type="primary" @click="openUpload">上传模板</el-button>
      <el-button @click="back">返回</el-button>
    </div>
    <el-table :data="rows" border empty-text="还没有标记为模板的报表。上传时打开“作为模板”后会出现在这里。">
      <el-table-column prop="name" label="模板名称" min-width="160" />
      <el-table-column prop="code" label="编码" width="160" />
      <el-table-column prop="status" label="状态" width="90" align="center">
        <template #default="scope">
          <el-tag :type="statusTag(scope.row.status)" size="small">{{ statusText(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="sourceName" label="来源" min-width="160" show-overflow-tooltip />
      <el-table-column prop="updatedAt" label="更新时间" width="180">
        <template #default="scope">{{ formatUpdatedAt(scope.row.updatedAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" :width="opWidth" class-name="excel-op-col">
        <template #default="scope">
          <el-button v-if="canOn(scope.row, 'report:excel:design')" link type="primary" @click="openDesign(scope.row)">在线编辑</el-button>
          <el-button v-if="canOn(scope.row, 'report:excel:update')" link type="primary" @click="openEdit(scope.row)">编辑</el-button>
          <el-button v-if="canOn(scope.row, 'report:excel:add')" link type="primary" @click="createFrom(scope.row)">生成报表</el-button>
          <el-button v-if="canOn(scope.row, 'report:excel:query')" link type="primary" @click="openView(scope.row)">查看</el-button>
          <el-dropdown v-if="moreItems(scope.row).length" trigger="click" @command="(cmd) => runMore(scope.row, cmd)">
            <el-button link type="primary">更多</el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item v-for="item in moreItems(scope.row)" :key="item.cmd" :command="item.cmd">{{ item.label }}</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
export default { name: 'ReportExcelTemplate' };
</script>
<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi, formatUpdatedAt } from '@/api/report/excelApi.js';
import { backToExcelList, excelTitles, openExcel, openReportSheet } from '@/views/report/excel/lib/nav.js';

const router = useRouter();
const rows = ref([]);
const canUpload = ref(false);
function canOn(row, code) {
  return excelReportApi.canOn(row && row.permissions, code);
}
function statusText(status) {
  if (status === 'published') return '已发布';
  if (status === 'disabled') return '已停用';
  return '草稿';
}
function statusTag(status) {
  if (status === 'published') return 'success';
  if (status === 'disabled') return 'info';
  return 'warning';
}
function moreItems(row) {
  const items = [];
  if (row && row.status !== 'disabled' && canOn(row, 'report:excel:import')) items.push({ cmd: 'import', label: '导入' });
  if (canOn(row, 'report:excel:publish') && row.status !== 'published' && row.status !== 'disabled') items.push({ cmd: 'publish', label: '发布' });
  if (canOn(row, 'report:excel:history') || canOn(row, 'report:excel:rollback')) items.push({ cmd: 'history', label: '历史' });
  if (canOn(row, 'report:excel:config')) items.push({ cmd: 'config', label: '报表配置' });
  if (canOn(row, 'report:excel:permission')) items.push({ cmd: 'permission', label: '权限' });
  if (canOn(row, 'report:excel:delete')) items.push({ cmd: 'remove', label: '删除' });
  return items;
}
function rowOpWidth(row) {
  let width = 24;
  if (canOn(row, 'report:excel:design')) width += 76;
  if (canOn(row, 'report:excel:update')) width += 48;
  if (canOn(row, 'report:excel:add')) width += 76;
  if (canOn(row, 'report:excel:query')) width += 48;
  if (moreItems(row).length) width += 64;
  return Math.max(width, 72);
}
const opWidth = computed(() => rows.value.reduce((max, row) => Math.max(max, rowOpWidth(row)), 72));

onMounted(load);
async function load() {
  try {
    canUpload.value = await excelReportApi.may('report:excel:upload');
    const res = await excelReportApi.page({ template: true, page: 1, limit: 5000 });
    rows.value = res.records || [];
  } catch (error) {
    ElMessage.error(error.message || '模板加载失败');
  }
}
function openUpload() {
  router.push({
    path: '/report/excel/upload',
    query: { title: '上传模板', path: '/report/excel/upload', template: '1' },
  });
}
function back() {
  backToExcelList(router);
}
function openView(row) {
  openExcel(router, '/report/excel/view/' + row.id, excelTitles(row.name).view);
}
function openDesign(row) {
  openExcel(router, '/report/excel/design/' + row.id, excelTitles(row.name).design);
}
function openEdit(row) {
  openExcel(router, '/report/excel/edit/' + row.id, (row.name || '报表') + ' 资料');
}
function runMore(row, cmd) {
  if (cmd === 'import') openImport(row);
  else if (cmd === 'publish') publish(row);
  else if (cmd === 'history') openExcel(router, '/report/excel/history/' + row.id, excelTitles(row.name).history);
  else if (cmd === 'config') openExcel(router, '/report/excel/config/' + row.id, excelTitles(row.name).config);
  else if (cmd === 'permission') openExcel(router, '/report/excel/permission/' + row.id, excelTitles(row.name).permission);
  else if (cmd === 'remove') remove(row);
}
function openImport(row) {
  const path = '/report/excel/upload';
  router.push({
    path,
    query: { title: (row.name || '模板') + ' 导入', path, id: row.id },
  });
}
async function createFrom(row) {
  if (!canOn(row, 'report:excel:add')) {
    ElMessage.warning('当前角色不能按这个模板生成报表');
    return;
  }
  try {
    const created = await excelReportApi.copy(row.id, { name: row.name + ' 实例' });
    ElMessage.success('已按模板生成报表');
    if (!openReportSheet(router, created)) backToExcelList(router);
  } catch (error) {
    ElMessage.error(error.message || '生成报表失败');
  }
}
async function publish(row) {
  try {
    await ElMessageBox.confirm('确认发布“' + (row.name || '模板') + '”？发布后仍只出现在报表模板。', '发布');
  } catch {
    return;
  }
  const mask = ElLoading.service({ text: '正在发布…' });
  try {
    await excelReportApi.saveInfo({ id: row.id, status: 'published' }, ['status']);
    ElMessage.success('已发布');
    await load();
  } catch (error) {
    ElMessage.error(error.message || '发布失败');
  } finally {
    mask.close();
  }
}
async function remove(row) {
  try {
    await ElMessageBox.confirm('确认删除模板“' + (row.name || '') + '”？', '删除');
  } catch {
    return;
  }
  try {
    await excelReportApi.remove(row.id);
    ElMessage.success('已删除');
    await load();
  } catch (error) {
    ElMessage.error(error.message || '删除失败');
  }
}
</script>

<style src="../excel-ui.css"></style>
