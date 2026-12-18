<template>
  <div ref="root" class="workbench" :class="{ popup }" @cut.prevent @keydown.capture="onWorkbenchKey">
    <div class="toolbar">
      <slot name="extra"></slot>
      <div class="search-box">
        <el-input v-model="keywordInput" clearable placeholder="搜索品类 / SKU / 单元格" style="width:240px" @clear="keyword = ''" @keydown="onSearchKey" />
        <template v-if="findCount">
          <span class="find-count">{{ findCount }}</span>
          <button type="button" class="find-step" title="上一个" :disabled="!canFindPrev" @mousedown.prevent @click="moveFind(-1)">&lt;</button>
          <button type="button" class="find-step" title="下一个" :disabled="!canFindNext" @mousedown.prevent @click="moveFind(1)">&gt;</button>
        </template>
      </div>
      <div v-if="!readonly" class="tool-group">
        <el-button @click="grid && grid.undo()">撤销</el-button>
        <el-button @click="grid && grid.redo()">重做</el-button>
      </div>
      <div v-if="!readonly && allowStyle" class="tool-group">
        <el-button @click="grid && grid.toggleBold()">加粗</el-button>
        <el-color-picker v-model="fontColor" @change="paintFont" />
        <el-color-picker v-model="fillColor" @change="paintFill" />
        <el-button @click="grid && grid.applyStyle({ align: { h: 'center', v: 'middle' } })">居中</el-button>
        <el-button @click="grid && grid.applyStyle({ border: { l: 'thin', r: 'thin', t: 'thin', b: 'thin', lc: 'FF7F7F7F', rc: 'FF7F7F7F', tc: 'FF7F7F7F', bc: 'FF7F7F7F' } })">边框</el-button>
        <el-button @click="grid && grid.merge()">合并</el-button>
        <el-button @click="grid && grid.unmerge()">取消合并</el-button>
      </div>
      <div v-if="!readonly" class="tool-group">
        <el-button @click="grid && grid.insertRow()">插入行</el-button>
        <el-button @click="grid && grid.removeRow()">删除行</el-button>
        <el-button @click="grid && grid.insertCol()">插入列</el-button>
        <el-button @click="grid && grid.removeCol()">删除列</el-button>
        <el-button @click="grid && grid.freezeAt()">冻结至此</el-button>
        <el-button @click="grid && grid.clearFreeze()">取消冻结</el-button>
        <el-button @click="commentVisible = true">批注</el-button>
      </div>
      <div class="tool-group">
        <!-- <el-button @click="findVisible = true">查找</el-button> -->
        <el-button type="primary" plain @click="toggleFullscreen">{{ popup ? '关闭窗口' : '全屏查看' }}</el-button>
      </div>
    </div>
    <div class="formula">
      <span class="addr">{{ current.address || 'A1' }}</span>
      <span v-if="current.hidden" class="hidden-tag" title="当前单元格在隐藏列中">隐藏列</span>
      <el-input v-model="formulaText" :readonly="readonly" placeholder="值或公式，例如 =求和(A1:A10)、=IF(A1>0,A1,0)" @keydown="onFormulaKey" @keyup.enter="applyFormula" />
    </div>
    <div class="stage">
      <ExcelGrid
        v-if="sheet"
        ref="grid"
        :sheet="sheet"
        :readonly="readonly"
        :allow-formula="allowFormula"
        :allow-style="allowStyle"
        :regions="regions"
        :keyword="keyword"
        :find-scope="findBar ? findScope : ''"
        :find-range="findBar && findScope === 'range' ? findRange : null"
        :fullscreen="popup"
        @select="onSelect"
        @find-range="onFindRange"
        @change="$emit('change')"
        @regions="$emit('regions', $event)"
      />
    </div>
    <div v-if="findBar" class="findbar" @mousedown.stop @keydown.stop>
      <div class="findbar-head">
        <span>查找</span>
        <button type="button" class="findbar-close" title="关闭" @click="closeFind">×</button>
      </div>
      <div class="findbar-row">
        <el-input ref="findInput" v-model="keywordInput" clearable placeholder="查找" @keydown="onFindInput" />
        <span v-if="findCount" class="find-count">{{ findCount }}</span>
        <button type="button" class="find-step" title="上一个" :disabled="!canFindPrev" @mousedown.prevent @click="moveFind(-1)">&lt;</button>
        <button type="button" class="find-step" title="下一个" :disabled="!canFindNext" @mousedown.prevent @click="moveFind(1)">&gt;</button>
      </div>
      <el-select v-model="findScope" style="width:100%" @change="onFindScope">
        <el-option label="此工作表" value="sheet" />
        <el-option label="特定范围" value="range" />
      </el-select>
    </div>
    <div class="status">
      <div class="sheet-tabs">
        <button v-for="item in sheetList" :key="item.name" type="button" class="tab" :class="{ on: sheet && item.name === sheet.name }" @click="pickSheet(item.name)">{{ item.name }}</button>
      </div>
      <span v-if="current.comment">批注：{{ current.comment }}</span>
      <span v-if="current.sum" class="sheet-sum">总和: {{ current.sum }}</span>
    </div>
    <!--
    <el-dialog v-model="findVisible" title="查找" width="520px" append-to-body :z-index="4000" @open="runFind">
      <div class="locked-copy" @copy.prevent @cut.prevent>
      <el-input v-model="findText" placeholder="模糊查找单元格值或公式" @keyup.enter="runFind" />
      <div class="hits">
        <div v-if="findState === 'loading'" class="empty">正在查找…</div>
        <div v-for="hit in hits" :key="hit.address" class="hit" @click="jump(hit)">{{ hit.address }} {{ hit.text }}</div>
        <div v-if="findState === 'done' && findText.trim() && !hits.length" class="empty">没有匹配内容</div>
        <div v-if="findState === 'done' && hitNote" class="empty">{{ hitNote }}</div>
      </div>
      </div>
    </el-dialog>
    -->
    <el-dialog v-model="commentVisible" title="批注 / 悬浮提示" width="420px" append-to-body :z-index="4000">
      <div class="locked-copy" @copy.prevent @cut.prevent>
      <el-input v-model="commentText" type="textarea" :rows="4" placeholder="鼠标悬停时显示" />
      </div>
      <template #footer>
        <el-button @click="commentVisible = false">取消</el-button>
        <el-button type="primary" @click="saveComment">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import ExcelGrid from './ExcelGrid.vue';
import { findCells } from '../lib/sheetModel.js';
import { indexToCol } from '../lib/formula.js';
import { closeExcelPopup } from '../lib/nav.js';

const props = defineProps({
  workbook: { type: Object, required: true },
  readonly: { type: Boolean, default: false },
  allowFormula: { type: Boolean, default: true },
  allowStyle: { type: Boolean, default: true },
  regions: { type: Array, default: () => [] },
  unsaved: { type: Boolean, default: false },
});
const emit = defineEmits(['change', 'regions', 'save']);

const route = useRoute();
const popup = computed(() => route.query.popup === '1');

const grid = ref();
const root = ref();
const keywordInput = ref('');
const keyword = ref('');
let keywordTimer = 0;
const findBar = ref(false);
const findScope = ref('sheet');
const findRange = ref(null);
const findPos = ref({ total: 0, index: -1 });
const findInput = ref();
const current = ref({});
const formulaText = ref('');
const fontColor = ref('#303133');
const fillColor = ref('#ffffff');
const findVisible = ref(false);
const findText = ref('');
const hits = ref([]);
const findState = ref('idle');
const hitNote = ref('');
const commentVisible = ref(false);
const commentText = ref('');
const activeSheet = ref('');
const sheetList = computed(() => props.workbook.sheets || []);
const sheet = computed(() => sheetList.value.find((item) => item.name === activeSheet.value) || sheetList.value[0] || null);
const searchBySheet = new WeakMap();
function resetSearch() {
  clearTimeout(keywordTimer);
  keywordInput.value = '';
  keyword.value = '';
  findBar.value = false;
  findScope.value = 'sheet';
  findRange.value = null;
}
function saveSearch(target) {
  if (!target) return;
  clearTimeout(keywordTimer);
  const text = keywordInput.value;
  searchBySheet.set(target, {
    input: text,
    keyword: text,
    findBar: findBar.value,
    findScope: findScope.value,
    findRange: findRange.value ? { ...findRange.value } : null,
  });
}
function restoreSearch(target) {
  const saved = target && searchBySheet.get(target);
  clearTimeout(keywordTimer);
  if (!saved) {
    keywordInput.value = '';
    keyword.value = '';
    findBar.value = false;
    findScope.value = 'sheet';
    findRange.value = null;
    return;
  }
  keywordInput.value = saved.input || '';
  keyword.value = saved.keyword || '';
  findBar.value = !!saved.findBar;
  findScope.value = saved.findScope || 'sheet';
  findRange.value = saved.findRange ? { ...saved.findRange } : null;
}
watch(() => props.workbook, (book, prev) => {
  if (!prev || book === prev) return;
  commentVisible.value = false;
  resetSearch();
});
watch(sheetList, (list) => {
  if (list.some((item) => item.name === activeSheet.value)) return;
  resetSearch();
  const preferred = list.find((item) => String(item.name || '').toLowerCase() === 'sheet1') || list[0];
  activeSheet.value = preferred ? preferred.name : '';
}, { immediate: true });
function pickSheet(name) {
  if (!name || name === activeSheet.value) return;
  if (grid.value && grid.value.commitEdit) grid.value.commitEdit();
  commentVisible.value = false;
  const leaving = sheet.value;
  saveSearch(leaving);
  activeSheet.value = name;
  restoreSearch(sheet.value);
}

watch(current, (val) => {
  formulaText.value = val.formula || '';
  commentText.value = val.comment || '';
});
function onSelect(payload) {
  current.value = payload;
  refreshHits();
}

watch(keyword, () => {
  refreshHits();
});
function refreshHits() {
  nextTick(() => {
    findPos.value = grid.value && grid.value.hitPlace ? grid.value.hitPlace() : { total: 0, index: -1 };
  });
}
const findCount = computed(() => {
  const word = String(keyword.value || '').trim();
  if (!word) return '';
  const total = findPos.value.total || 0;
  if (findPos.value.index >= 0) return (findPos.value.index + 1) + ' 个，共 ' + total + ' 个';
  return '共 ' + total + ' 个';
});
const canFindPrev = computed(() => findPos.value.index > 0);
const canFindNext = computed(() => {
  const total = findPos.value.total || 0;
  if (!total) return false;
  return findPos.value.index < 0 || findPos.value.index < total - 1;
});
function openFind() {
  const picked = grid.value && grid.value.headerPick ? grid.value.headerPick() : null;
  if (picked && grid.value.searchRange) {
    findScope.value = 'range';
    findRange.value = grid.value.searchRange();
  } else {
    findScope.value = 'sheet';
    findRange.value = null;
  }
  findBar.value = true;
  nextTick(() => {
    const box = findInput.value;
    if (!box) return;
    if (box.focus) box.focus();
    const el = box.input || box.ref || (box.$el && box.$el.querySelector && box.$el.querySelector('input'));
    if (el && el.select) el.select();
    refreshHits();
  });
}
function closeFind() {
  findBar.value = false;
  findScope.value = 'sheet';
  findRange.value = null;
}
function onFindScope(value) {
  if (value === 'range' && grid.value && grid.value.searchRange) findRange.value = grid.value.searchRange();
  else findRange.value = null;
  refreshHits();
}
function onFindRange(box) {
  findRange.value = box;
  refreshHits();
}
function moveFind(step) {
  if (!grid.value || !grid.value.stepFind) return;
  clearTimeout(keywordTimer);
  if (keyword.value !== keywordInput.value) {
    keyword.value = keywordInput.value;
    return;
  }
  grid.value.stepFind(step);
  refreshHits();
}
function onFindInput(e) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeFind();
    return;
  }
  if (e.key === 'Enter') {
    e.preventDefault();
    clearTimeout(keywordTimer);
    const changed = keyword.value !== keywordInput.value;
    keyword.value = keywordInput.value;
    if (!changed) moveFind(e.shiftKey ? -1 : 1);
  }
}
function onWorkbenchKey(e) {
  if (e.isComposing || e.keyCode === 229) return;
  const ctrl = e.ctrlKey || e.metaKey;
  const key = String(e.key || '').toLowerCase();
  if (!ctrl || e.altKey) return;
  if (key === 's') {
    e.preventDefault();
    e.stopPropagation();
    if (!props.readonly) emit('save');
    return;
  }
  if (key !== 'f') return;
  e.preventDefault();
  e.stopPropagation();
  openFind();
}
function applyFormula() {
  if (!grid.value || props.readonly) return;
  grid.value.commitAddressText(formulaText.value);
}
function paintFont(color) {
  if (!color || !grid.value) return;
  grid.value.applyStyle({ font: { color: color.replace('#', 'FF') } });
}
function paintFill(color) {
  if (!color || !grid.value) return;
  grid.value.applyStyle({ fill: color.replace('#', 'FF') });
}
function runFind() {
  if (!sheet.value) return;
  const keyword = String(findText.value || '').trim();
  if (!keyword) {
    hits.value = [];
    hitNote.value = '';
    findState.value = 'idle';
    return;
  }
  findState.value = 'loading';
  const found = findCells(sheet.value, keyword, 100);
  if (String(findText.value || '').trim() !== keyword) return;
  hits.value = found.list.map((hit) => ({
    ...hit,
    address: indexToCol(hit.c) + hit.r,
  }));
  findState.value = 'done';
  if (!hits.value.length) hitNote.value = '';
  else if (found.overflow) hitNote.value = '已显示前 ' + hits.value.length + ' 条，后面还有更多，请把关键字写得更具体';
  else if (found.matched > hits.value.length) hitNote.value = '共 ' + found.matched + ' 条，已显示前 ' + hits.value.length + ' 条';
  else hitNote.value = '';
}
watch(keywordInput, (value) => {
  clearTimeout(keywordTimer);
  if (!value) {
    keyword.value = '';
    return;
  }
  keywordTimer = setTimeout(() => { keyword.value = value; }, 80);
});
function onFormulaKey(e) {
  if (!((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'c') || e.altKey) return;
  const el = e.target;
  if (el && el.selectionStart != null && el.selectionStart !== el.selectionEnd) return;
  e.preventDefault();
  if (grid.value && grid.value.copySelection) grid.value.copySelection();
}
function onSearchKey(e) {
  if (e.isComposing || e.keyCode === 229) return;
  if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'c' && !e.altKey) {
    const el = e.target;
    if (el && el.selectionStart != null && el.selectionStart !== el.selectionEnd) return;
    e.preventDefault();
    if (grid.value && grid.value.copySelection) grid.value.copySelection();
    return;
  }
  const dir = e.key === 'ArrowUp' ? 'up' : e.key === 'ArrowLeft' ? 'left' : e.key === 'ArrowRight' ? 'right' : (e.key === 'ArrowDown' || e.key === 'Enter' ? 'down' : '');
  if (!dir) return;
  const pending = String(keywordInput.value || '').trim();
  const applied = String(keyword.value || '').trim();
  if (!pending && !applied) return;
  e.preventDefault();
  clearTimeout(keywordTimer);
  const changed = keyword.value !== keywordInput.value;
  if (changed) {
    if (grid.value && grid.value.prepareSeek) grid.value.prepareSeek(dir);
    keyword.value = keywordInput.value;
    return;
  }
  if (grid.value && grid.value.seekKeyword) grid.value.seekKeyword(dir);
}
let findTimer = 0;
watch(findText, () => {
  if (!findVisible.value) return;
  clearTimeout(findTimer);
  if (!String(findText.value || '').trim()) {
    hits.value = [];
    hitNote.value = '';
    findState.value = 'idle';
    return;
  }
  findState.value = 'loading';
  findTimer = setTimeout(runFind, 200);
});
async function toggleFullscreen() {
  if (popup.value) {
    closeExcelPopup();
    return;
  }
  const id = route.params.id;
  if (!id) {
    ElMessage.warning('当前页面不能单独打开');
    return;
  }
  if (props.unsaved) {
    try {
      await ElMessageBox.confirm('还有未保存的修改，新窗口显示的是最近一次保存的内容。', '全屏查看', {
        confirmButtonText: '仍然打开',
        cancelButtonText: '取消',
      });
    } catch {
      return;
    }
  }
  const viewPath = String(route.path).replace('/design/', '/view/');
  const query = new URLSearchParams();
  query.set('popup', '1');
  query.set('title', '全屏查看');
  query.set('path', viewPath);
  if (route.query.history) query.set('history', String(route.query.history));
  if (route.query.from) query.set('from', String(route.query.from));
  const features = 'popup=yes,width=' + window.screen.availWidth + ',height=' + window.screen.availHeight + ',left=0,top=0,resizable=yes,scrollbars=yes';
  const win = window.open(viewPath + '?' + query.toString(), 'excel_fs_' + id, features);
  if (!win) {
    ElMessage.warning('浏览器拦截了新窗口，请允许弹出窗口后再试');
    return;
  }
  win.focus();
}
onBeforeUnmount(() => {
  clearTimeout(keywordTimer);
  clearTimeout(findTimer);
});
function jump(hit) {
  const moved = grid.value && grid.value.focusCell && grid.value.focusCell(hit.r, hit.c);
  if (moved === false) {
    ElMessage.warning(hit.address + ' 当前被筛选隐藏，取消筛选后才能定位');
    return;
  }
  findVisible.value = false;
}
function saveComment() {
  if (!grid.value) return;
  if (grid.value.setComment(commentText.value.trim()) === false) return;
  commentVisible.value = false;
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.workbench { height: calc(100vh - 150px); width: 100%; min-width: 0; display: flex; flex-direction: column; gap: 8px; overflow: hidden; background: #fff; user-select: none; position: relative; }
.findbar { position: absolute; top: 8px; right: 12px; z-index: 30; width: 360px; padding: 10px 12px 12px; background: #fff; border: 1px solid #e4e7ed; border-radius: 4px; box-shadow: 0 6px 16px rgba(0,0,0,.12); display: flex; flex-direction: column; gap: 8px; }
.findbar-head { display: flex; align-items: center; justify-content: space-between; padding-bottom: 8px; border-bottom: 2px solid #21a366; font-size: 14px; font-weight: 600; color: #303133; }
.findbar-close { border: none; background: transparent; color: #909399; font-size: 18px; line-height: 1; cursor: pointer; padding: 0 2px; }
.findbar-close:hover { color: #303133; }
.findbar-row { display: flex; align-items: center; gap: 6px; }
.findbar-row :deep(.el-input) { flex: 1; min-width: 0; }
.findbar :deep(input) { user-select: text; cursor: text; }
.find-count { flex: none; color: #606266; font-size: 13px; white-space: nowrap; }
.find-step { flex: none; width: 28px; height: 28px; border: 1px solid #dcdfe6; border-radius: 4px; background: #fff; color: #606266; cursor: pointer; }
.find-step:hover:not(:disabled) { color: #409eff; border-color: #409eff; }
.find-step:disabled { color: #c0c4cc; cursor: not-allowed; }
.workbench.popup { flex: 1; height: auto; min-height: 0; }
.locked-copy { user-select: none; }
.toolbar { flex: none; }
.search-box { display: flex; align-items: center; gap: 6px; }
.search-box :deep(input) { user-select: text; cursor: text; }
.formula { display: flex; gap: 8px; align-items: center; flex: none; }
.formula :deep(input) { user-select: text; cursor: text; }
.addr { min-width: 64px; font-weight: 600; }
.hidden-tag { flex: none; height: 22px; padding: 0 6px; border-radius: 2px; background: #fde2e2; color: #c45656; font-size: 12px; line-height: 22px; }
.stage { flex: 1; min-height: 0; min-width: 0; overflow: hidden; }
.status { display: flex; gap: 16px; align-items: center; font-size: 12px; color: #606266; }
.sheet-tabs { display: flex; gap: 4px; min-width: 0; overflow: auto; }
.sheet-sum { margin-left: auto; padding: 1px 8px; border: 1px solid #dcdfe6; border-radius: 2px; color: #303133; background: #fff; }
.tab { flex: none; border: 0; padding: 2px 10px; background: #f4f4f5; color: #606266; border-radius: 2px 2px 0 0; cursor: pointer; }
.tab.on { background: #ecf5ff; color: #409eff; }
.hits { max-height: calc(100vh - 220px); overflow: auto; margin-top: 8px; }
.hit { padding: 6px 4px; cursor: pointer; border-bottom: 1px solid #f0f0f0; }
.hit:hover { background: #f5f7fa; }
.empty { color: #909399; padding: 8px 0; }
</style>
