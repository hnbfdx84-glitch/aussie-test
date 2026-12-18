<template>
  <div class="main-sty excel-page">
    <el-alert
      :title="sheetHint"
      type="info"
      :closable="false"
      show-icon
    />
    <div class="excel-bar">
      <el-button v-if="canConfig" type="primary" @click="add">添加区域</el-button>
      <span v-else class="excel-note">当前角色只能查看区域，不能修改。</span>
    </div>
    <el-table :data="regions" border class="region-table" empty-text="还没有区域。添加后，可编辑区域以外的单元格不能修改。">
      <el-table-column label="范围" min-width="140">
        <template #default="scope">{{ areaText(scope.row) }}</template>
      </el-table-column>
      <el-table-column label="起始行" width="150">
        <template #default="scope">
          <el-input-number v-model="scope.row.r1" :min="1" :max="rowMax" :precision="0" :disabled="!canConfig" controls-position="right" @change="markDirty" />
        </template>
      </el-table-column>
      <el-table-column label="结束行" width="150">
        <template #default="scope">
          <el-input-number v-model="scope.row.r2" :min="1" :max="rowMax" :precision="0" :disabled="!canConfig" controls-position="right" @change="markDirty" />
        </template>
      </el-table-column>
      <el-table-column label="起始列" width="130">
        <template #default="scope">
          <el-input :key="'c1-' + scope.$index + '-' + colStamp" :model-value="colText(scope.row.c1)" :disabled="!canConfig" placeholder="如 D" @change="(value) => setCol(scope.row, 'c1', value)" />
        </template>
      </el-table-column>
      <el-table-column label="结束列" width="130">
        <template #default="scope">
          <el-input :key="'c2-' + scope.$index + '-' + colStamp" :model-value="colText(scope.row.c2)" :disabled="!canConfig" placeholder="如 T" @change="(value) => setCol(scope.row, 'c2', value)" />
        </template>
      </el-table-column>
      <el-table-column label="权限" width="140">
        <template #default="scope">
          <el-select v-model="scope.row.access" :disabled="!canConfig" @change="markDirty">
            <el-option label="可编辑" value="edit" />
            <el-option label="只读" value="readonly" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="72" class-name="excel-op-col">
        <template #default="scope">
          <el-button v-if="canConfig" link type="danger" @click="remove(scope.$index)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="excel-toolbar">
      <el-button v-if="canConfig" type="primary" :loading="saving" @click="save">保存</el-button>
      <el-button @click="backToDesign">{{ canDesign ? '返回编辑' : '返回列表' }}</el-button>
    </div>
  </div>
</template>

<script>
export default { name: 'ReportExcelConfig' };
</script>
<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi } from '@/api/report/excelApi.js';
import { colToIndex, indexToCol } from '@/views/report/excel/lib/formula.js';
import { backToExcelList, excelTitles, guardReport, openExcel } from '@/views/report/excel/lib/nav.js';

const route = useRoute();
const router = useRouter();
const meta = ref(null);
const regions = ref([]);
const dirty = ref(false);
const ready = ref(false);
const saving = ref(false);
const colStamp = ref(0);
const canConfig = computed(() => excelReportApi.canOn(meta.value && meta.value.permissions, 'report:excel:config'));
const canDesign = computed(() => excelReportApi.canOn(meta.value && meta.value.permissions, 'report:excel:design'));
const sheetRows = ref(Number(route.query.rows) || 0);
const sheetCols = ref(Number(route.query.cols) || 0);
const maxRow = computed(() => sheetRows.value || 0);
const maxCol = computed(() => sheetCols.value || 0);
const rowMax = computed(() => maxRow.value || undefined);
const sheetHint = computed(() => {
  const size = maxRow.value && maxCol.value
    ? `各工作表里，最大为 ${maxRow.value} 行、${maxCol.value} 列（${indexToCol(maxCol.value)}）。`
    : '按 Sheet1 的行列设置。列可以填字母，例如 D、AA，也可以填列号。';
  return size + '只读区域内不能修改。只要有可编辑区域，区域外的单元格也不能修改。同一格同时落在只读和可编辑区域时，按只读处理。';
});

onMounted(load);
watch(() => route.params.id, (id, prev) => {
  if (prev && id && id !== prev) {
    ready.value = false;
    dirty.value = false;
    load();
  }
});

watch(regions, () => {
  if (ready.value) dirty.value = true;
}, { deep: true });

async function load() {
  ready.value = false;
  let info = null;
  try {
    info = await excelReportApi.getMeta(route.params.id);
  } catch (error) {
    ElMessage.error(error.message || '区域配置打开失败');
    backToExcelList(router);
    return;
  }
  if (!guardReport(router, info, (row) => {
    const permissions = row.permissions;
    return excelReportApi.canOn(permissions, 'report:excel:config')
      || excelReportApi.canOn(permissions, 'report:excel:design');
  }, '当前角色不能查看区域配置')) return;
  meta.value = info;
  try {
    const book = await excelReportApi.getBook(route.params.id);
    const sheets = book && book.sheets || [];
    let rows = 0;
    let cols = 0;
    sheets.forEach((item) => {
      rows = Math.max(rows, Number(item.rowCount) || 0);
      cols = Math.max(cols, Number(item.colCount) || 0);
    });
    if (rows) sheetRows.value = rows;
    if (cols) sheetCols.value = cols;
  } catch (error) {
    /* 读不到表格时，沿用打开页面时带上的行列 */
  }
  regions.value = (info.regions || []).map((item) => ({
    sheet: item.sheet || 'Sheet1',
    r1: Number(item.r1) || 1,
    c1: Number(item.c1) || 1,
    r2: Number(item.r2) || 1,
    c2: Number(item.c2) || 1,
    access: item.access === 'readonly' ? 'readonly' : 'edit',
  }));
  dirty.value = false;
  await nextTick();
  ready.value = true;
}
function markDirty() {
  if (ready.value) dirty.value = true;
}
function add() {
  regions.value.push({
    sheet: 'Sheet1',
    r1: 1,
    c1: 1,
    r2: maxRow.value || 20,
    c2: maxCol.value || 8,
    access: 'edit',
  });
  markDirty();
}
function remove(index) {
  regions.value.splice(index, 1);
  markDirty();
}
function colText(n) {
  const value = Number(n);
  return value >= 1 ? indexToCol(value) : '';
}
function parseCol(text) {
  const raw = String(text || '').trim();
  if (/^\d+$/.test(raw)) return Number(raw);
  if (/^[A-Za-z]{1,3}$/.test(raw)) return colToIndex(raw);
  return 0;
}
function setCol(row, key, text) {
  const n = parseCol(text);
  colStamp.value += 1;
  if (!n || n < 1 || n > 16384) {
    ElMessage.warning('列请填写字母或列号，例如 D 或 4');
    return;
  }
  if (maxCol.value && n > maxCol.value) {
    ElMessage.warning('列超过当前表格的 ' + indexToCol(maxCol.value) + ' 列');
    return;
  }
  row[key] = n;
  markDirty();
}
function areaText(row) {
  const r1 = Number(row.r1) || 0;
  const r2 = Number(row.r2) || 0;
  const c1 = Number(row.c1) || 0;
  const c2 = Number(row.c2) || 0;
  if (!r1 || !r2 || !c1 || !c2) return '未完成';
  const top = Math.min(r1, r2);
  const bottom = Math.max(r1, r2);
  const left = Math.min(c1, c2);
  const right = Math.max(c1, c2);
  const access = row.access === 'readonly' ? '只读' : '可编辑';
  return indexToCol(left) + top + ':' + indexToCol(right) + bottom + ' ' + access;
}
function checkedRegions() {
  const out = [];
  for (let i = 0; i < regions.value.length; i++) {
    const item = regions.value[i];
    let r1 = Math.floor(Number(item.r1));
    let r2 = Math.floor(Number(item.r2));
    let c1 = Math.floor(Number(item.c1));
    let c2 = Math.floor(Number(item.c2));
    if (![r1, r2, c1, c2].every((n) => Number.isFinite(n) && n >= 1)) {
      return { error: '第 ' + (i + 1) + ' 条区域的行和列都要大于 0' };
    }
    if (r1 > r2) {
      const t = r1;
      r1 = r2;
      r2 = t;
    }
    if (c1 > c2) {
      const t = c1;
      c1 = c2;
      c2 = t;
    }
    if (maxRow.value && r2 > maxRow.value) {
      return { error: '第 ' + (i + 1) + ' 条区域的结束行超过表格的 ' + maxRow.value + ' 行' };
    }
    if (maxCol.value && c2 > maxCol.value) {
      return { error: '第 ' + (i + 1) + ' 条区域的结束列超过表格的 ' + indexToCol(maxCol.value) + ' 列' };
    }
    out.push({
      sheet: item.sheet || 'Sheet1',
      r1,
      c1,
      r2,
      c2,
      access: item.access === 'readonly' ? 'readonly' : 'edit',
    });
  }
  return { regions: out };
}
async function save() {
  if (!meta.value || saving.value || !canConfig.value) return;
  const checked = checkedRegions();
  if (checked.error) {
    ElMessage.error(checked.error);
    return;
  }
  saving.value = true;
  try {
    const saved = await excelReportApi.saveInfo({
      id: route.params.id,
      regions: checked.regions,
    }, ['regions']);
    meta.value = saved;
    ready.value = false;
    regions.value = checked.regions.map((item) => ({ ...item }));
    dirty.value = false;
    await nextTick();
    ready.value = true;
    ElMessage.success(checked.regions.length ? '区域已保存，返回编辑后生效' : '已清除区域限制，返回编辑后整表可改');
  } catch (error) {
    ElMessage.error(error.message || '保存失败');
  } finally {
    saving.value = false;
  }
}
onBeforeRouteLeave(async () => {
  if (!dirty.value) return true;
  try {
    await ElMessageBox.confirm('区域还没保存，离开后这次修改会丢掉。', '离开页面');
    return true;
  } catch {
    return false;
  }
});
function backToDesign() {
  const name = meta.value && meta.value.name;
  if (!canDesign.value) {
    backToExcelList(router);
    return;
  }
  openExcel(router, '/report/excel/design/' + route.params.id, excelTitles(name).design);
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.region-table { width: 100%; }
.region-table :deep(.el-input-number) { width: 124px; }
.region-table :deep(.el-select) { width: 112px; }
</style>
