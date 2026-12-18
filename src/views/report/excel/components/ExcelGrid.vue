<template>
  <div ref="rootRef" class="excel-grid" tabindex="0" @keydown="onKey" @copy="onCopy" @cut="blockCopy" @paste="onPaste" @contextmenu="onContextMenu">
    <div class="grid" :style="gridStyle">
      <div class="corner"></div>
      <div class="colhead" :style="{ width: freezeW + 'px' }" @wheel.prevent="onFrozenWheel">
        <div v-for="col in frame.colFrozen" :key="col.key" class="hcell col" :class="[{ on: colInSel(col.c) }, colScoped(col.c) ? scopeMark : '']" :style="{ left: col.left + 'px', width: col.width + 'px' }" title="按住向左或向右拖动，选中这些列后可隐藏" @mousedown.stop="onColDown(col, $event)" @contextmenu.stop.prevent="onColMenu(col, $event)">
          <button v-if="col.hideBefore" type="button" class="col-unhide before" :class="{ hit: col.hintBefore, current: col.currentBefore }" :title="col.titleBefore || '取消隐藏列'" @mousedown.stop @click.stop="unhideSide(col.c, -1)"><span v-if="col.hintBefore">{{ col.hintBefore }}</span></button>
          {{ col.text }}
          <button v-if="col.hideAfter" type="button" class="col-unhide after" :class="{ hit: col.hintAfter, current: col.currentAfter }" :title="col.titleAfter || '取消隐藏列'" @mousedown.stop @click.stop="unhideSide(col.c, 1)"><span v-if="col.hintAfter">{{ col.hintAfter }}</span></button>
          <i class="col-resizer" title="拖动调整列宽" @mousedown.stop.prevent="onColResizeDown(col, $event)"></i>
        </div>
      </div>
      <div class="colhead scroll" :style="{ paddingRight: sbw + 'px' }">
        <div class="shift" :style="{ width: bodyW + 'px', transform: 'translateX(' + (-scroll.left) + 'px)' }">
          <div v-for="col in frame.colScroll" :key="col.key" class="hcell col" :class="[{ on: colInSel(col.c) }, colScoped(col.c) ? scopeMark : '']" :style="{ left: (col.left - freezeW) + 'px', width: col.width + 'px' }" title="按住向左或向右拖动，选中这些列后可隐藏" @mousedown.stop="onColDown(col, $event)" @contextmenu.stop.prevent="onColMenu(col, $event)">
            <button v-if="col.hideBefore" type="button" class="col-unhide before" :class="{ hit: col.hintBefore, current: col.currentBefore }" :title="col.titleBefore || '取消隐藏列'" @mousedown.stop @click.stop="unhideSide(col.c, -1)"><span v-if="col.hintBefore">{{ col.hintBefore }}</span></button>
            {{ col.text }}
            <button v-if="col.hideAfter" type="button" class="col-unhide after" :class="{ hit: col.hintAfter, current: col.currentAfter }" :title="col.titleAfter || '取消隐藏列'" @mousedown.stop @click.stop="unhideSide(col.c, 1)"><span v-if="col.hintAfter">{{ col.hintAfter }}</span></button>
            <i class="col-resizer" title="拖动调整列宽" @mousedown.stop.prevent="onColResizeDown(col, $event)"></i>
          </div>
        </div>
      </div>
      <div class="rowhead" :style="{ height: freezeH + 'px' }">
        <div v-for="row in frame.rowFrozen" :key="row.r" class="hcell row" :class="[{ on: rowInSel(row.r), mark: rowMarked(row.r) }, rowScoped(row.r) ? scopeMark : '']" :style="{ top: row.y + 'px', height: row.h + 'px' }" title="点击选中整行，向上或向下拖动选中多行" @mousedown.stop="onRowDown(row, $event)">{{ rowLabel(row.r) }}</div>
      </div>
      <div class="pane" :style="{ width: freezeW + 'px', height: freezeH + 'px' }" @wheel.prevent="onFrozenWheel">
        <cell-view :items="frame.corner" :active="active" :filters="filters" @down="onCellDown" @dbl="startEdit" @hover="onHover" @leave="onLeave" @filter="openFilter" />
        <div v-if="sel.corner" class="sel" :class="{ rowband: fullRowSel }" :style="boxStyle(sel.corner)"></div>
        <div v-for="line in scopeLines.corner" :key="line.key" class="scope-edge" :class="[findScope, { v: line.vertical }]" :style="edgeStyle(line)"></div>
      </div>
      <div class="pane" :style="{ height: freezeH + 'px', paddingRight: sbw + 'px' }">
        <div class="shift" :style="{ width: bodyW + 'px', height: '100%', transform: 'translateX(' + (-scroll.left) + 'px)' }">
          <cell-view :items="frame.top" :active="active" :filters="filters" @down="onCellDown" @dbl="startEdit" @hover="onHover" @leave="onLeave" @filter="openFilter" />
          <div v-if="sel.top" class="sel" :class="{ rowband: fullRowSel }" :style="boxStyle(sel.top)"></div>
          <div v-for="line in scopeLines.top" :key="line.key" class="scope-edge" :class="[findScope, { v: line.vertical }]" :style="edgeStyle(line)"></div>
        </div>
      </div>
      <div class="rowhead scroll" :style="{ paddingBottom: sbh + 'px' }">
        <div class="shift" :style="{ height: bodyH + 'px', transform: 'translateY(' + (-scroll.top) + 'px)' }">
          <div v-for="row in frame.rowScroll" :key="row.r" class="hcell row" :class="[{ on: rowInSel(row.r), mark: rowMarked(row.r) }, rowScoped(row.r) ? scopeMark : '']" :style="{ top: (row.y - freezeH) + 'px', height: row.h + 'px' }" title="点击选中整行，向上或向下拖动选中多行" @mousedown.stop="onRowDown(row, $event)">{{ rowLabel(row.r) }}</div>
        </div>
      </div>
      <div class="pane" :style="{ width: freezeW + 'px', paddingBottom: sbh + 'px' }" @wheel.prevent="onFrozenWheel">
        <div class="shift" :style="{ height: bodyH + 'px', transform: 'translateY(' + (-scroll.top) + 'px)' }">
          <cell-view :items="frame.left" :active="active" :filters="filters" @down="onCellDown" @dbl="startEdit" @hover="onHover" @leave="onLeave" @filter="openFilter" />
          <div v-if="sel.left" class="sel" :class="{ rowband: fullRowSel }" :style="boxStyle(sel.left)"></div>
          <div v-for="line in scopeLines.left" :key="line.key" class="scope-edge" :class="[findScope, { v: line.vertical }]" :style="edgeStyle(line)"></div>
        </div>
      </div>
      <div ref="mainRef" class="pane main" @scroll="onScroll">
        <div class="spacer" :style="{ width: bodyW + 'px', height: bodyH + 'px' }">
          <cell-view :items="frame.main" :active="active" :filters="filters" @down="onCellDown" @dbl="startEdit" @hover="onHover" @leave="onLeave" @filter="openFilter" />
          <div v-if="sel.main" class="sel" :class="{ rowband: fullRowSel }" :style="boxStyle(sel.main)"></div>
          <div v-for="line in scopeLines.main" :key="line.key" class="scope-edge" :class="[findScope, { v: line.vertical }]" :style="edgeStyle(line)"></div>
        </div>
      </div>
    </div>
    <input v-if="editing" ref="editorRef" v-model="editText" class="editor" :style="editorStyle" @keydown.stop="onEditorKey" @beforeinput="onEditorBeforeInput" @input="emitSelect" @blur="commitEdit" />
    <div v-if="tip.show" ref="noteRef" class="note" :style="{ left: tip.x + 'px', top: tip.y + 'px' }" @mousedown.stop @mouseenter="holdTip" @mouseleave="scheduleTipHide">
      <div class="note-body">
        <template v-for="(part, index) in tipParts" :key="index">
          <span v-if="part.kind === 'copy'" class="note-value">{{ part.text }}</span><copy v-if="part.kind === 'copy'" class="note-copy" title="复制" theme="outline" size="14" fill="#409EFF" :strokeWidth="3" @mousedown.stop @click.stop="copyComment(part.text)" />
          <span v-else>{{ part.text }}</span>
        </template>
      </div>
    </div>
    <div v-if="scopeTitle" class="scope-tag" :class="findScope">{{ scopeTitle }}</div>
    <div v-if="hiddenMark && hiddenMarkStyle" class="hidden-hit" :class="hiddenMark.side" :style="hiddenMarkStyle">隐藏列 {{ hiddenMark.text }}</div>
    <div v-if="colMenu.show" class="col-menu" :style="{ left: colMenu.x + 'px', top: colMenu.y + 'px' }" @mousedown.stop @contextmenu.prevent>
      <button type="button" @click="hidePicked">隐藏列</button>
      <button type="button" :disabled="!colMenu.canUnhide" @click="unhidePicked">取消隐藏列</button>
    </div>
    <div v-if="filterPop.show" class="filter-pop" :style="{ left: filterPop.x + 'px', top: filterPop.y + 'px' }" @mousedown.stop @keydown.stop="onFilterKey">
      <div class="filter-title">{{ filterPop.title }}</div>
      <el-input ref="filterInput" v-model="filterPop.query" clearable size="small" placeholder="输入搜索，回车确定" />
      <el-checkbox v-model="filterPop.all" @change="toggleAll">全选</el-checkbox>
      <div class="filter-list" :style="{ maxHeight: filterPop.listMax + 'px' }">
        <el-checkbox v-for="item in visibleFilterValues" :key="item.text" v-model="item.checked" @change="syncFilterAll">{{ item.text || '(空白)' }}</el-checkbox>
        <div v-if="!visibleFilterValues.length" class="filter-empty">无匹配项</div>
      </div>
      <div class="filter-actions">
        <el-button size="small" native-type="button" @click="filterPop.show = false">取消</el-button>
        <el-button size="small" type="primary" native-type="button" @click.stop="applyFilter">确定</el-button>
      </div>
    </div>
  </div>
</template>

<script>
import { defineComponent, h } from 'vue';

const CellView = defineComponent({
  name: 'ExcelCellView',
  props: { items: Array, active: Object, filters: Object },
  emits: ['down', 'dbl', 'hover', 'leave', 'filter'],
  setup(props, { emit }) {
    return () => h('div', { class: 'cell-layer' }, (props.items || []).map((item) => h('div', {
      key: item.key,
      class: ['cell', props.active && props.active.r === item.r && props.active.c === item.c ? 'active' : '', item.hit ? 'hit' : ''],
      style: {
        left: item.left + 'px',
        top: item.top + 'px',
        width: item.width + 'px',
        height: item.height + 'px',
        ...item.css,
      },
      onMousedown: (e) => emit('down', item, e),
      onDblclick: (e) => emit('dbl', item, e),
      onMouseenter: (e) => emit('hover', item, e),
      onMouseleave: (e) => emit('leave', e),
    }, [
      h('span', { class: 'txt' }, item.text),
      item.comment ? h('i', { class: 'cmt' }) : null,
      item.filter ? h('button', {
        class: ['flt', props.filters && props.filters[item.c] ? 'on' : ''],
        type: 'button',
        onMousedown: (e) => e.stopPropagation(),
        onClick: (e) => emit('filter', item, e),
      }, '▾') : null,
    ])));
  },
});

export default { components: { CellView } };
</script>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Copy } from '@icon-park/vue-next';
import { canEditCell, lineHasLockedCell, shiftRegions } from '../lib/access.js';
import { cellKey, colToIndex, formatCellValue, indexToCol, recalcSheet } from '../lib/formula.js';
import {
  applyStylePatch, cloneCell, deleteCols, deleteRows, fuzzyMatch, insertCols, insertRows,
  markSheetEdit, mergeSelection, setCellText, styleOf, unmergeSelection,
} from '../lib/sheetModel.js';
import { SHEET_SCALE, buildLayout, collectPane, colAt, headerLabels, rowAt, selectionRect } from '../lib/sheetView.js';
import { collectSheetHits, matchCell, warmIdentity } from '../lib/cellSearch.js';

const ROW_GUTTER = 52;
const COL_HEAD = 24;

const props = defineProps({
  sheet: { type: Object, required: true },
  readonly: { type: Boolean, default: false },
  allowFormula: { type: Boolean, default: true },
  allowStyle: { type: Boolean, default: true },
  regions: { type: Array, default: () => [] },
  keyword: { type: String, default: '' },
  findScope: { type: String, default: 'sheet' },
  findRange: { type: Object, default: null },
  fullscreen: { type: Boolean, default: false },
});
const emit = defineEmits(['change', 'select', 'regions', 'find-range']);

const rootRef = ref();
const filterInput = ref();
const noteRef = ref();
const mainRef = ref();
const editorRef = ref();
const tick = ref(0);
const widthRev = ref(0);
const scroll = reactive({ left: 0, top: 0 });
const viewSize = reactive({ w: 800, h: 480 });
const sbw = ref(0);
const sbh = ref(0);
const active = reactive({ r: 1, c: 1 });
const anchor = reactive({ r: 1, c: 1 });
const selection = reactive({ r1: 1, c1: 1, r2: 1, c2: 1 });
const editing = ref(false);
const editText = ref('');
let seedText = '';
const dragging = ref(false);
const filters = reactive({});
const filtersBySheet = new WeakMap();
function copyFilters(source) {
  const snap = {};
  Object.keys(source || {}).forEach((key) => {
    const list = source[key];
    snap[key] = Array.isArray(list) ? list.slice() : list;
  });
  return snap;
}
function replaceFilters(snap) {
  Object.keys(filters).forEach((key) => delete filters[key]);
  Object.keys(snap || {}).forEach((key) => {
    const list = snap[key];
    filters[key] = Array.isArray(list) ? list.slice() : list;
  });
}
const tip = reactive({ show: false, text: '', x: 0, y: 0 });
const filterPop = reactive({ show: false, x: 0, y: 0, col: 1, title: '', query: '', values: [], all: true, listMax: 480 });
const colMenu = reactive({ show: false, x: 0, y: 0, c: 1, canUnhide: false });
const visibleFilterValues = computed(() => filterPop.values.filter((item) => fuzzyMatch(item.text, filterPop.query)));
const undoStack = [];
const redoStack = [];
const historyBySheet = new WeakMap();
function stashHistory(sheet) {
  if (!sheet) return;
  historyBySheet.set(sheet, {
    undo: undoStack.splice(0, undoStack.length),
    redo: redoStack.splice(0, redoStack.length),
  });
}
function recallHistory(sheet) {
  const saved = sheet && historyBySheet.get(sheet);
  undoStack.splice(0, undoStack.length, ...((saved && saved.undo) || []));
  redoStack.splice(0, redoStack.length, ...((saved && saved.redo) || []));
}
let observer;

function filterSig() {
  const cols = Object.keys(filters);
  if (!cols.length) return '';
  return cols.map((col) => col + ':' + (filters[col] || []).join('\u0001')).join('|');
}
const sheetLayout = computed(() => {
  tick.value;
  widthRev.value;
  filterSig();
  const sheet = props.sheet;
  const header = filterHeader(sheet);
  const layout = buildLayout(sheet, {
    keepHeaderRows: header,
    pred: (r) => rowAllowed(r),
  });
  const fr = Math.min(sheet.freeze?.rows || 0, sheet.rowCount);
  const fc = Math.min(sheet.freeze?.cols || 0, sheet.colCount);
  const freezeW = fc ? layout.colX[fc + 1] : 0;
  const freezeRow = fr ? layout.rowPos[fr] : null;
  const freezeH = freezeRow ? freezeRow.y + freezeRow.h : 0;
  return {
    layout,
    header,
    fr,
    fc,
    freezeW,
    freezeH,
    bodyW: Math.max(1, layout.totalW - freezeW),
    bodyH: Math.max(1, layout.totalH - freezeH),
  };
});
const SEARCH_COL_END = colToIndex('DF');
const scopeAreaBox = computed(() => {
  const scope = props.findScope;
  if (!scope || !props.sheet) return null;
  const sheet = props.sheet;
  const rows = Math.max(1, sheet.rowCount || 1);
  const cols = Math.max(1, sheet.colCount || 1);
  if (scope === 'range') {
    const box = props.findRange;
    if (!box) return null;
    return {
      r1: Math.max(1, Math.min(box.r1, box.r2)),
      r2: Math.min(rows, Math.max(box.r1, box.r2)),
      c1: Math.max(1, Math.min(box.c1, box.c2)),
      c2: Math.min(cols, Math.max(box.c1, box.c2)),
    };
  }
  return { r1: 1, c1: 1, r2: rows, c2: Math.min(SEARCH_COL_END, cols) };
});
const scopeMark = computed(() => (props.findScope ? 'scope-' + props.findScope : ''));
const scopeTitle = computed(() => (props.findScope === 'range' ? '特定范围' : props.findScope === 'sheet' ? '此工作表' : ''));
function colScoped(c) {
  const area = scopeAreaBox.value;
  return !!(area && c >= area.c1 && c <= area.c2);
}
function rowScoped(r) {
  const area = scopeAreaBox.value;
  return !!(props.findScope === 'range' && area && r >= area.r1 && r <= area.r2);
}
function headerPick() {
  const sheet = props.sheet;
  if (!sheet) return null;
  const rows = Math.max(1, sheet.rowCount || 1);
  const cols = Math.max(1, sheet.colCount || 1);
  const box = selectionBox();
  const allRows = box.r1 === 1 && box.r2 === rows;
  const allCols = box.c1 === 1 && box.c2 === cols;
  if (allRows && !allCols) return { kind: 'col', r1: 1, r2: rows, c1: box.c1, c2: box.c2 };
  if (allCols && !allRows) return { kind: 'row', r1: box.r1, r2: box.r2, c1: 1, c2: cols };
  return null;
}
function searchRange() {
  const box = selectionBox();
  const picked = headerPick();
  if (picked && picked.kind === 'row') {
    return { r1: box.r1, r2: box.r2, c1: 1, c2: Math.min(box.c2, SEARCH_COL_END) };
  }
  return box;
}
const hitState = computed(() => {
  tick.value;
  const word = props.keyword.trim();
  if (!word) return { keys: null, list: [], mode: '' };
  const sheet = props.sheet;
  const header = filterHeader(sheet);
  const area = scopeAreaBox.value;
  const picked = props.findScope ? null : headerPick();
  let left = 1;
  let right = Math.min(SEARCH_COL_END, sheet.colCount || SEARCH_COL_END);
  let wide = false;
  let floor = header;
  if (props.findScope === 'range' && area) {
    const cols = Math.max(1, sheet.colCount || 1);
    const wholeWidth = area.c1 === 1 && area.c2 >= cols;
    left = area.c1;
    right = wholeWidth ? Math.min(SEARCH_COL_END, cols) : area.c2;
    wide = !wholeWidth && right > SEARCH_COL_END;
    floor = Math.min(header, Math.max(0, area.r1 - 1));
  } else if (picked && picked.kind === 'col') {
    left = picked.c1;
    right = picked.c2;
    wide = right > SEARCH_COL_END;
  }
  const placed = sheetLayout.value.layout.rowPos;
  const inScope = (rows) => {
    if (props.findScope === 'range' && area) {
      return rows.filter((hit) => hit.r >= area.r1 && hit.r <= area.r2 && hit.c >= area.c1 && hit.c <= area.c2);
    }
    if (picked && picked.kind === 'row') return rows.filter((hit) => hit.r >= picked.r1 && hit.r <= picked.r2);
    if (picked && picked.kind === 'col') return rows.filter((hit) => hit.c >= picked.c1 && hit.c <= picked.c2);
    return rows;
  };
  const found = collectSheetHits(sheet, word, floor, left, right, wide);
  const scoped = inScope(found.list);
  const list = scoped.filter((hit) => {
    const pos = placed[hit.r];
    return pos && pos.h > 0;
  });
  return { keys: new Set(list.map((hit) => cellKey(hit.r, hit.c))), list, mode: found.mode };
});
const frame = computed(() => {
  const box = sheetLayout.value;
  const layout = box.layout;
  const { fr, fc, freezeW, freezeH, bodyW, bodyH } = box;
  const sheet = props.sheet;
  const x1 = freezeW + scroll.left + viewSize.w;
  const y1 = freezeH + scroll.top + viewSize.h;
  const keys = hitState.value.keys;
  const tag = (items) => {
    if (!keys) return items;
    return items.map((item) => (keys.has(cellKey(item.r, item.c)) ? { ...item, hit: true } : item));
  };
  return {
    layout, fr, fc, freezeW, freezeH, bodyW, bodyH,
    corner: fr && fc ? tag(collectPane(sheet, layout, { x0: 0, y0: 0, x1: freezeW, y1: freezeH, originX: 0, originY: 0 })) : [],
    top: fr ? tag(collectPane(sheet, layout, { x0: freezeW + scroll.left, y0: 0, x1, y1: freezeH, originX: freezeW, originY: 0 })) : [],
    left: fc ? tag(collectPane(sheet, layout, { x0: 0, y0: freezeH + scroll.top, x1: freezeW, y1, originX: 0, originY: freezeH })) : [],
    main: tag(collectPane(sheet, layout, { x0: freezeW + scroll.left, y0: freezeH + scroll.top, x1, y1, originX: freezeW, originY: freezeH })),
    colFrozen: decorateCols(headerLabels(layout, 0, freezeW).filter((col) => col.c <= fc), sheet),
    colScroll: decorateCols(headerLabels(layout, freezeW + scroll.left, x1), sheet),
    rowFrozen: layout.rows.filter((row) => row.h > 0 && row.r <= fr),
    rowScroll: layout.rows.filter((row) => row.h > 0 && row.y + row.h > freezeH + scroll.top && row.y < y1 && row.r > fr),
  };
});
const hiddenHitColSet = computed(() => {
  const found = new Set();
  const hidden = props.sheet && props.sheet.hiddenCols;
  const list = hitState.value.list;
  if (!hidden || !list.length) return found;
  for (let i = 0; i < list.length; i++) {
    if (hidden[list[i].c]) found.add(list[i].c);
  }
  return found;
});
function decorateCols(cols, sheet) {
  const hidden = sheet.hiddenCols || {};
  const hitCols = hiddenHitColSet.value;
  return cols.map((col) => {
    const before = hidden[col.c - 1] ? hiddenRunHint(col.c - 1, -1, hitCols) : null;
    const after = hidden[col.c + 1] ? hiddenRunHint(col.c + 1, 1, hitCols) : null;
    return {
      ...col,
      hideBefore: !!hidden[col.c - 1],
      hideAfter: !!hidden[col.c + 1],
      hintBefore: before ? before.label : '',
      hintAfter: after ? after.label : '',
      titleBefore: before ? before.title : '',
      titleAfter: after ? after.title : '',
      currentBefore: !!(before && before.current),
      currentAfter: !!(after && after.current),
    };
  });
}
function hiddenRunHint(start, step, hitCols) {
  const max = props.sheet.colCount || 1;
  const hidden = props.sheet.hiddenCols || {};
  const hits = [];
  for (let c = start; c >= 1 && c <= max && hidden[c]; c += step) {
    if (hitCols.has(c)) hits.push(c);
  }
  if (!hits.length) return null;
  const current = colHidden(active.c) && hits.indexOf(active.c) >= 0;
  const names = hits.map((col) => indexToCol(col));
  const shown = current ? indexToCol(active.c) : names[0];
  const label = names.length === 1 ? shown : shown + '+' + (names.length - 1);
  return { label, title: '隐藏列 ' + names.join('、') + ' 有匹配，点击显示', current };
}
function facingCol(c) {
  const max = props.sheet.colCount || 1;
  let left = 0;
  let right = 0;
  for (let step = 1; step < max; step++) {
    if (!left && c - step >= 1 && !colHidden(c - step)) left = c - step;
    if (!right && c + step <= max && !colHidden(c + step)) right = c + step;
    if (left && right) break;
  }
  if (left && (!right || c - left <= right - c)) return { c: left, side: 'after' };
  if (right) return { c: right, side: 'before' };
  return null;
}
function colHidden(c) {
  return !!(props.sheet.hiddenCols && props.sheet.hiddenCols[c]);
}
const hiddenMark = computed(() => {
  if (!props.keyword.trim() || !colHidden(active.c)) return null;
  const keys = hitState.value.keys;
  if (!keys || !keys.has(cellKey(active.r, active.c))) return null;
  const place = facingCol(active.c);
  if (!place) return null;
  return { r: active.r, c: place.c, side: place.side, text: indexToCol(active.c) };
});
const hiddenMarkStyle = computed(() => {
  const mark = hiddenMark.value;
  if (!mark) return null;
  const box = cellScreen(mark.r, mark.c);
  if (!box || box.width <= 0) return null;
  const left = mark.side === 'after' ? box.left + box.width : box.left;
  return { left: left + 'px', top: box.top + 'px', height: Math.max(box.height, 18) + 'px' };
});
function rowMarked(r) {
  return !!(hiddenMark.value && hiddenMark.value.r === r);
}
const sel = computed(() => {
  const box = sheetLayout.value;
  const layout = box.layout;
  const rect = selectionRect(layout, selection.r1, selection.c1, selection.r2, selection.c2);
  return {
    corner: clipSel(rect, 0, 0, box.freezeW, box.freezeH, 0, 0),
    top: clipSel(rect, box.freezeW, 0, layout.totalW, box.freezeH, box.freezeW, 0),
    left: clipSel(rect, 0, box.freezeH, box.freezeW, layout.totalH, 0, box.freezeH),
    main: clipSel(rect, box.freezeW, box.freezeH, layout.totalW, layout.totalH, box.freezeW, box.freezeH),
  };
});
const fullRowSel = computed(() => {
  const cols = (props.sheet && props.sheet.colCount) || 1;
  return Math.min(selection.c1, selection.c2) === 1 && Math.max(selection.c1, selection.c2) === cols;
});
function scopeEdgeList(rect, ox, oy) {
  if (!rect || rect.width <= 0 || rect.height <= 0) return [];
  const left = rect.left - ox;
  const top = rect.top - oy;
  return [
    { key: 't', left, top, width: rect.width, height: 2, vertical: false },
    { key: 'b', left, top: top + Math.max(rect.height - 2, 0), width: rect.width, height: 2, vertical: false },
    { key: 'l', left, top, width: 2, height: rect.height, vertical: true },
    { key: 'r', left: left + Math.max(rect.width - 2, 0), top, width: 2, height: rect.height, vertical: true },
  ];
}
const scopeLines = computed(() => {
  const area = scopeAreaBox.value;
  const box = sheetLayout.value;
  const empty = { corner: [], top: [], left: [], main: [] };
  if (!area) return empty;
  const rect = selectionRect(box.layout, area.r1, area.c1, area.r2, area.c2);
  if (!rect) return empty;
  return {
    corner: box.fr && box.fc ? scopeEdgeList(rect, 0, 0) : [],
    top: box.fr ? scopeEdgeList(rect, box.freezeW, 0) : [],
    left: box.fc ? scopeEdgeList(rect, 0, box.freezeH) : [],
    main: scopeEdgeList(rect, box.freezeW, box.freezeH),
  };
});
function edgeStyle(line) {
  return { left: line.left + 'px', top: line.top + 'px', width: line.width + 'px', height: line.height + 'px' };
}

const freezeW = computed(() => frame.value.freezeW || 0);
const freezeH = computed(() => frame.value.freezeH || 0);
const bodyW = computed(() => frame.value.bodyW || 1);
const bodyH = computed(() => frame.value.bodyH || 1);
const gridStyle = computed(() => ({
  gridTemplateColumns: ROW_GUTTER + 'px ' + freezeW.value + 'px minmax(0,1fr)',
  gridTemplateRows: COL_HEAD + 'px ' + freezeH.value + 'px minmax(0,1fr)',
}));
const editorStyle = computed(() => {
  const box = cellScreen(active.r, active.c);
  if (!box) return { display: 'none' };
  return { left: box.left + 'px', top: box.top + 'px', width: Math.max(box.width, 80) + 'px', height: box.height + 'px' };
});

let searchAnchor = 0;
let typeOrigin = 0;
let typedWord = '';
let holdAnchor = 0;
watch(() => props.sheet, (sheet, prev) => {
  editing.value = false;
  filterPop.show = false;
  colMenu.show = false;
  if (prev) {
    filtersBySheet.set(prev, copyFilters(filters));
    stashHistory(prev);
  }
  replaceFilters(sheet && filtersBySheet.get(sheet));
  recallHistory(sheet);
  scroll.left = 0;
  scroll.top = 0;
  searchAnchor = 0;
  typeOrigin = 0;
  typedWord = '';
  setActive(1, 1, false);
  tick.value++;
  warmIdentity(sheet);
  if (String(props.keyword || '').trim()) nextTick(() => seekFromScreen());
}, { immediate: true });

onMounted(() => {
  observer = new ResizeObserver(measure);
  if (rootRef.value) observer.observe(rootRef.value);
  if (mainRef.value) observer.observe(mainRef.value);
  measure();
  emitSelect();
  window.addEventListener('mousemove', onMove);
  window.addEventListener('mouseup', onUp);
  document.addEventListener('mousedown', onDocDown);
});
onBeforeUnmount(() => {
  if (resizeFrame) cancelAnimationFrame(resizeFrame);
  document.body.classList.remove('excel-col-resize');
  clearTimeout(tipTimer);
  clearTimeout(seekTimer);
  if (scrollFrame) cancelAnimationFrame(scrollFrame);
  if (observer) observer.disconnect();
  window.removeEventListener('mousemove', onMove);
  window.removeEventListener('mouseup', onUp);
  document.removeEventListener('mousedown', onDocDown);
  stopDragScroll();
});
const colResize = { c: 0, startX: 0, x: 0, startWidth: 0 };
let resizingCol = false;
let draggingCols = false;
let draggingRows = false;
let resizeFrame = 0;
let dragScrollTimer = 0;
let lastPointer = null;
function onColResizeDown(col, e) {
  if (e.button !== 0) return;
  if (editing.value) commitEdit();
  const sheet = props.sheet;
  sheet.colWidths = sheet.colWidths || {};
  colResize.c = col.c;
  colResize.startX = e.clientX;
  colResize.x = e.clientX;
  colResize.startWidth = sheet.colWidths[col.c] || sheet.defaultColWidth;
  resizingCol = true;
  document.body.classList.add('excel-col-resize');
}
function flushColResize() {
  const next = Math.max(24, Math.min(2000, Math.round(colResize.startWidth + (colResize.x - colResize.startX) / SHEET_SCALE)));
  if (props.sheet.colWidths[colResize.c] === next) return next !== colResize.startWidth;
  props.sheet.colWidths[colResize.c] = next;
  props.sheet.layoutChanged = true;
  widthRev.value++;
  return next !== colResize.startWidth;
}
function onUp() {
  const userPick = dragging.value || draggingCols || draggingRows;
  const headerDrag = draggingCols || draggingRows;
  if (resizingCol) {
    if (resizeFrame) cancelAnimationFrame(resizeFrame);
    resizeFrame = 0;
    const changed = flushColResize();
    resizingCol = false;
    document.body.classList.remove('excel-col-resize');
    if (changed) emit('change');
  }
  dragging.value = false;
  draggingCols = false;
  draggingRows = false;
  lastPointer = null;
  stopDragScroll();
  if (userPick && props.findScope === 'range') emit('find-range', searchRange());
  if (headerDrag) {
    const text = String(props.keyword || '').trim();
    if (text && !vaguePrefix(text) && headerPick()) nextTick(() => seekFromScreen(firstVisibleRow()));
  }
}
function onDocDown(e) {
  if (colMenu.show) {
    const menu = rootRef.value && rootRef.value.querySelector('.col-menu');
    if (!menu || !menu.contains(e.target)) colMenu.show = false;
  }
  if (!filterPop.show || !rootRef.value) return;
  const pop = rootRef.value.querySelector('.filter-pop');
  if (pop && pop.contains(e.target)) return;
  filterPop.show = false;
}

function measure() {
  if (!mainRef.value) return;
  viewSize.w = mainRef.value.clientWidth || 800;
  viewSize.h = mainRef.value.clientHeight || 480;
  sbw.value = mainRef.value.offsetWidth - mainRef.value.clientWidth;
  sbh.value = mainRef.value.offsetHeight - mainRef.value.clientHeight;
}
function bump() {
  props.sheet.searchRev = (props.sheet.searchRev || 0) + 1;
  tick.value++;
  emit('change');
  emitSelect();
}
function paintAfterCalc(seeds) {
  if (!seeds || !seeds.length) return;
  recalcSheet(props.sheet, seeds).then((result) => {
    if (result && !result.aborted) bump();
  });
}
function recalcAll() {
  recalcSheet(props.sheet).then((result) => {
    if (result && !result.aborted) bump();
  });
}
function focusCell(r, c) {
  const info = frame.value;
  if (!info.layout.rowPos[r] || info.layout.rowPos[r].h <= 0) return false;
  noteSeekScroll();
  const picked = headerPick();
  if (picked && r >= picked.r1 && r <= picked.r2 && c >= picked.c1 && c <= picked.c2) {
    active.r = r;
    active.c = c;
    emitSelect();
  } else {
    setActive(r, c, false);
  }
  const shown = colHidden(c) ? (facingCol(c) || {}).c || c : c;
  reveal(r, shown);
  return true;
}
function filterHeader(sheet) {
  const matched = /^[A-Z]+(\d+)/i.exec(sheet.autoFilter || '');
  return matched ? Number(matched[1]) : (sheet.freeze?.rows || 0);
}
function rowAllowed(r) {
  const sheet = props.sheet;
  const header = filterHeader(sheet);
  if (r <= header) return true;
  const cols = Object.keys(filters);
  for (let i = 0; i < cols.length; i++) {
    const allow = filters[cols[i]];
    if (!allow) continue;
    const text = formatCellValue(sheet.cells.get(cellKey(r, Number(cols[i]))));
    if (allow.indexOf(text) < 0) return false;
  }
  return true;
}
function clipSel(sel, x0, y0, x1, y1, originX, originY) {
  if (!sel) return null;
  const left = Math.max(sel.left, x0);
  const top = Math.max(sel.top, y0);
  const right = Math.min(sel.left + sel.width, x1);
  const bottom = Math.min(sel.top + sel.height, y1);
  if (right <= left || bottom <= top) return null;
  return { left: left - originX, top: top - originY, width: right - left, height: bottom - top };
}
function boxStyle(box) {
  return { left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' };
}
function colInSel(c) {
  return c >= Math.min(selection.c1, selection.c2) && c <= Math.max(selection.c1, selection.c2);
}
function rowInSel(r) {
  return r >= Math.min(selection.r1, selection.r2) && r <= Math.max(selection.r1, selection.r2);
}
function rowLabel(r) {
  return r;
}
function cellScreen(r, c) {
  const info = frame.value;
  const pos = info.layout.rowPos[r];
  if (!pos) return null;
  const left0 = info.layout.colX[c];
  const width = info.layout.colX[c + 1] - left0;
  let x = c <= info.fc ? ROW_GUTTER + left0 : ROW_GUTTER + info.freezeW + (left0 - info.freezeW) - scroll.left;
  let y = r <= info.fr ? COL_HEAD + pos.y : COL_HEAD + info.freezeH + (pos.y - info.freezeH) - scroll.top;
  return { left: x, top: y, width, height: pos.h };
}
function emitSelect() {
  const cell = props.sheet.cells.get(cellKey(active.r, active.c));
  const draft = editing.value ? editText.value : '';
  emit('select', {
    r: active.r,
    c: active.c,
    address: indexToCol(active.c) + active.r,
    text: editing.value ? draft : formatCellValue(cell),
    formula: editing.value ? draft : (cell && cell.f ? '=' + cell.f : formatCellValue(cell)),
    comment: props.sheet.comments[active.r + ',' + active.c] || '',
    hidden: colHidden(active.c),
    sum: selectionTotal(),
  });
}
function setActive(r, c, extend) {
  const info = frame.value;
  const pos = info.layout.rowPos[r];
  if (!pos) return;
  active.r = r;
  active.c = c;
  if (!extend) {
    anchor.r = r;
    anchor.c = c;
  }
  selection.r1 = anchor.r;
  selection.c1 = anchor.c;
  selection.r2 = r;
  selection.c2 = c;
  emitSelect();
}
function canChange(r, c) {
  if (props.readonly) return false;
  return canEditCell(props.regions, props.sheet.name, r, c);
}
function onCellDown(item, e) {
  if (e.button !== 0) return;
  filterPop.show = false;
  if (editing.value) commitEdit();
  rootRef.value && rootRef.value.focus();
  dragging.value = true;
  editing.value = false;
  setActive(item.r, item.c, e.shiftKey);
}
function onMove(e) {
  if (resizingCol) {
    colResize.x = e.clientX;
    if (!resizeFrame) resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; if (resizingCol) flushColResize(); });
    return;
  }
  if (!draggingCols && !draggingRows && !dragging.value) return;
  lastPointer = e;
  if (draggingCols && rootRef.value) {
    const c = colFromEvent(e);
    if (c) selectColumns(c, true);
  } else if (draggingRows && rootRef.value) {
    const r = rowFromEvent(e);
    if (r) selectRows(r, true);
  } else if (dragging.value && rootRef.value) {
    const hit = hitTest(e);
    if (hit) setActive(hit.r, hit.c, true);
  }
  if (draggingRows ? nearVEdge(e) : nearHEdge(e)) kickDragScroll();
}
function sheetPointer(e) {
  const rect = rootRef.value.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const info = frame.value;
  const left = mainRef.value ? mainRef.value.scrollLeft : scroll.left;
  const top = mainRef.value ? mainRef.value.scrollTop : scroll.top;
  const sheetX = x < ROW_GUTTER + info.freezeW ? x - ROW_GUTTER : x - ROW_GUTTER + left;
  const sheetY = y < COL_HEAD + info.freezeH ? y - COL_HEAD : y - COL_HEAD + top;
  return { x, y, rect, info, sheetX, sheetY };
}
function hitTest(e) {
  if (!rootRef.value) return null;
  const p = sheetPointer(e);
  if (!dragging.value && (p.x < ROW_GUTTER || p.y < COL_HEAD)) return null;
  const prefer = p.sheetX < (frame.value.layout.colX[anchor.c] || 0) ? -1 : 1;
  const c = p.x < ROW_GUTTER ? edgeCol(-1) : visibleColNear(colAt(p.info.layout, p.sheetX), prefer);
  if (!c) return null;
  const r = p.y < COL_HEAD ? active.r : rowAt(p.info.layout, p.sheetY);
  return { r, c };
}
function placeEditor() {
  nextTick(() => {
    const input = editorRef.value;
    if (!input) return;
    input.focus();
    const text = editText.value;
    if (input.value !== text) input.value = text;
    const end = input.value.length;
    try { input.setSelectionRange(end, end); } catch (err) { /* 个别输入框不支持 */ }
    requestAnimationFrame(() => {
      if (!editorRef.value || editorRef.value.value === editText.value) return;
      editorRef.value.value = editText.value;
      const pos = editText.value.length;
      try { editorRef.value.setSelectionRange(pos, pos); } catch (err) { /* 个别输入框不支持 */ }
    });
  });
}
function openEditor(text) {
  seedText = text;
  editText.value = text;
  editing.value = true;
  emitSelect();
  placeEditor();
}
function onEditorBeforeInput(e) {
  if (!seedText || e.data !== seedText) return;
  e.preventDefault();
  seedText = '';
}
function onEditorKey(e) {
  if (e.isComposing || e.keyCode === 229) return;
  seedText = '';
  if (e.key === 'Enter') {
    e.preventDefault();
    commitEdit();
    move(e.shiftKey ? -1 : 1, 0);
    nextTick(() => rootRef.value && rootRef.value.focus());
  } else if (e.key === 'Tab') {
    e.preventDefault();
    commitEdit();
    move(0, e.shiftKey ? -1 : 1);
    nextTick(() => rootRef.value && rootRef.value.focus());
  } else if (e.key === 'Escape') {
    e.preventDefault();
    editing.value = false;
    emitSelect();
    nextTick(() => rootRef.value && rootRef.value.focus());
  }
}
function startEdit(item) {
  if (!canChange(item.r, item.c)) {
    ElMessage.warning('当前位置不可编辑');
    return;
  }
  setActive(item.r, item.c, false);
  const cell = props.sheet.cells.get(cellKey(item.r, item.c));
  openEditor(cell && cell.f ? '=' + cell.f : formatCellValue(cell));
}
function cellEditorText(r, c) {
  const cell = props.sheet.cells.get(cellKey(r, c));
  return cell && cell.f ? '=' + cell.f : formatCellValue(cell);
}
function commitEdit() {
  if (!editing.value) return;
  const text = editText.value;
  editing.value = false;
  if (String(text) === cellEditorText(active.r, active.c)) {
    emitSelect();
    return;
  }
  if (String(text).trim().startsWith('=') && !props.allowFormula) {
    ElMessage.warning('当前角色不能编辑公式');
    emitSelect();
    return;
  }
  const prev = setCellText(props.sheet, active.r, active.c, text);
  pushUndo([prev]);
  bump();
  paintAfterCalc([cellKey(active.r, active.c)]);
}
function pushUndo(entries) {
  undoStack.push(entries);
  if (undoStack.length > 50) undoStack.shift();
  redoStack.length = 0;
}
function restore(entries) {
  const back = [];
  entries.forEach((entry) => {
    const current = cloneCell(props.sheet.cells.get(entry.k));
    back.push({ k: entry.k, prev: current });
    if (entry.prev) props.sheet.cells.set(entry.k, cloneCell(entry.prev));
    else props.sheet.cells.delete(entry.k);
    markSheetEdit(props.sheet, entry.k);
  });
  bump();
  paintAfterCalc(entries.map((entry) => entry.k));
  return back;
}
function undo() {
  const entries = undoStack.pop();
  if (!entries) return;
  redoStack.push(restore(entries));
}
function redo() {
  const entries = redoStack.pop();
  if (!entries) return;
  undoStack.push(restore(entries));
}
function eachSelected(fn) {
  const r1 = Math.min(selection.r1, selection.r2);
  const r2 = Math.max(selection.r1, selection.r2);
  const c1 = Math.min(selection.c1, selection.c2);
  const c2 = Math.max(selection.c1, selection.c2);
  const entries = [];
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      if (!canChange(r, c)) continue;
      const entry = fn(r, c);
      if (entry) entries.push(entry);
    }
  }
  return entries;
}
function applyStyle(patch) {
  if (props.readonly || !props.allowStyle) return;
  const entries = eachSelected((r, c) => applyStylePatch(props.sheet, r, c, patch));
  if (!entries.length) {
    ElMessage.warning('选区里没有可编辑的单元格');
    return;
  }
  pushUndo(entries);
  bump();
}
function toggleBold() {
  if (!props.allowStyle) return;
  const cell = props.sheet.cells.get(cellKey(active.r, active.c));
  const style = styleOf(props.sheet, cell, { r: active.r, c: active.c });
  applyStyle({ font: { bold: !(style.font && style.font.bold) } });
}
function clearSelection() {
  let blocked = false;
  const entries = [];
  const r1 = Math.min(selection.r1, selection.r2);
  const r2 = Math.max(selection.r1, selection.r2);
  const c1 = Math.min(selection.c1, selection.c2);
  const c2 = Math.max(selection.c1, selection.c2);
  for (let r = r1; r <= r2; r++) {
    for (let c = c1; c <= c2; c++) {
      if (!canChange(r, c)) {
        blocked = true;
        continue;
      }
      if (!cellEditorText(r, c)) continue;
      entries.push(setCellText(props.sheet, r, c, ''));
    }
  }
  if (!entries.length) {
    if (blocked) ElMessage.warning('当前位置不可编辑');
    return;
  }
  pushUndo(entries);
  bump();
  paintAfterCalc(entries.map((entry) => entry.k));
}
function onKey(e) {
  if (e.isComposing || e.keyCode === 229) return;
  const key = String(e.key || '');
  if (filterPop.show) {
    if (key === 'Escape') {
      e.preventDefault();
      filterPop.show = false;
    }
    return;
  }
  if (editing.value) return;
  const ctrl = e.ctrlKey || e.metaKey;
  const lower = key.toLowerCase();
  if (ctrl && lower === 'z' && !e.shiftKey && !e.altKey) {
    e.preventDefault();
    undo();
    return;
  }
  if (ctrl && (lower === 'y' || (e.shiftKey && lower === 'z')) && !e.altKey) {
    e.preventDefault();
    redo();
    return;
  }
  if (ctrl && lower === 'c' && !e.altKey) {
    e.preventDefault();
    copySelection();
    return;
  }
  if (ctrl && lower === 'b' && !e.altKey && !e.shiftKey) {
    e.preventDefault();
    if (!props.readonly && props.allowStyle) toggleBold();
    return;
  }
  if (ctrl && lower === 'a' && !e.altKey && !e.shiftKey) {
    e.preventDefault();
    selectAll();
    return;
  }
  if (key === 'Home' || key === 'End') {
    e.preventDefault();
    jumpEdge(key === 'Home' ? -1 : 1, e.shiftKey, ctrl);
    return;
  }
  if (ctrl && !e.altKey && searchDir(key)) {
    e.preventDefault();
    const dir = searchDir(key);
    jumpData(dir === 'up' ? -1 : dir === 'down' ? 1 : 0, dir === 'left' ? -1 : dir === 'right' ? 1 : 0, e.shiftKey);
    return;
  }
  if (props.readonly && (key === 'Delete' || key === 'Backspace' || key === 'F2')) {
    e.preventDefault();
    return;
  }
  if (key === 'Delete' || key === 'Backspace') {
    e.preventDefault();
    clearSelection();
    return;
  }
  if (props.keyword.trim() && hitState.value.list.length && !e.shiftKey && !ctrl && !e.altKey && searchDir(key)) {
    e.preventDefault();
    seekKeyword(searchDir(key));
    return;
  }
  if (key === 'Enter') {
    e.preventDefault();
    move(e.shiftKey ? -1 : 1, 0, false);
  } else if (e.key === 'Tab') {
    e.preventDefault();
    move(0, e.shiftKey ? -1 : 1, false);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    move(-1, 0, e.shiftKey);
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    move(1, 0, e.shiftKey);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    move(0, -1, e.shiftKey);
  } else if (e.key === 'ArrowRight') {
    e.preventDefault();
    move(0, 1, e.shiftKey);
  } else if (e.key === 'F2') startEdit({ r: active.r, c: active.c });
  else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault();
    if (props.readonly) return;
    if (!canChange(active.r, active.c)) {
      ElMessage.warning('当前位置不可编辑');
      return;
    }
    openEditor(e.key);
  }
}
function move(dr, dc, extend) {
  const info = frame.value;
  const rows = info.layout.rows;
  const index = rows.findIndex((row) => row.r === active.r);
  const nextRow = rows[Math.max(0, Math.min(rows.length - 1, index + dr))];
  const nextCol = stepCol(active.c, dc);
  if (!nextRow) return;
  setActive(nextRow.r, nextCol, !!extend);
  reveal(nextRow.r, nextCol);
}
function stepCol(from, dc) {
  if (!dc) return from;
  const max = props.sheet.colCount || 1;
  let c = from;
  for (let i = 0; i < max; i++) {
    c += dc;
    if (c < 1 || c > max) return from;
    if (!colHidden(c)) return c;
  }
  return from;
}
function visibleBound(axis, dir) {
  if (axis === 'col') {
    const max = props.sheet.colCount || 1;
    if (dir < 0) {
      for (let c = 1; c <= max; c++) if (!colHidden(c)) return c;
    } else {
      for (let c = max; c >= 1; c--) if (!colHidden(c)) return c;
    }
    return dir < 0 ? 1 : max;
  }
  const rows = frame.value.layout.rows;
  if (dir < 0) {
    for (let i = 0; i < rows.length; i++) if (rows[i].h > 0) return rows[i].r;
  } else {
    for (let i = rows.length - 1; i >= 0; i--) if (rows[i].h > 0) return rows[i].r;
  }
  return dir < 0 ? 1 : (props.sheet.rowCount || 1);
}
function cellFilled(r, c) {
  const cell = props.sheet.cells.get(cellKey(r, c));
  if (!cell) return false;
  if (cell.f) return true;
  return cell.v != null && cell.v !== '';
}
function stepVisible(r, c, dr, dc) {
  const maxR = props.sheet.rowCount || 1;
  const maxC = props.sheet.colCount || 1;
  const placed = frame.value.layout.rowPos;
  let nr = r + dr;
  let nc = c + dc;
  while (nr >= 1 && nr <= maxR && nc >= 1 && nc <= maxC) {
    const rowOk = !dr || (placed[nr] && placed[nr].h > 0);
    const colOk = !dc || !colHidden(nc);
    if (rowOk && colOk) return { r: nr, c: nc };
    nr += dr;
    nc += dc;
  }
  return null;
}
function lastUsedCell() {
  let r = 1;
  let c = 1;
  props.sheet.cells.forEach((cell, id) => {
    if (!cell || ((cell.v == null || cell.v === '') && !cell.f)) return;
    const key = typeof id === 'number' ? id : Number(id);
    if (!Number.isFinite(key)) return;
    const rr = Math.floor(key / 16384);
    const cc = key % 16384;
    if (rr > r || (rr === r && cc > c)) {
      r = rr;
      c = cc;
    }
  });
  return { r, c };
}
function selectAll() {
  const r1 = visibleBound('row', -1);
  const r2 = visibleBound('row', 1);
  const c1 = visibleBound('col', -1);
  const c2 = visibleBound('col', 1);
  anchor.r = r1;
  anchor.c = c1;
  active.r = r2;
  active.c = c2;
  selection.r1 = r1;
  selection.c1 = c1;
  selection.r2 = r2;
  selection.c2 = c2;
  emitSelect();
}
function jumpEdge(dir, extend, both) {
  let r = active.r;
  let c = active.c;
  if (both && dir > 0) {
    const used = lastUsedCell();
    r = used.r;
    c = used.c;
    const pos = frame.value.layout.rowPos[r];
    if (!pos || pos.h <= 0) r = visibleBound('row', 1);
    if (colHidden(c)) c = visibleBound('col', 1);
  } else if (both) {
    r = visibleBound('row', -1);
    c = visibleBound('col', -1);
  } else {
    c = visibleBound('col', dir);
  }
  setActive(r, c, !!extend);
  reveal(r, c);
}
function jumpData(dr, dc, extend) {
  if (!dr && !dc) return;
  const next = stepVisible(active.r, active.c, dr, dc);
  if (!next) return;
  const here = cellFilled(active.r, active.c);
  const neighbor = cellFilled(next.r, next.c);
  let cur = next;
  if (here && neighbor) {
    while (true) {
      const further = stepVisible(cur.r, cur.c, dr, dc);
      if (!further || !cellFilled(further.r, further.c)) break;
      cur = further;
    }
  } else if (!here) {
    while (!cellFilled(cur.r, cur.c)) {
      const further = stepVisible(cur.r, cur.c, dr, dc);
      if (!further) break;
      cur = further;
    }
  } else {
    while (true) {
      const further = stepVisible(cur.r, cur.c, dr, dc);
      if (!further) break;
      cur = further;
      if (cellFilled(cur.r, cur.c)) break;
    }
  }
  setActive(cur.r, cur.c, !!extend);
  reveal(cur.r, cur.c);
}
function reveal(r, c) {
  const info = frame.value;
  const pos = info.layout.rowPos[r];
  if (!pos || !mainRef.value) return;
  holdAnchor++;
  if (c > info.fc) {
    const left = info.layout.colX[c] - info.freezeW;
    if (left < scroll.left) mainRef.value.scrollLeft = left;
    const right = info.layout.colX[c + 1] - info.freezeW;
    if (right > scroll.left + viewSize.w) mainRef.value.scrollLeft = right - viewSize.w;
  }
  if (r > info.fr) {
    const top = pos.y - info.freezeH;
    if (top < scroll.top) mainRef.value.scrollTop = top;
    if (top + pos.h > scroll.top + viewSize.h) mainRef.value.scrollTop = top + pos.h - viewSize.h;
  }
  holdAnchor--;
}
let scrollFrame = 0;
let scrollLeftPending = 0;
let scrollTopPending = 0;
let seekScroll = 0;
let seekTimer = 0;
function noteSeekScroll() {
  seekScroll = 1;
  clearTimeout(seekTimer);
  seekTimer = setTimeout(() => { seekScroll = 0; }, 200);
}
function onFrozenWheel(e) {
  const pane = mainRef.value;
  if (!pane) return;
  let dx = e.deltaX;
  let dy = e.deltaY;
  if (e.shiftKey && !dx) {
    dx = dy;
    dy = 0;
  }
  if (e.deltaMode === 1) {
    dx *= 16;
    dy *= 16;
  } else if (e.deltaMode === 2) {
    dx *= pane.clientWidth || 0;
    dy *= pane.clientHeight || 0;
  }
  if (dx) pane.scrollLeft += dx;
  if (dy) pane.scrollTop += dy;
}
function onScroll(e) {
  if (!holdAnchor && !seekScroll) searchAnchor = 0;
  scrollLeftPending = e.target.scrollLeft;
  scrollTopPending = e.target.scrollTop;
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    scroll.left = scrollLeftPending;
    scroll.top = scrollTopPending;
  });
}
function selectionInNote() {
  const picked = window.getSelection();
  if (!picked || !picked.rangeCount || picked.isCollapsed) return false;
  const node = picked.anchorNode;
  const el = node && (node.nodeType === 1 ? node : node.parentElement);
  return !!(el && el.closest && el.closest('.note'));
}
function onCopy(e) {
  if (editing.value || selectionInNote()) return;
  const target = e.target;
  if (target && target.closest && target.closest('input, textarea, .note')) return;
  const picked = selectedCopyText();
  if (picked.error) {
    e.preventDefault();
    ElMessage.warning(picked.error);
    return;
  }
  if (e.clipboardData) {
    e.preventDefault();
    e.clipboardData.setData('text/plain', picked.text);
  }
}
function selectedCopyText() {
  const box = rangeCount();
  if (box.r1 !== box.r2 || box.c1 !== box.c2) return { error: '只能复制一个单元格' };
  return { text: formatCellValue(props.sheet.cells.get(cellKey(box.r1, box.c1))).replace(/[\t\r\n]/g, ' ') };
}
async function copySelection() {
  const picked = selectedCopyText();
  if (picked.error) {
    ElMessage.warning(picked.error);
    return;
  }
  if (!picked.text) {
    ElMessage.warning('没有可复制的内容');
    return;
  }
  const ok = await writeClipboard(picked.text);
  if (ok) ElMessage.success('已复制');
  else ElMessage.warning('复制失败');
}
function writeClipboard(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => writeClipboardFallback(text));
  }
  return Promise.resolve(writeClipboardFallback(text));
}
function writeClipboardFallback(text) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.left = '-9999px';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(area);
  return ok;
}
function blockCopy(e) {
  e.preventDefault();
}
function visibleColNear(c, prefer) {
  const max = props.sheet.colCount || 1;
  const start = Math.max(1, Math.min(max, c || 1));
  if (!colHidden(start)) return start;
  const dir = prefer < 0 ? -1 : 1;
  for (let step = 1; step < max; step++) {
    const forward = start + dir * step;
    const back = start - dir * step;
    if (forward >= 1 && forward <= max && !colHidden(forward)) return forward;
    if (back >= 1 && back <= max && !colHidden(back)) return back;
  }
  return 0;
}
function edgeCol(dir) {
  const info = frame.value;
  const left = mainRef.value ? mainRef.value.scrollLeft : scroll.left;
  const sheetX = dir < 0 ? info.freezeW + 1 : info.freezeW + left + Math.max(viewSize.w - 1, 1);
  return visibleColNear(colAt(info.layout, sheetX), dir);
}
function colFromEvent(e) {
  if (!rootRef.value) return 0;
  const p = sheetPointer(e);
  if (p.x < ROW_GUTTER) return edgeCol(-1);
  if (p.x > p.rect.width) return edgeCol(1);
  const prefer = p.sheetX < (p.info.layout.colX[anchor.c] || 0) ? -1 : 1;
  return visibleColNear(colAt(p.info.layout, p.sheetX), prefer);
}
function nearHEdge(e) {
  if (!rootRef.value) return false;
  const rect = rootRef.value.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const leftEdge = ROW_GUTTER + (frame.value.freezeW || 0);
  const rightEdge = rect.width - 14;
  return x < ROW_GUTTER || (x >= leftEdge && x < leftEdge + 36) || x > rightEdge - 36;
}
function stopDragScroll() {
  if (dragScrollTimer) cancelAnimationFrame(dragScrollTimer);
  dragScrollTimer = 0;
}
function kickDragScroll() {
  if (dragScrollTimer) return;
  dragScrollTimer = requestAnimationFrame(runDragScroll);
}
function runDragScroll() {
  dragScrollTimer = 0;
  if ((!draggingCols && !draggingRows && !dragging.value) || !lastPointer || !mainRef.value || !rootRef.value) return;
  const rect = rootRef.value.getBoundingClientRect();
  const x = lastPointer.clientX - rect.left;
  const y = lastPointer.clientY - rect.top;
  const leftEdge = ROW_GUTTER + (frame.value.freezeW || 0);
  const rightEdge = rect.width - 14;
  const topEdge = COL_HEAD + (frame.value.freezeH || 0);
  const bottomEdge = rect.height - 14;
  let dx = 0;
  let dy = 0;
  if (!draggingRows) {
    if (x >= leftEdge && x < leftEdge + 36) dx = -Math.max(8, Math.ceil((leftEdge + 36 - x) / 2));
    else if (x < ROW_GUTTER) dx = -28;
    else if (x > rightEdge - 36) dx = Math.max(8, Math.ceil((x - (rightEdge - 36)) / 2));
  }
  if (draggingRows) {
    if (y >= topEdge && y < topEdge + 36) dy = -Math.max(8, Math.ceil((topEdge + 36 - y) / 2));
    else if (y < COL_HEAD) dy = -28;
    else if (y > bottomEdge - 36) dy = Math.max(8, Math.ceil((y - (bottomEdge - 36)) / 2));
  }
  if (dx) {
    const maxLeft = Math.max(0, mainRef.value.scrollWidth - mainRef.value.clientWidth);
    const next = Math.max(0, Math.min(maxLeft, mainRef.value.scrollLeft + dx));
    if (next !== mainRef.value.scrollLeft) mainRef.value.scrollLeft = next;
  }
  if (dy) {
    const maxTop = Math.max(0, mainRef.value.scrollHeight - mainRef.value.clientHeight);
    const next = Math.max(0, Math.min(maxTop, mainRef.value.scrollTop + dy));
    if (next !== mainRef.value.scrollTop) mainRef.value.scrollTop = next;
  }
  if (draggingCols) {
    const c = colFromEvent(lastPointer);
    if (c) selectColumns(c, true);
  } else if (draggingRows) {
    const r = rowFromEvent(lastPointer);
    if (r) selectRows(r, true);
  } else if (dragging.value) {
    const hit = hitTest(lastPointer);
    if (hit) setActive(hit.r, hit.c, true);
  }
  const keep = draggingRows ? nearVEdge(lastPointer) : nearHEdge(lastPointer);
  if ((draggingCols || draggingRows || dragging.value) && keep) kickDragScroll();
}
function nearVEdge(e) {
  if (!rootRef.value) return false;
  const rect = rootRef.value.getBoundingClientRect();
  const y = e.clientY - rect.top;
  const topEdge = COL_HEAD + (frame.value.freezeH || 0);
  const bottomEdge = rect.height - 14;
  return y < COL_HEAD || (y >= topEdge && y < topEdge + 36) || y > bottomEdge - 36;
}
function rowFromEvent(e) {
  if (!rootRef.value) return 0;
  const p = sheetPointer(e);
  const rows = p.info.layout.rows;
  if (!rows.length) return 0;
  if (p.y < COL_HEAD) return rows[0].r;
  if (p.y > p.rect.height) return rows[rows.length - 1].r;
  return rowAt(p.info.layout, Math.max(0, p.sheetY));
}
function firstShownCol() {
  const max = props.sheet.colCount || 1;
  for (let c = 1; c <= max; c++) if (!colHidden(c)) return c;
  return 1;
}
function selectRows(r, extend) {
  const max = props.sheet.rowCount || 1;
  const row = Math.max(1, Math.min(max, r));
  const pos = frame.value.layout.rowPos[row];
  if (!pos || pos.h <= 0) return;
  const from = extend ? anchor.r : row;
  const lastCol = Math.max(1, props.sheet.colCount || 1);
  if (extend && selection.r1 === from && selection.r2 === row && selection.c1 === 1 && selection.c2 === lastCol && active.r === row) return;
  const shown = firstShownCol();
  if (!extend) anchor.r = row;
  anchor.c = shown;
  active.r = row;
  active.c = shown;
  selection.r1 = from;
  selection.c1 = 1;
  selection.r2 = row;
  selection.c2 = lastCol;
  emitSelect();
}
function onRowDown(row, e) {
  if (e.button !== 0) return;
  e.preventDefault();
  filterPop.show = false;
  colMenu.show = false;
  if (editing.value) commitEdit();
  rootRef.value && rootRef.value.focus();
  draggingRows = true;
  selectRows(row.r, e.shiftKey);
}
function selectColumns(c, extend) {
  const max = props.sheet.colCount || 1;
  const col = Math.max(1, Math.min(max, c));
  if (colHidden(col)) return;
  const from = extend ? anchor.c : col;
  const lastRow = Math.max(1, props.sheet.rowCount || 1);
  if (extend && selection.c1 === from && selection.c2 === col && selection.r1 === 1 && selection.r2 === lastRow && active.c === col) return;
  if (!extend) anchor.c = col;
  anchor.r = 1;
  active.r = 1;
  active.c = col;
  selection.r1 = 1;
  selection.c1 = from;
  selection.r2 = lastRow;
  selection.c2 = col;
  emitSelect();
}
function onColDown(col, e) {
  if (e.button !== 0) return;
  const target = e.target;
  if (target && target.closest && target.closest('.col-resizer, .col-unhide')) return;
  e.preventDefault();
  filterPop.show = false;
  colMenu.show = false;
  if (editing.value) commitEdit();
  rootRef.value && rootRef.value.focus();
  draggingCols = true;
  selectColumns(col.c, e.shiftKey);
}
function onContextMenu(e) {
  const target = e.target;
  if (target && target.closest && target.closest('input, textarea, .filter-pop, .note, .col-menu')) return;
  e.preventDefault();
  if (!rootRef.value) return;
  const hit = hitTest(e);
  if (!hit) return;
  const c1 = Math.min(selection.c1, selection.c2);
  const c2 = Math.max(selection.c1, selection.c2);
  const r1 = Math.min(selection.r1, selection.r2);
  const r2 = Math.max(selection.r1, selection.r2);
  if (c1 === c2 || hit.c < c1 || hit.c > c2 || hit.r < r1 || hit.r > r2) return;
  colMenu.show = true;
  colMenu.x = e.clientX;
  colMenu.y = e.clientY;
  colMenu.c = hit.c;
  colMenu.canUnhide = false;
}
function onColMenu(col, e) {
  const c1 = Math.min(selection.c1, selection.c2);
  const c2 = Math.max(selection.c1, selection.c2);
  if (col.c < c1 || col.c > c2) selectColumns(col.c, false);
  colMenu.show = true;
  colMenu.x = e.clientX;
  colMenu.y = e.clientY;
  colMenu.c = col.c;
  colMenu.canUnhide = col.hideBefore || col.hideAfter;
}
function visibleColCount() {
  let n = 0;
  for (let c = 1; c <= props.sheet.colCount; c++) if (!colHidden(c)) n++;
  return n;
}
function nearestVisibleCol(from) {
  const max = props.sheet.colCount || 1;
  if (!colHidden(from)) return from;
  for (let step = 1; step < max; step++) {
    if (from + step <= max && !colHidden(from + step)) return from + step;
    if (from - step >= 1 && !colHidden(from - step)) return from - step;
  }
  return from;
}
function hidePicked() {
  if (editing.value) commitEdit();
  const c = colMenu.c;
  colMenu.show = false;
  const c1 = Math.min(selection.c1, selection.c2);
  const c2 = Math.max(selection.c1, selection.c2);
  const picked = c >= c1 && c <= c2
    ? Array.from({ length: c2 - c1 + 1 }, (_, i) => c1 + i)
    : [c];
  const hidden = props.sheet.hiddenCols || (props.sheet.hiddenCols = {});
  const fresh = picked.filter((col) => !hidden[col]);
  if (!fresh.length) return;
  if (visibleColCount() - fresh.length < 1) {
    ElMessage.warning('至少保留一列');
    return;
  }
  fresh.forEach((col) => { hidden[col] = true; });
  props.sheet.layoutChanged = true;
  const next = colHidden(active.c) ? nearestVisibleCol(active.c) : 0;
  bump();
  if (!next) return;
  active.c = next;
  emitSelect();
  nextTick(() => reveal(active.r, next));
}
function unhideRun(start, step) {
  const hidden = props.sheet.hiddenCols || {};
  const max = props.sheet.colCount || 1;
  const cols = [];
  for (let c = start; c >= 1 && c <= max && hidden[c]; c += step) cols.push(c);
  cols.forEach((col) => { delete hidden[col]; });
  if (cols.length) props.sheet.layoutChanged = true;
  return cols.length;
}
function unhideSide(c, step) {
  if (unhideRun(c + step, step)) bump();
}
function unhidePicked() {
  const c = colMenu.c;
  colMenu.show = false;
  if (unhideRun(c - 1, -1) + unhideRun(c + 1, 1)) bump();
}
function onPaste(e) {
  if (editing.value) return;
  const target = e.target;
  if (target && target.closest && target.closest('input, textarea')) return;
  if (props.readonly) {
    e.preventDefault();
    return;
  }
  const box = rangeCount();
  if (box.r1 !== box.r2 || box.c1 !== box.c2) {
    e.preventDefault();
    ElMessage.warning('只能粘贴一个单元格');
    return;
  }
  const text = e.clipboardData.getData('text/plain');
  if (!text) return;
  e.preventDefault();
  const rows = text.replace(/\r/g, '').split('\n');
  if (rows[rows.length - 1] === '') rows.pop();
  if (rows.length !== 1 || rows[0].indexOf('\t') >= 0) {
    ElMessage.warning('只能粘贴一个单元格');
    return;
  }
  const entries = [];
  rows.forEach((line, ri) => {
    line.split('\t').forEach((value, ci) => {
      const r = active.r + ri;
      const c = active.c + ci;
      if (r > props.sheet.rowCount || c > props.sheet.colCount) return;
      if (!canChange(r, c)) return;
      if (String(value).trim().startsWith('=') && !props.allowFormula) return;
      entries.push(setCellText(props.sheet, r, c, value));
    });
  });
  if (!entries.length) {
    const blockedFormula = !props.allowFormula && rows.some((line) => line.split('\t').some((value) => String(value).trim().startsWith('=')));
    ElMessage.warning(blockedFormula ? '当前角色不能编辑公式' : '没有可写入的单元格');
    return;
  }
  pushUndo(entries);
  bump();
  paintAfterCalc(entries.map((entry) => entry.k));
}
let tipTimer = 0;
function placeTip(rect) {
  const note = noteRef.value;
  const box = note ? note.getBoundingClientRect() : { width: 320, height: 48 };
  let x = rect.right;
  let y = rect.top;
  if (x + box.width > window.innerWidth - 2) x = rect.left - box.width;
  if (x < 2) x = 2;
  if (y + box.height > window.innerHeight - 2) y = Math.max(2, window.innerHeight - 2 - box.height);
  tip.x = x;
  tip.y = y;
}
function onHover(item, e) {
  if (!item.comment) {
    scheduleTipHide();
    return;
  }
  const el = e && e.currentTarget;
  if (!el || !el.getBoundingClientRect) return;
  clearTimeout(tipTimer);
  tip.text = item.comment;
  const rect = el.getBoundingClientRect();
  tip.x = rect.right;
  tip.y = rect.top;
  tip.show = true;
  nextTick(() => placeTip(rect));
}
function isAuthorLine(line) {
  return /^[^\n:：]{1,40}[:：]\s*$/.test(String(line || '').trim());
}
function commentParts(text) {
  const lines = String(text || '').replace(/\r\n/g, '\n').split('\n');
  const parts = [];
  lines.forEach((line, index) => {
    if (index > 0) parts.push({ kind: 'plain', text: '\n' });
    if (!line.trim() || isAuthorLine(line) || !/[A-Za-z0-9]/.test(line)) {
      parts.push({ kind: 'plain', text: line });
      return;
    }
    parts.push({ kind: 'copy', text: line.trim() });
  });
  return parts;
}
const tipParts = computed(() => commentParts(tip.text));
async function copyComment(text) {
  if (!text.trim()) {
    ElMessage.warning('没有可复制的内容');
    return;
  }
  const ok = await writeClipboard(text);
  if (ok) ElMessage.success('已复制');
  else ElMessage.warning('复制失败');
}
function holdTip() {
  clearTimeout(tipTimer);
}
function scheduleTipHide() {
  clearTimeout(tipTimer);
  tipTimer = setTimeout(() => { tip.show = false; }, 400);
}
function onLeave(e) {
  const next = e && e.relatedTarget;
  if (next && next.closest && next.closest('.note')) return;
  scheduleTipHide();
}
const columnValueCache = new Map();
function columnValues(col) {
  const key = tick.value + ':' + col + ':' + props.sheet.cells.size;
  const cached = columnValueCache.get(col);
  if (cached && cached.key === key) return cached.values;
  const header = filterHeader(props.sheet);
  const values = [];
  const seen = new Set();
  for (let r = header + 1; r <= props.sheet.rowCount; r++) {
    const text = formatCellValue(props.sheet.cells.get(cellKey(r, col)));
    if (seen.has(text)) continue;
    seen.add(text);
    values.push(text);
  }
  columnValueCache.set(col, { key, values });
  return values;
}
function openFilter(item, e) {
  const current = filters[item.c];
  filterPop.values = columnValues(item.c).map((text) => ({ text, checked: !current || current.indexOf(text) >= 0 }));
  filterPop.query = '';
  filterPop.all = filterPop.values.every((row) => row.checked);
  filterPop.col = item.c;
  filterPop.title = indexToCol(item.c) + ' 列筛选';
  filterPop.x = Math.min(Math.max(8, e.clientX), window.innerWidth - 280);
  if (props.fullscreen) {
    filterPop.y = 12;
    filterPop.listMax = Math.max(240, window.innerHeight - 150);
  } else {
    filterPop.y = Math.min(e.clientY + 8, window.innerHeight - 280);
    filterPop.listMax = 180;
  }
  filterPop.show = true;
  nextTick(() => {
    const box = filterInput.value;
    if (!box) return;
    if (box.focus) box.focus();
    const el = box.input || box.ref || (box.$el && box.$el.querySelector && box.$el.querySelector('input'));
    if (el && el.focus) el.focus();
  });
}
function toggleAll(checked) {
  visibleFilterValues.value.forEach((row) => { row.checked = checked; });
}
function syncFilterAll() {
  const list = visibleFilterValues.value;
  filterPop.all = list.length > 0 && list.every((row) => row.checked);
}
watch(() => filterPop.query, () => syncFilterAll());
function onFilterKey(e) {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    filterPop.show = false;
    return;
  }
  if (e.key !== 'Enter') return;
  const tag = e.target && e.target.tagName;
  if (tag === 'BUTTON') return;
  e.preventDefault();
  applyFilter();
}
function applyFilter() {
  const query = String(filterPop.query || '').trim();
  const pool = query
    ? filterPop.values.filter((row) => fuzzyMatch(row.text, query))
    : filterPop.values;
  const picked = pool.filter((row) => row.checked).map((row) => row.text);
  if (!query && picked.length === filterPop.values.length) delete filters[filterPop.col];
  else filters[filterPop.col] = picked.slice();
  filterPop.show = false;
  filterPop.query = '';
  tick.value++;
  emitSelect();
  nextTick(() => {
    scroll.top = 0;
    if (mainRef.value) mainRef.value.scrollTop = 0;
  });
}
function firstVisibleRow() {
  const info = frame.value;
  const top = info.freezeH + scroll.top;
  const rows = info.layout.rows;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.r <= info.fr) continue;
    if (row.y + row.h > top + 1) return row.r;
  }
  return (info.fr || 0) + 1;
}
function searchDir(key) {
  if (key === 'ArrowUp') return 'up';
  if (key === 'ArrowDown' || key === 'Enter') return 'down';
  if (key === 'ArrowLeft') return 'left';
  if (key === 'ArrowRight') return 'right';
  return '';
}
let pendingDir = '';
function prepareSeek(dir) {
  pendingDir = dir || 'down';
}
function screenAnchor() {
  if (typeOrigin) return typeOrigin;
  if (!searchAnchor) searchAnchor = firstVisibleRow();
  return searchAnchor;
}
function showsKeyword(r, c) {
  const word = String(props.keyword || '').trim();
  if (!word || !props.sheet) return false;
  return matchCell(props.sheet.cells.get(cellKey(r, c)), word, hitState.value.mode || 'exact');
}
function cellInView(r) {
  const info = frame.value;
  const pos = info.layout.rowPos[r];
  if (!pos || r <= info.fr) return false;
  const top = info.freezeH + scroll.top;
  const bottom = top + Math.max(viewSize.h, 1);
  return pos.y + pos.h > top + 1 && pos.y < bottom - 1;
}
function seekOrigin() {
  const info = frame.value;
  const onCell = active.r > info.fr && info.layout.rowPos[active.r] && (seekScroll || cellInView(active.r));
  if (onCell) return { r: active.r, c: active.c, onCell: true };
  return { r: firstVisibleRow(), c: active.c, onCell: false };
}
function hitInDir(hit, dir, origin) {
  if (dir === 'down') return origin.onCell ? hit.r > origin.r : hit.r >= origin.r;
  if (dir === 'up') return hit.r < origin.r;
  if (dir === 'right') return hit.r === origin.r && hit.c > origin.c;
  if (dir === 'left') return hit.r === origin.r && hit.c < origin.c;
  return false;
}
function nearestHit(list, dir) {
  const origin = seekOrigin();
  const info = frame.value;
  let best = null;
  let bestScore = 0;
  for (let i = 0; i < list.length; i++) {
    const hit = list[i];
    if (!hitInDir(hit, dir, origin)) continue;
    if (!info.layout.rowPos[hit.r]) continue;
    const rowGap = Math.abs(hit.r - origin.r);
    const sameCol = hit.c === origin.c ? 0 : 10000 + Math.abs(hit.c - origin.c);
    const score = dir === 'left' || dir === 'right' ? Math.abs(hit.c - origin.c) : rowGap * 100000 + sameCol;
    if (!best || score < bestScore) {
      best = hit;
      bestScore = score;
    }
  }
  return best;
}
function onResult(list) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].r === active.r && list[i].c === active.c) return true;
  }
  return false;
}
function seekFromScreen(fromRow) {
  const list = hitState.value.list;
  const word = String(props.keyword || '').trim();
  if (!word || !list.length) return;
  const originR = fromRow || screenAnchor();
  const info = frame.value;
  let below = null;
  let above = null;
  for (let i = 0; i < list.length; i++) {
    const hit = list[i];
    const pos = info.layout.rowPos[hit.r];
    if (!pos || pos.h <= 0) continue;
    if (hit.r >= originR) {
      if (!below) below = hit;
    } else if (!above || hit.r > above.r) {
      above = hit;
    }
  }
  const next = below || (onResult(list) ? null : above);
  if (!next || (next.r === active.r && next.c === active.c)) return;
  focusCell(next.r, next.c);
}
function vaguePrefix(text) {
  return String(text || '').trim().length < 3;
}
watch(() => props.keyword, (word) => {
  const dir = pendingDir;
  pendingDir = '';
  const text = String(word || '').trim();
  if (!text) {
    searchAnchor = 0;
    typeOrigin = 0;
    typedWord = '';
    return;
  }
  const lower = text.toLowerCase();
  const extended = !!(typedWord && lower.startsWith(typedWord));
  if (!extended || !typeOrigin) typeOrigin = firstVisibleRow();
  typedWord = lower;
  searchAnchor = typeOrigin;
  if (!dir && vaguePrefix(text)) return;
  nextTick(() => {
    if (dir && dir !== 'down') seekKeyword(dir);
    else seekFromScreen();
  });
});
function seekKeyword(dir) {
  const list = hitState.value.list;
  if (!String(props.keyword || '').trim() || !list.length) return;
  if (!onResult(list)) {
    seekFromScreen();
    return;
  }
  if (!searchAnchor) searchAnchor = typeOrigin || firstVisibleRow();
  const hit = nearestHit(list, dir || 'down');
  if (hit && showsKeyword(hit.r, hit.c)) focusCell(hit.r, hit.c);
}
function selectionBox() {
  return {
    r1: Math.min(selection.r1, selection.r2),
    r2: Math.max(selection.r1, selection.r2),
    c1: Math.min(selection.c1, selection.c2),
    c2: Math.max(selection.c1, selection.c2),
  };
}
function numericValue(cell) {
  if (!cell || cell.v == null || cell.v === '') return null;
  if (typeof cell.v === 'number') return Number.isFinite(cell.v) ? cell.v : null;
  if (typeof cell.v !== 'string') return null;
  const text = cell.v.trim();
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}
function draftedNumber(r, c) {
  const stored = numericValue(props.sheet.cells.get(cellKey(r, c)));
  if (!(editing.value && r === active.r && c === active.c)) return stored;
  const text = String(editText.value == null ? '' : editText.value).trim();
  if (text.startsWith('=')) return stored;
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) ? n : null;
}
function selectionTotal() {
  const sheet = props.sheet;
  if (!sheet) return '';
  const box = selectionBox();
  const rows = frame.value.layout.rows;
  const cols = [];
  for (let c = box.c1; c <= box.c2; c++) if (!colHidden(c)) cols.push(c);
  if (!cols.length || !rows.length) return '';
  let lo = 0;
  let hi = rows.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (rows[mid].r < box.r1) lo = mid + 1;
    else hi = mid;
  }
  let sum = 0;
  let count = 0;
  for (let i = lo; i < rows.length; i++) {
    const row = rows[i];
    if (row.r > box.r2) break;
    if (row.h <= 0) continue;
    for (let k = 0; k < cols.length; k++) {
      const n = draftedNumber(row.r, cols[k]);
      if (n == null) continue;
      sum += n;
      count += 1;
    }
  }
  if (!count) return '';
  const rounded = Math.round(sum * 100) / 100;
  if (Math.abs(rounded - Math.round(rounded)) < 1e-9) return String(Math.round(rounded));
  return String(rounded);
}
function hitPlace() {
  const list = hitState.value.list;
  let index = -1;
  for (let i = 0; i < list.length; i++) {
    if (list[i].r === active.r && list[i].c === active.c) {
      index = i;
      break;
    }
  }
  return { total: list.length, index };
}
function stepFind(step) {
  const list = hitState.value.list;
  if (!list.length || !step) return false;
  const place = hitPlace();
  const dir = step < 0 ? -1 : 1;
  if (place.index < 0 && dir < 0) return false;
  let next = place.index < 0 ? 0 : place.index + dir;
  const placed = frame.value.layout.rowPos;
  while (next >= 0 && next < list.length) {
    const pos = placed[list[next].r];
    if (pos && pos.h > 0) break;
    next += dir;
  }
  if (next < 0 || next >= list.length) return false;
  return focusCell(list[next].r, list[next].c);
}
function rangeCount() {
  const r1 = Math.min(selection.r1, selection.r2);
  const r2 = Math.max(selection.r1, selection.r2);
  const c1 = Math.min(selection.c1, selection.c2);
  const c2 = Math.max(selection.c1, selection.c2);
  return { r1, c1, r2, c2 };
}
function forgetHistory() {
  const had = undoStack.length || redoStack.length;
  undoStack.length = 0;
  redoStack.length = 0;
  if (had) ElMessage.info('表格结构已变化，之前的撤销记录已清空');
}
function shiftFilters(at, delta, deleteCount) {
  const next = {};
  Object.keys(filters).forEach((key) => {
    let idx = Number(key);
    if (deleteCount && idx >= at && idx < at + deleteCount) return;
    if (idx >= at) idx += delta;
    if (idx >= 1) next[idx] = filters[key];
  });
  Object.keys(filters).forEach((key) => delete filters[key]);
  Object.keys(next).forEach((key) => { filters[key] = next[key]; });
}
function clampActive() {
  const r = Math.max(1, Math.min(props.sheet.rowCount || 1, active.r));
  const c = Math.max(1, Math.min(props.sheet.colCount || 1, active.c));
  setActive(r, c, false);
}
function moveRegions(axis, at, count, removing) {
  if (!props.regions || !props.regions.length) return;
  emit('regions', shiftRegions(props.regions, props.sheet && props.sheet.name, axis, at, count, removing));
}
function shiftFindSpan(start, end, at, count, removing) {
  let a = Math.min(start, end);
  let b = Math.max(start, end);
  const n = count || 1;
  if (!removing) {
    if (a >= at) return [a + n, b + n];
    if (b >= at) return [a, b + n];
    return [a, b];
  }
  if (b < at) return [a, b];
  if (a >= at + n) return [a - n, b - n];
  if (a >= at && b < at + n) return null;
  const removed = Math.min(b, at + n - 1) - Math.max(a, at) + 1;
  const nextStart = a >= at ? at : a;
  const nextEnd = b - removed;
  if (nextEnd < nextStart) return null;
  return [nextStart, nextEnd];
}
function shiftFindRange(axis, at, count, removing) {
  const box = props.findRange;
  if (!box) return;
  const r1 = Number(box.r1);
  const r2 = Number(box.r2);
  const c1 = Number(box.c1);
  const c2 = Number(box.c2);
  if (![r1, r2, c1, c2].every(Number.isFinite)) return;
  const rows = Math.max(1, props.sheet.rowCount || 1);
  const cols = Math.max(1, props.sheet.colCount || 1);
  let nr1 = Math.min(r1, r2);
  let nr2 = Math.max(r1, r2);
  let nc1 = Math.min(c1, c2);
  let nc2 = Math.max(c1, c2);
  const span = shiftFindSpan(axis === 'row' ? nr1 : nc1, axis === 'row' ? nr2 : nc2, at, count, removing);
  if (axis === 'row') {
    if (span) {
      nr1 = span[0];
      nr2 = span[1];
    } else {
      const row = Math.min(Math.max(1, at), rows);
      nr1 = row;
      nr2 = row;
    }
  } else if (span) {
    nc1 = span[0];
    nc2 = span[1];
  } else {
    const col = Math.min(Math.max(1, at), cols);
    nc1 = col;
    nc2 = col;
  }
  emit('find-range', {
    r1: Math.min(Math.max(1, nr1), rows),
    r2: Math.min(Math.max(1, nr2), rows),
    c1: Math.min(Math.max(1, nc1), cols),
    c2: Math.min(Math.max(1, nc2), cols),
  });
}
function guardStructure() {
  if (props.readonly) return false;
  if (!canChange(active.r, active.c)) {
    ElMessage.warning('当前位置不可编辑');
    return false;
  }
  return true;
}
function lineLocked(axis, at) {
  const limit = axis === 'row' ? (props.sheet.colCount || 1) : (props.sheet.rowCount || 1);
  return lineHasLockedCell(props.regions, props.sheet.name, axis, at, limit);
}
function guardLine(axis, at) {
  if (!guardStructure()) return false;
  if (!lineLocked(axis, at)) return true;
  ElMessage.warning(axis === 'row'
    ? '这一行里有不能修改的单元格，不能插入或删除整行'
    : '这一列里有不能修改的单元格，不能插入或删除整列');
  return false;
}
function insertRow() {
  if (!guardLine('row', active.r)) return;
  const at = active.r;
  insertRows(props.sheet, at, 1);
  moveRegions('row', at, 1, false);
  shiftFindRange('row', at, 1, false);
  forgetHistory();
  bump();
  clampActive();
  recalcAll();
}
function removeRow() {
  if (!guardLine('row', active.r)) return;
  if ((props.sheet.rowCount || 1) <= 1) {
    ElMessage.warning('至少保留一行');
    return;
  }
  const at = active.r;
  deleteRows(props.sheet, at, 1);
  moveRegions('row', at, 1, true);
  shiftFindRange('row', at, 1, true);
  forgetHistory();
  bump();
  clampActive();
  recalcAll();
}
function insertCol() {
  if (!guardLine('col', active.c)) return;
  const at = active.c;
  insertCols(props.sheet, at, 1);
  moveRegions('col', at, 1, false);
  shiftFindRange('col', at, 1, false);
  shiftFilters(at, 1, 0);
  forgetHistory();
  bump();
  clampActive();
  recalcAll();
}
function removeCol() {
  if (!guardLine('col', active.c)) return;
  if ((props.sheet.colCount || 1) <= 1) {
    ElMessage.warning('至少保留一列');
    return;
  }
  const at = active.c;
  deleteCols(props.sheet, at, 1);
  moveRegions('col', at, 1, true);
  shiftFindRange('col', at, 1, true);
  shiftFilters(at, -1, 1);
  forgetHistory();
  bump();
  clampActive();
  recalcAll();
}
function merge() {
  if (props.readonly) return;
  const box = rangeCount();
  if (box.r1 === box.r2 && box.c1 === box.c2) {
    ElMessage.warning('请先框选多个单元格再合并');
    return;
  }
  for (let r = box.r1; r <= box.r2; r++) {
    for (let c = box.c1; c <= box.c2; c++) {
      if (!canChange(r, c)) {
        ElMessage.warning('选区里有不能编辑的单元格');
        return;
      }
    }
  }
  mergeSelection(props.sheet, box.r1, box.c1, box.r2, box.c2);
  forgetHistory();
  bump();
  recalcAll();
}
function unmerge() {
  if (!guardStructure()) return;
  unmergeSelection(props.sheet, active.r, active.c);
  forgetHistory();
  bump();
}
function freezeAt() {
  if (props.readonly) return;
  const rows = Math.max(0, active.r - 1);
  const cols = Math.max(0, active.c - 1);
  const layout = frame.value.layout;
  const width = cols ? layout.colX[cols + 1] || 0 : 0;
  const row = rows ? layout.rowPos[rows] : null;
  const height = row ? row.y + row.h : 0;
  if (width > Math.max(160, viewSize.w - 160) || height > Math.max(80, viewSize.h - 80)) {
    ElMessage.warning('冻结区域超过当前可视范围，请改选更靠近左上角的单元格');
    return;
  }
  props.sheet.freeze = { rows, cols };
  bump();
}
function clearFreeze() {
  if (props.readonly) return;
  props.sheet.freeze = { rows: 0, cols: 0 };
  bump();
}
function setComment(text) {
  if (!canChange(active.r, active.c)) {
    ElMessage.warning('当前单元格不能编辑');
    return false;
  }
  const key = active.r + ',' + active.c;
  if (!text) delete props.sheet.comments[key];
  else props.sheet.comments[key] = text;
  bump();
  return true;
}
function commitAddressText(text) {
  if (!canChange(active.r, active.c)) {
    ElMessage.warning('当前单元格不能编辑');
    return;
  }
  if (String(text) === cellEditorText(active.r, active.c)) return;
  if (String(text).trim().startsWith('=') && !props.allowFormula) {
    ElMessage.warning('当前角色不能编辑公式');
    return;
  }
  const prev = setCellText(props.sheet, active.r, active.c, text);
  pushUndo([prev]);
  bump();
  paintAfterCalc([cellKey(active.r, active.c)]);
}

defineExpose({
  undo, redo, applyStyle, toggleBold, insertRow, removeRow, insertCol, removeCol, commitEdit,
  merge, unmerge, freezeAt, clearFreeze, setComment, commitAddressText, reveal, focusCell, seekKeyword, prepareSeek, copySelection, bump,
  selectionBox, searchRange, headerPick, hitPlace, stepFind,
});
</script>

<style scoped>
.excel-grid { position: relative; height: 100%; width: 100%; min-width: 0; min-height: 0; outline: none; background: #fff; user-select: none; overflow: hidden; }
.grid { display: grid; height: 100%; width: 100%; min-width: 0; min-height: 0; overflow: hidden; border: 1px solid #dcdfe6; }
.grid > * { min-width: 0; min-height: 0; }
.corner, .colhead, .rowhead { box-sizing: border-box; background: #f5f7fa; position: relative; overflow: hidden; border-right: 1px solid #e4e7ed; border-bottom: 1px solid #e4e7ed; }
.rowhead { border-bottom: none; }
.colhead, .rowhead, .pane { position: relative; overflow: hidden; }
.pane.main {
  overflow: auto;
  overflow-anchor: none;
  overscroll-behavior: contain;
  scrollbar-width: auto;
  scrollbar-color: #909399 #f0f2f5;
}
.pane.main::-webkit-scrollbar { width: 14px; height: 14px; }
.pane.main::-webkit-scrollbar-track { background: #f0f2f5; }
.pane.main::-webkit-scrollbar-thumb { background: #b1b3b8; border-radius: 7px; border: 3px solid #f0f2f5; }
.pane.main::-webkit-scrollbar-thumb:hover { background: #606266; }
.pane.main::-webkit-scrollbar-corner { background: #f0f2f5; }
.shift, .spacer { position: relative; height: 100%; }
:deep(.cell-layer) { position: relative; height: 100%; }
:deep(.cell) { position: absolute; box-sizing: border-box; display: flex; padding: 0 4px; overflow: hidden; line-height: 1.2; }
:deep(.cell.active) { outline: 2px solid #409eff; outline-offset: -2px; z-index: 2; }
:deep(.cell.hit) { background-color: #d9ecff !important; background-image: none !important; outline: none; z-index: 1; }
:deep(.cell.hit.active) { outline: 2px solid #409eff; outline-offset: -2px; z-index: 3; }
:deep(.txt) { overflow: hidden; text-overflow: ellipsis; width: 100%; }
:deep(.cmt) { position: absolute; top: 0; right: 0; border-top: 8px solid #8B0000; border-left: 8px solid transparent; pointer-events: none; }
:deep(.flt) { position: absolute; right: 0; bottom: 0; width: 14px; height: 12px; border: none; background: rgba(255,255,255,.85); color: #909399; cursor: pointer; padding: 0; line-height: 10px; }
:deep(.flt.on) { color: #409eff; font-weight: 700; }
.spacer { height: auto; }
.hcell { position: absolute; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #606266; box-sizing: border-box; border-right: 1px solid #e4e7ed; border-bottom: 1px solid #e4e7ed; z-index: 1; }
.hcell.col, .hcell.row { cursor: pointer; }
.hcell.row { left: 0; width: 100%; padding: 0 6px; border-right: none; line-height: 1; white-space: nowrap; font-variant-numeric: tabular-nums; font-feature-settings: "tnum"; }
.hcell.row.on { background: #EFFBF6; color: #006100; font-weight: 700; }
.sel.rowband { background: #EFFBF6; mix-blend-mode: multiply; border: 2px solid #21a366; z-index: 4; }
.hcell:hover { z-index: 3; }
.col-unhide { position: absolute; top: 0; width: 10px; height: 100%; padding: 0; border: none; background: transparent; cursor: pointer; z-index: 4; }
.col-unhide.before { left: 0; }
.col-unhide.after { right: 6px; }
.col-unhide::before { content: ''; position: absolute; top: 3px; bottom: 3px; width: 5px; border-left: 2px solid #409eff; border-right: 2px solid #409eff; }
.col-unhide.before::before { left: 0; }
.col-unhide.after::before { right: 0; }
.col-unhide.hit { top: 3px; width: auto; min-width: 16px; height: 16px; padding: 0 3px; border-radius: 2px; background: #409eff; color: #fff; font-size: 10px; line-height: 16px; }
.col-unhide.hit::before { display: none; }
.col-unhide.hit.after { right: 8px; }
.col-unhide.hit.current { background: #c45656; }
.hcell.scope-sheet { box-shadow: inset 0 -2px 0 #21a366; }
.hcell.scope-range { box-shadow: inset 0 -2px 0 #e6a23c; }
.rowhead .hcell.scope-range { box-shadow: inset -2px 0 0 #e6a23c; }
.scope-edge { position: absolute; pointer-events: none; z-index: 4; color: #21a366; }
.scope-edge:not(.v) { background: repeating-linear-gradient(90deg, currentColor 0 6px, transparent 6px 10px); }
.scope-edge.v { background: repeating-linear-gradient(180deg, currentColor 0 6px, transparent 6px 10px); }
.scope-edge.range { color: #e6a23c; }
.scope-tag { position: absolute; left: 60px; top: 2px; z-index: 8; height: 20px; padding: 0 6px; border: 1px dashed #21a366; border-radius: 2px; background: #fff; color: #21a366; font-size: 12px; line-height: 18px; pointer-events: none; }
.scope-tag.range { border-color: #e6a23c; color: #e6a23c; }
.hidden-hit { position: absolute; z-index: 6; display: flex; align-items: center; padding: 0 6px; background: #c45656; color: #fff; font-size: 12px; line-height: 1; white-space: nowrap; pointer-events: none; }
.hidden-hit.before { transform: translateX(-100%); }
.col-menu { position: fixed; z-index: 40; min-width: 128px; padding: 4px 0; background: #fff; border: 1px solid #e4e7ed; border-radius: 4px; box-shadow: 0 2px 12px rgba(0,0,0,.12); }
.col-menu button { display: block; width: 100%; padding: 6px 14px; border: none; background: transparent; text-align: left; font-size: 13px; color: #303133; cursor: pointer; }
.col-menu button:hover:not(:disabled) { background: #ecf5ff; color: #409eff; }
.col-menu button:disabled { color: #c0c4cc; cursor: not-allowed; }
.col-resizer { position: absolute; top: 0; right: 0; width: 6px; height: 100%; cursor: col-resize; z-index: 2; }
.col-resizer:hover { background: rgba(64, 158, 255, 0.55); }
:global(body.excel-col-resize),
:global(body.excel-col-resize *) { cursor: col-resize !important; }
.hcell.on { background: #d9e8fb; color: #1d4e89; }
.sel { position: absolute; background: rgba(64,158,255,.12); border: 1px solid #409eff; pointer-events: none; z-index: 3; }
.editor { position: absolute; z-index: 6; box-sizing: border-box; margin: 0; border: 2px solid #409eff; padding: 0 4px; background: #fff; color: #303133; font-family: Arial, sans-serif; font-size: 12px; outline: none; }
.note { position: fixed; z-index: 40; max-width: 320px; margin: 0; padding: 8px 10px; background: #fff8dc; border: 1px solid #e6d38a; box-shadow: 3px 3px 6px -3px rgba(0,0,0,.2); font-size: 12px; color: #303133; }
.note-body { white-space: pre-wrap; line-height: 18px; }
.note-author { white-space: pre-wrap; }
.note-value { color: #409EFF; user-select: text !important; cursor: text; }
.note-copy { display: inline-flex; vertical-align: -2px; margin-left: 4px; cursor: pointer; user-select: none; }
.filter-pop { position: fixed; z-index: 30; width: 260px; max-height: 340px; padding: 10px; background: #fff; border: 1px solid #dcdfe6; box-shadow: 0 6px 16px rgba(0,0,0,.12); display: flex; flex-direction: column; gap: 6px; }
.filter-title { font-weight: 600; font-size: 13px; }
.filter-list { overflow: auto; display: flex; flex-direction: column; }
.filter-empty { color: #909399; font-size: 12px; padding: 8px 0; }
.filter-actions { display: flex; justify-content: flex-end; gap: 8px; }
</style>
