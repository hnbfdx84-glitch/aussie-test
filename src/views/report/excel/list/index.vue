<template>
  <div class="main-sty excel-page">
    <div class="excel-toolbar excel-list-bar">
      <el-button v-if="!permsFromBackend && grantAdd" type="primary" native-type="button" @click="goEdit()">新增</el-button>
      <el-button v-else-if="permsFromBackend && grantAdd" type="primary" native-type="button" v-hasPerm="menuPerm('report:excel:add')" @click="goEdit()">新增</el-button>
      <el-button v-if="!permsFromBackend && grantUpload" native-type="button" @click="openUpload">上传 Excel</el-button>
      <el-button v-else-if="permsFromBackend && grantUpload" native-type="button" v-hasPerm="menuPerm('report:excel:upload')" @click="openUpload">上传 Excel</el-button>
      <el-button v-if="grantTemplate" native-type="button" @click="openTemplates">报表模板</el-button>
      <el-button v-if="!permsFromBackend && canBatchDelete" native-type="button" :disabled="!selection.length" @click="removeBatch">删除</el-button>
      <el-button v-else-if="permsFromBackend && canBatchDelete" native-type="button" :disabled="!selection.length" v-hasPerm="menuPerm('report:excel:delete')" @click="removeBatch">删除</el-button>
      <el-button native-type="button" @click="compatVisible = true">兼容性清单</el-button>
      <el-button native-type="button" @click="openLogs">编辑日志</el-button>
      <el-form class="excel-query" :inline="true" :model="query" @submit.prevent="search">
        <el-form-item>
          <el-input v-model="query.name" clearable placeholder="报表名称" style="width: 180px" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.code" clearable placeholder="编码" style="width: 140px" />
        </el-form-item>
        <el-form-item>
          <el-select v-model="query.status" clearable placeholder="状态" style="width: 120px" @change="search">
            <el-option label="全部" value="all" />
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已停用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-date-picker v-model="query.dates" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" native-type="submit">查询</el-button>
          <el-button native-type="button" @click="reset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>
    <el-table ref="tableRef" :data="rows" row-key="id" border height="calc(100vh - 236px)" @selection-change="selection = $event" @sort-change="sortChange">
      <el-table-column type="selection" width="46" />
      <el-table-column prop="name" label="报表名称" min-width="180" sortable="custom" />
      <el-table-column prop="code" label="编码" align="center" width="200" sortable="custom" />
      <el-table-column prop="sourceName" label="模板来源" min-width="200" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" align="center" width="90">
        <template #default="scope">
          <el-tag :type="statusTag(scope.row.status)" size="small">{{ statusText(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="version" label="版本" width="100" align="center" sortable="custom" />
      <el-table-column prop="creator" label="创建人" align="center" width="160" />
      <el-table-column prop="updatedAt" label="更新时间" width="180" align="center" sortable="custom">
        <template #default="scope">{{ formatUpdatedAt(scope.row.updatedAt) }}</template>
      </el-table-column>
      <el-table-column label="操作" :width="opWidth" fixed="right" class-name="excel-op-col">
        <template #default="scope">
          <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:update')" link type="primary" @click.stop="goEdit(scope.row)">编辑</el-button>
          <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:update')" v-hasPerm="menuPerm('report:excel:update')" link type="primary" @click.stop="goEdit(scope.row)">编辑</el-button>
          <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:query')" link type="primary" @click.stop="openView(scope.row)">预览</el-button>
          <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:query')" v-hasPerm="menuPerm('report:excel:query')" link type="primary" @click.stop="openView(scope.row)">预览</el-button>
          <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:design')" link type="primary" @click.stop="openDesign(scope.row)">在线编辑</el-button>
          <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:design')" v-hasPerm="menuPerm('report:excel:design')" link type="primary" @click.stop="openDesign(scope.row)">在线编辑</el-button>
          <el-button v-if="!permsFromBackend && canImport(scope.row)" link type="primary" @click.stop="openImport(scope.row)">导入</el-button>
          <el-button v-else-if="permsFromBackend && canImport(scope.row)" v-hasPerm="menuPerm('report:excel:import')" link type="primary" @click.stop="openImport(scope.row)">导入</el-button>
          <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:export')" link type="primary" @click.stop="download(scope.row)">导出</el-button>
          <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:export')" v-hasPerm="menuPerm('report:excel:export')" link type="primary" @click.stop="download(scope.row)">导出</el-button>
          <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:download')" link type="primary" @click.stop="download(scope.row)">下载</el-button>
          <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:download')" v-hasPerm="menuPerm('report:excel:download')" link type="primary" @click.stop="download(scope.row)">下载</el-button>
          <el-popover
            v-if="moreItems(scope.row).length"
            :ref="(el) => bindMore(scope.row.id, el)"
            trigger="click"
            placement="bottom"
            :width="132"
            popper-class="excel-more-pop"
          >
            <template #reference>
              <el-button link type="primary" @click.stop>更多</el-button>
            </template>
            <div class="excel-more-menu" @click.stop>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:add')" link @click="hideMore(scope.row, copy)">复制</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:add')" v-hasPerm="menuPerm('report:excel:add')" link @click="hideMore(scope.row, copy)">复制</el-button>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:history')" link @click="hideMore(scope.row, openHistory)">历史</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:history')" v-hasPerm="menuPerm('report:excel:history')" link @click="hideMore(scope.row, openHistory)">历史</el-button>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:rollback')" link @click="hideMore(scope.row, openHistory)">回滚</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:rollback')" v-hasPerm="menuPerm('report:excel:rollback')" link @click="hideMore(scope.row, openHistory)">回滚</el-button>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:config')" link @click="hideMore(scope.row, openConfig)">报表配置</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:config')" v-hasPerm="menuPerm('report:excel:config')" link @click="hideMore(scope.row, openConfig)">报表配置</el-button>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:permission')" link @click="hideMore(scope.row, openPermission)">权限</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:permission')" v-hasPerm="menuPerm('report:excel:permission')" link @click="hideMore(scope.row, openPermission)">权限</el-button>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:publish') && canPublish(scope.row)" link @click="hideMore(scope.row, publishOne)">发布</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:publish') && canPublish(scope.row)" v-hasPerm="menuPerm('report:excel:publish')" link @click="hideMore(scope.row, publishOne)">发布</el-button>
              <el-button v-if="!permsFromBackend && canRow(scope.row, 'report:excel:delete')" link type="danger" @click="hideMore(scope.row, removeOne)">删除</el-button>
              <el-button v-else-if="permsFromBackend && canRow(scope.row, 'report:excel:delete')" v-hasPerm="menuPerm('report:excel:delete')" link type="danger" @click="hideMore(scope.row, removeOne)">删除</el-button>
            </div>
          </el-popover>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination layout="total, prev, pager, next" :total="total" :page-size="query.limit" :current-page="query.page" @current-change="changePage" />
    </div>
    <el-dialog v-model="compatVisible" title="Excel 兼容性清单" width="720px">
      <el-table :data="compatRows" border>
        <el-table-column prop="item" label="能力" width="180" />
        <el-table-column prop="result" label="本期" width="120" />
        <el-table-column prop="note" label="说明" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
export default { name: 'ReportExcelList' };
</script>
<script setup>
import { computed, onActivated, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi, formatUpdatedAt } from '@/api/report/excelApi.js';
import { hasMenuCode, menuPerm } from '@/views/report/excel/lib/access.js';
import { excelTitles, openExcel, openReportSheet } from '@/views/report/excel/lib/nav.js';

const router = useRouter();
const permsFromBackend = computed(() => excelReportApi.permsFromBackend());
const tableRef = ref();
const query = reactive({ name: '', code: '', status: '', dates: [], page: 1, limit: 20 });
const sortState = reactive({ prop: '', order: '' });
const rows = ref([]);
const total = ref(0);
const grantAdd = ref(false);
const grantUpload = ref(false);
const grantTemplate = computed(() => grantAdd.value || grantUpload.value || hasMenuCode('erp:report:excel:ReportTemplate'));
const selection = ref([]);
const compatVisible = ref(false);
const compatRows = [
  { item: '工作表', result: '全部工作表', note: '按 Sheet1、Sheet2 等原顺序解析，底部可切换' },
  { item: '单元格值', result: '支持', note: '品类、SKU、入库/出库/库存' },
  { item: '样式', result: '支持', note: '字体、颜色、填充、边框、对齐' },
  { item: '合并单元格', result: '支持', note: '按样本合并区域显示' },
  { item: '行高列宽', result: '支持', note: '按样本还原' },
  { item: '冻结', result: '支持', note: '冻结所选单元格左上方的行和列' },
  { item: '批注悬浮', result: '支持', note: '鼠标悬停显示批注' },
  { item: '自动筛选', result: '支持', note: '表头筛选按钮，可按列勾选' },
  { item: '条件格式', result: '支持', note: '样本中的“大于 0”规则' },
  { item: '公式', result: '可编辑', note: '按 Excel 计算，支持求和、判断、查找、日期、文本等函数' },
  { item: '导出', result: '支持', note: '导出已解析的全部工作表' },
  { item: 'VBA / 图表 / 透视表', result: '不包含', note: 'Sheet1 中没有这些对象' },
];

const skipActivate = ref(true);
onMounted(load);
onActivated(() => {
  if (skipActivate.value) {
    skipActivate.value = false;
    return;
  }
  load();
});
const stopRoute = router.afterEach((to) => {
  if (to.path !== '/report/excel/list') return;
  load();
});
onBeforeUnmount(() => stopRoute());

function canRow(row, code) {
  return excelReportApi.canOn(row && row.permissions, code);
}
function canPublish(row) {
  return row && row.status !== 'published' && row.status !== 'disabled';
}
function canImport(row) {
  return !!(row && row.status !== 'disabled' && canRow(row, 'report:excel:import'));
}
const moreRefs = new Map();
function bindMore(id, el) {
  if (el) moreRefs.set(id, el);
  else moreRefs.delete(id);
}
function hideMore(row, action) {
  const pop = moreRefs.get(row && row.id);
  if (pop && pop.hide) pop.hide();
  if (action) action(row);
}
const canBatchDelete = computed(() => rows.value.some((row) => canRow(row, 'report:excel:delete')));
function rowOpWidth(row) {
  let width = 24;
  if (canRow(row, 'report:excel:update')) width += 48;
  if (canRow(row, 'report:excel:query')) width += 48;
  if (canRow(row, 'report:excel:design')) width += 76;
  if (canImport(row)) width += 48;
  if (canRow(row, 'report:excel:export')) width += 48;
  if (canRow(row, 'report:excel:download')) width += 48;
  if (moreItems(row).length) width += 52;
  return width;
}
const opWidth = computed(() => {
  if (!rows.value.length) return 120;
  return rows.value.reduce((max, row) => Math.max(max, rowOpWidth(row)), 96);
});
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
  if (canRow(row, 'report:excel:add')) items.push({ cmd: 'copy', label: '复制' });
  if (canRow(row, 'report:excel:history')) items.push({ cmd: 'history', label: '历史' });
  if (canRow(row, 'report:excel:rollback')) items.push({ cmd: 'rollback', label: '回滚' });
  if (canRow(row, 'report:excel:config')) items.push({ cmd: 'config', label: '报表配置' });
  if (canRow(row, 'report:excel:permission')) items.push({ cmd: 'permission', label: '权限' });
  if (canRow(row, 'report:excel:publish') && canPublish(row)) {
    items.push({ cmd: 'publish', label: '发布' });
  }
  if (canRow(row, 'report:excel:delete')) items.push({ cmd: 'remove', label: '删除', danger: true });
  return items;
}
async function load() {
  try {
    const res = await excelReportApi.page({
      ...query,
      begin: query.dates && query.dates[0],
      end: query.dates && query.dates[1],
      sortProp: sortState.prop,
      sortOrder: sortState.order,
    });
    rows.value = res.records || [];
    total.value = res.total || 0;
    grantAdd.value = await excelReportApi.may('report:excel:add');
    grantUpload.value = await excelReportApi.may('report:excel:upload');
  } catch (error) {
    ElMessage.error(error.message || '查询失败');
  }
}
function clearPick() {
  selection.value = [];
  if (tableRef.value) tableRef.value.clearSelection();
}
function search() {
  query.page = 1;
  clearPick();
  return load();
}
function reset() {
  query.name = '';
  query.code = '';
  query.status = '';
  query.dates = [];
  query.page = 1;
  sortState.prop = '';
  sortState.order = '';
  clearPick();
  if (tableRef.value) tableRef.value.clearSort();
  load();
}
function changePage(page) {
  query.page = page;
  clearPick();
  load();
}
function sortChange({ prop, order }) {
  sortState.prop = order ? prop : '';
  sortState.order = order || '';
  clearPick();
  load();
}
function openUpload() {
  openExcel(router, '/report/excel/upload', '上传 Excel');
}
function openImport(row) {
  const path = '/report/excel/upload';
  router.push({
    path,
    query: { title: (row.name || '报表') + ' 导入', path, id: row.id },
  });
}
function openTemplates() {
  openExcel(router, '/report/excel/template', '报表模板');
}
function openView(row) {
  openExcel(router, '/report/excel/view/' + row.id, excelTitles(row.name).view);
}
function openDesign(row) {
  openExcel(router, '/report/excel/design/' + row.id, excelTitles(row.name).design);
}
function openConfig(row) {
  openExcel(router, '/report/excel/config/' + row.id, excelTitles(row.name).config);
}
function openHistory(row) {
  openExcel(router, '/report/excel/history/' + row.id, excelTitles(row.name).history);
}
function openPermission(row) {
  openExcel(router, '/report/excel/permission/' + row.id, excelTitles(row.name).permission);
}
function goEdit(row) {
  const id = row && row.id;
  const title = id ? ((row.name || '报表') + ' 资料') : '新增报表';
  openExcel(router, id ? '/report/excel/edit/' + id : '/report/excel/edit', title);
}
async function download(row) {
  try {
    await excelReportApi.exportReport(row.id);
  } catch (error) {
    ElMessage.error(error.message || '导出失败');
  }
}
async function copy(row) {
  try {
    const created = await excelReportApi.copy(row.id);
    if (openReportSheet(router, created)) {
      ElMessage.success('已复制');
      return;
    }
    ElMessage.success('已复制，可在列表中查看');
    await load();
  } catch (error) {
    ElMessage.error(error.message || '复制失败');
  }
}
async function afterRemove() {
  selection.value = [];
  if (tableRef.value) tableRef.value.clearSelection();
  await load();
  if (!rows.value.length && query.page > 1) {
    query.page -= 1;
    await load();
  }
}
async function removeOne(row) {
  try {
    await ElMessageBox.confirm('确认删除“' + row.name + '”？', '删除');
  } catch {
    return;
  }
  try {
    await excelReportApi.remove(row.id);
    await afterRemove();
  } catch (error) {
    ElMessage.error(error.message || '删除失败');
    await load();
  }
}
async function removeBatch() {
  const allowed = selection.value.filter((row) => canRow(row, 'report:excel:delete'));
  if (!allowed.length) {
    ElMessage.warning('选中的报表在当前角色下不能删除');
    return;
  }
  const skipped = selection.value.length - allowed.length;
  const text = skipped
    ? '选中的 ' + selection.value.length + ' 条里，有 ' + skipped + ' 条当前角色不能删除。只删除其余 ' + allowed.length + ' 条？'
    : '确认删除选中的 ' + allowed.length + ' 条报表？';
  try {
    await ElMessageBox.confirm(text, '删除');
  } catch {
    return;
  }
  try {
    for (const row of allowed) await excelReportApi.remove(row.id);
    await afterRemove();
  } catch (error) {
    ElMessage.error(error.message || '删除失败');
    await afterRemove();
  }
}
async function publishOne(row) {
  if (!row || row.status === 'disabled') {
    ElMessage.warning('报表已停用，不能发布。请先在“编辑”里把状态改回草稿');
    return;
  }
  if (row.status === 'published') {
    ElMessage.info('这张报表已经是发布状态');
    return;
  }
  try {
    await ElMessageBox.confirm('确认发布“' + (row.name || '报表') + '”？发布后列表状态变为已发布。', '发布');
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
function openLogs() {
  openExcel(router, '/report/excel/journal', '编辑日志');
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.pager { display: flex; justify-content: flex-end; margin-top: 12px; }
</style>
