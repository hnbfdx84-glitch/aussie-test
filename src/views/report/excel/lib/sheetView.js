import { argbToCss, cellKey, colToIndex, formatCellValue, indexToCol } from './formula.js';
import { styleOf } from './sheetModel.js';

/** 页面显示相对 Excel 的比例，只影响查看，不改变导出尺寸。 */
export const SHEET_SCALE = 0.8;
/** 页面上的单元格边框统一为纤细线，导出仍按 Excel 原线宽。 */
const FINE_BORDER = '0.5px';

export function buildLayout(sheet, options) {
  const keepHeaderRows = options && options.keepHeaderRows ? options.keepHeaderRows : 0;
  const pred = options && options.pred;
  const colX = new Float64Array(sheet.colCount + 2);
  let x = 0;
  for (let c = 1; c <= sheet.colCount; c++) {
    colX[c] = x;
    const hidden = sheet.hiddenCols && sheet.hiddenCols[c];
    x += hidden ? 0 : (sheet.colWidths[c] || sheet.defaultColWidth) * SHEET_SCALE;
  }
  colX[sheet.colCount + 1] = x;
  const rows = [];
  const rowPos = new Array(sheet.rowCount + 1);
  let y = 0;
  for (let r = 1; r <= sheet.rowCount; r++) {
    if (pred && r > keepHeaderRows && !pred(r)) continue;
    const hiddenRow = sheet.hiddenRows && sheet.hiddenRows[r];
    const h = hiddenRow ? 0 : (sheet.rowHeights[r] || sheet.defaultRowHeight) * SHEET_SCALE;
    const item = { r, y, h };
    rows.push(item);
    rowPos[r] = item;
    y += h;
  }
  return { colX, rows, rowPos, totalW: x, totalH: y };
}

export function colAt(layout, x) {
  const xs = layout.colX;
  const last = xs.length - 2;
  if (x <= 0) return 1;
  let lo = 1;
  let hi = last;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (xs[mid] <= x) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

export function rowAt(layout, y) {
  const rows = layout.rows;
  if (!rows.length) return 1;
  if (y <= 0) return rows[0].h > 0 ? rows[0].r : nearestVisibleRow(rows, 0);
  let lo = 0;
  let hi = rows.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (rows[mid].y <= y) lo = mid;
    else hi = mid - 1;
  }
  return rows[lo].h > 0 ? rows[lo].r : nearestVisibleRow(rows, lo);
}

function nearestVisibleRow(rows, index) {
  for (let i = index; i < rows.length; i++) if (rows[i].h > 0) return rows[i].r;
  for (let i = index - 1; i >= 0; i--) if (rows[i].h > 0) return rows[i].r;
  return rows[index].r;
}

function rowsOverlapping(layout, y0, y1) {
  const rows = layout.rows;
  if (!rows.length) return [];
  let lo = 0;
  let hi = rows.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (rows[mid].y + rows[mid].h <= y0) lo = mid + 1;
    else hi = mid;
  }
  const out = [];
  for (let i = lo; i < rows.length; i++) {
    if (rows[i].y >= y1) break;
    out.push(rows[i]);
  }
  return out;
}

export function cellCss(sheet, cell, extra) {
  const st = styleOf(sheet, cell, extra);
  const font = { ...(st.font || {}), ...(extra && extra.font ? extra.font : {}) };
  const dateBody = !!(extra && extra.dateBody);
  let fill = extra && extra.fill ? extra.fill : st.fill;
  if (!fill && extra && extra.markFill) fill = extra.markFill;
  const align = st.align || {};
  const border = st.border;
  const background = argbToCss(fill) || '#fff';
  const css = {
    fontFamily: font.name || 'Arial, sans-serif',
    fontSize: ((font.size || 11) * SHEET_SCALE) + 'pt',
    fontWeight: font.bold ? '700' : '400',
    fontStyle: font.italic ? 'italic' : 'normal',
    background,
    color: argbToCss(font.color) || (fill ? '#000000' : '#303133'),
    whiteSpace: align.wrap ? 'pre-wrap' : 'nowrap',
    textAlign: align.h === 'center' || (!align.h && dateBody) ? 'center' : align.h === 'right' ? 'right' : 'left',
    justifyContent: align.h === 'center' || (!align.h && dateBody) ? 'center' : align.h === 'right' ? 'flex-end' : 'flex-start',
    alignItems: align.v === 'top' ? 'flex-start' : (align.v === 'center' || align.v === 'middle' || dateBody) ? 'center' : 'flex-end',
  };
  // 条件格式里的近黑底（#000000 / #000200）在页面上与黑字叠在一起，改为灰底白字。
  if (nearBlack(css.background)) {
    css.background = '#a6a6a6';
    if (nearBlack(css.color)) css.color = '#ffffff';
  }
  const edge = border || {};
  const skuCol = extra && extra.skuCol;
  if (skuCol && extra.c === skuCol) {
    const ink = skuEdgeColor(sheet, extra.r, extra.c);
    const line = FINE_BORDER + ' solid ' + ink;
    const above = extra.r > 1 ? skuEdgeColor(sheet, extra.r - 1, extra.c) : '';
    css.borderLeft = line;
    css.borderRight = line;
    css.borderBottom = line;
    css.borderTop = above === ink ? 'none' : line;
  } else {
    css.borderRight = skuCol && extra.c + 1 === skuCol ? 'none' : fineBorder(edge.r, edge.rc);
    css.borderBottom = fineBorder(edge.b, edge.bc);
    css.borderLeft = extra && extra.gridLeft ? fineBorder(edge.l, edge.lc) : 'none';
    css.borderTop = extra && extra.r === 1 ? fineBorder(edge.t, edge.tc) : 'none';
  }
  return css;
}

function nearBlack(hex) {
  const raw = String(hex || '').replace('#', '').toLowerCase();
  const rgb = raw.length === 8 ? raw.slice(2) : raw;
  if (!/^[0-9a-f]{6}$/.test(rgb)) return false;
  const r = parseInt(rgb.slice(0, 2), 16);
  const g = parseInt(rgb.slice(2, 4), 16);
  const b = parseInt(rgb.slice(4, 6), 16);
  return r <= 2 && g <= 2 && b <= 2;
}

function fineBorder(style, color) {
  const dash = style === 'dashed' || style === 'dotted' ? style : 'solid';
  const ink = style === 'dashed' ? '#000' : (argbToCss(color) || '#c8c8c8');
  return FINE_BORDER + ' ' + dash + ' ' + ink;
}

function isSkuBlue(color) {
  const hex = String(color || '').replace('#', '').toLowerCase();
  const rgb = hex.length === 8 ? hex.slice(2) : hex;
  return rgb === '5b9bd5';
}

function skuEdgeColor(sheet, r, c) {
  const cell = sheet.cells.get(cellKey(r, c));
  const border = styleOf(sheet, cell, { r, c }).border;
  let blue = 0;
  ['l', 'r', 't', 'b'].forEach((key) => {
    if (border && border[key] && isSkuBlue(border[key + 'c'])) blue++;
  });
  return blue >= 3 ? '#5b9bd5' : '#000';
}

function cfOverlay(sheet, r, c, value) {
  const list = sheet.cfByCol && sheet.cfByCol[c];
  if (!list || !list.length) return null;
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return null;
  let hit = null;
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (r < item.r1 || r > item.r2) continue;
    if (matchOp(num, item.rule)) hit = item.rule.style;
  }
  if (!hit) return null;
  const extra = { font: {} };
  if (hit.fontColor) extra.font.color = hit.fontColor;
  if (hit.bold) extra.font.bold = true;
  if (hit.fontSize) extra.font.size = hit.fontSize;
  if (hit.fill) extra.fill = hit.fill;
  return extra;
}

function matchOp(num, rule) {
  const target = Number(rule.formula);
  const op = rule.operator;
  if (op === 'greaterThan') return num > target;
  if (op === 'greaterThanOrEqual') return num >= target;
  if (op === 'lessThan') return num < target;
  if (op === 'lessThanOrEqual') return num <= target;
  if (op === 'equal') return num === target;
  if (op === 'notEqual') return num !== target;
  if (op === 'between') {
    const b = Number(rule.formula2);
    return num >= Math.min(target, b) && num <= Math.max(target, b);
  }
  return false;
}

function mergeRect(layout, merge) {
  const top = layout.rowPos[merge.r1];
  if (!top) return null;
  let bottomY = top.y + top.h;
  for (let r = merge.r1; r <= merge.r2; r++) {
    const pos = layout.rowPos[r];
    if (pos) bottomY = pos.y + pos.h;
  }
  const left = layout.colX[merge.c1];
  const right = layout.colX[Math.min(merge.c2, layout.colX.length - 2) + 1];
  if (right == null || left == null) return null;
  return { left, top: top.y, width: Math.max(1, right - left), height: Math.max(1, bottomY - top.y) };
}

export function collectPane(sheet, layout, pane) {
  const visR = rowsOverlapping(layout, pane.y0, pane.y1);
  if (!visR.length) return [];
  const cStart = Math.max(1, colAt(layout, pane.x0));
  const cEnd = Math.min(sheet.colCount, colAt(layout, pane.x1) + 1);
  const visR1 = visR[0].r;
  const items = [];
  const emitted = new Set();
  for (let i = 0; i < visR.length; i++) {
    const row = visR[i];
    if (row.h <= 0) continue;
    const merges = (sheet.mergesByRow && sheet.mergesByRow[row.r]) || [];
    let mi = 0;
    for (let c = cStart; c <= cEnd; c++) {
      while (mi < merges.length && merges[mi].c2 < c) mi++;
      const merge = merges[mi] && merges[mi].c1 <= c ? merges[mi] : null;
      if (merge && c <= merge.c2) {
        const anchorR = Math.max(merge.r1, visR1);
        const anchorC = Math.max(merge.c1, cStart);
        if (!emitted.has(merge) && row.r === anchorR && c === anchorC) {
          emitted.add(merge);
          const rect = mergeRect(layout, merge);
          if (rect && rect.width > 0 && rect.left < pane.x1 && rect.left + rect.width > pane.x0 && rect.top < pane.y1 && rect.top + rect.height > pane.y0) {
            items.push(paintItem(sheet, merge.r1, merge.c1, rect, pane, merge));
          }
        }
        continue;
      }
      const left = layout.colX[c];
      const width = layout.colX[c + 1] - left;
      if (width <= 0) continue;
      items.push(paintItem(sheet, row.r, c, { left, top: row.y, width, height: row.h }, pane, null));
    }
  }
  return items;
}

function showsFilter(sheet, r, c, merge) {
  const ref = sheet.autoFilter;
  if (!ref) return false;
  const matched = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/i.exec(ref);
  if (!matched) return false;
  const c1 = colToIndex(matched[1]);
  const headerRow = Number(matched[2]);
  const c2 = colToIndex(matched[3]);
  if (merge) {
    return r === merge.r1 && c === merge.c1
      && headerRow >= merge.r1 && headerRow <= merge.r2
      && merge.c1 <= c2 && merge.c2 >= c1;
  }
  return r === headerRow && c >= c1 && c <= c2;
}

const fieldMetaCache = new WeakMap();

function normRole(value) {
  const raw = String(value == null ? '' : value).trim();
  const text = raw.toUpperCase();
  if (text === 'IN' || raw === '入库') return 'IN';
  if (text === 'OUT' || raw === '出库') return 'OUT';
  if (text === 'STOCK' || text === 'ST' || raw === '库存') return 'STOCK';
  return '';
}

function headerText(sheet, r, c) {
  const cell = sheet.cells.get(cellKey(r, c));
  if (!cell) return '';
  return String(formatCellValue(cell) || cell.v || '').trim();
}

const skuColumnCache = new WeakMap();

function skuColumn(sheet) {
  const cached = skuColumnCache.get(sheet);
  if (cached != null) return cached;
  let col = 0;
  const scanRows = Math.min(sheet.rowCount || 0, 8);
  for (let r = 1; r <= scanRows && !col; r++) {
    for (let c = 1; c <= sheet.colCount; c++) {
      if (headerText(sheet, r, c).replace(/\s/g, '') === '仓库SKU') {
        col = c;
        break;
      }
    }
  }
  skuColumnCache.set(sheet, col);
  return col;
}

function fieldMeta(sheet) {
  const cached = fieldMetaCache.get(sheet);
  if (cached) return cached;
  const meta = { headerRow: 0, roles: {}, look: {} };
  const scanRows = Math.min(sheet.rowCount || 0, 6);
  let best = 0;
  for (let r = 1; r <= scanRows; r++) {
    let count = 0;
    for (let c = 1; c <= sheet.colCount; c++) {
      if (normRole(headerText(sheet, r, c))) count++;
    }
    if (count > best) {
      best = count;
      meta.headerRow = r;
    }
  }
  if (best >= 2) {
    meta.labeled = {};
    let current = '';
    for (let c = 1; c <= sheet.colCount; c++) {
      const name = normRole(headerText(sheet, meta.headerRow, c));
      if (name) {
        current = name;
        meta.labeled[c] = name;
      }
      if (current) meta.roles[c] = current;
    }
    meta.look.OUT = sampleFieldLook(sheet, meta, 'OUT');
    meta.look.STOCK = sampleFieldLook(sheet, meta, 'STOCK');
  }
  fieldMetaCache.set(sheet, meta);
  return meta;
}

function sampleFieldLook(sheet, meta, role) {
  const fallback = role === 'OUT'
    ? { fill: 'FFF2F2F2', color: 'FF3F3F3F', bold: true }
    : { fill: 'FFFFC7CE', color: 'FF9C0006', bold: false };
  const lastRow = Math.min(sheet.rowCount || 0, meta.headerRow + 40);
  for (let c = 1; c <= sheet.colCount; c++) {
    if (meta.roles[c] !== role) continue;
    for (let r = meta.headerRow + 1; r <= lastRow; r++) {
      const cell = sheet.cells.get(cellKey(r, c));
      if (!cell || !cell.si) continue;
      const st = styleOf(sheet, cell);
      if (st && st.fill && st.font && st.font.color) {
        return { fill: st.fill, color: st.font.color, bold: !!st.font.bold };
      }
    }
  }
  return fallback;
}

function formulaRole(formula, roles) {
  const text = String(formula || '').replace(/^=/, '').replace(/\$/g, '').trim();
  if (!text) return '';
  if (/^IF\s*\(/i.test(text) && />\s*0/.test(text)) return 'STOCK';
  if (/^(ROUNDUP|AVERAGE)\s*\(/i.test(text)) return 'OUT';
  const ref = /^([A-Z]{1,3})\d+$/i.exec(text);
  if (ref) return roles[colToIndex(ref[1])] || '';
  if (text.includes('-')) return 'OUT';
  return '';
}

function roleOf(meta, c, cell) {
  if (cell && cell.f) {
    const fromFormula = formulaRole(cell.f, meta.roles);
    if (fromFormula) return fromFormula;
  }
  return meta.roles[c] || '';
}

function numericValue(cell) {
  if (!cell) return null;
  const value = cell.v;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value))) return Number(value);
  return null;
}

function applyFieldColor(sheet, r, c, cell, extra) {
  const meta = fieldMeta(sheet);
  if (!meta.headerRow) return;
  if (r === meta.headerRow && headerText(sheet, r, c).toUpperCase() === 'STOCK') {
    extra.fill = 'FFA6A6A6';
    extra.font = { ...(extra.font || {}), color: 'FFFFFFFF' };
    return;
  }
  const own = styleOf(sheet, cell, { r, c });
  if (own.fill || (own.font && own.font.color)) return;
  if (r === meta.headerRow && meta.roles[c] === 'IN' && !(meta.labeled && meta.labeled[c])) {
    extra.fill = 'FFC6EFCE';
    return;
  }
  if (r <= meta.headerRow) return;
  const role = roleOf(meta, c, cell);
  if (role !== 'OUT' && role !== 'STOCK') return;
  const value = numericValue(cell);
  if (role === 'STOCK' && value > 0 && (extra.fill || (extra.font && extra.font.color))) {
    if (nearBlack(argbToCss(extra.fill))) extra.fill = 'FFA6A6A6';
    extra.font = extra.font || {};
    if (!extra.font.color || nearBlack(argbToCss(extra.font.color))) extra.font.color = 'FFFFFFFF';
    extra.font.bold = true;
    return;
  }
  const look = meta.look[role];
  if (!look) return;
  extra.fill = look.fill;
  extra.font = { color: look.color, bold: !!look.bold };
}

function paintItem(sheet, r, c, rect, pane, merge) {
  const cell = sheet.cells.get(cellKey(r, c));
  const extra = cfOverlay(sheet, r, c, cell ? cell.v : null) || {};
  extra.r = r;
  extra.c = c;
  extra.skuCol = skuColumn(sheet);
  applyFieldColor(sheet, r, c, cell, extra);
  const zone = dateZone(sheet);
  if (zone.col && c >= zone.col && r > zone.row) {
    extra.dateBody = true;
    extra.gridLeft = c === 1;
    extra.gridTop = r === zone.row + 1;
  } else if (!zone.col || c < zone.col) {
    extra.sharedGrid = true;
    extra.gridLeft = c === 1;
    extra.gridTop = r === 1;
  }
  if (zone.mark && r === zone.mark.r && c >= zone.mark.c1 && c <= zone.mark.c2) extra.markFill = 'FFFFFF00';
  const comment = sheet.comments[r + ',' + c] || '';
  return {
    key: r + ':' + c,
    r,
    c,
    left: rect.left - pane.originX,
    top: rect.top - pane.originY,
    width: rect.width,
    height: rect.height,
    text: formatCellValue(cell),
    css: cellCss(sheet, cell, extra),
    comment,
    formula: cell && cell.f ? '=' + cell.f : '',
    filter: showsFilter(sheet, r, c, merge),
  };
}

const dateZoneCache = new WeakMap();

function dateZone(sheet) {
  if (dateZoneCache.has(sheet)) return dateZoneCache.get(sheet);
  const zone = { row: 0, col: 0, mark: null };
  const scanRows = Math.min(sheet.rowCount || 0, 8);
  const found = [];
  for (let r = 1; r <= scanRows; r++) {
    for (let c = 1; c <= sheet.colCount; c++) {
      const cell = sheet.cells.get(cellKey(r, c));
      if (!cell) continue;
      const text = formatCellValue(cell) || cell.v;
      const time = dateStamp(text);
      if (time == null) continue;
      found.push({ r, c, time });
    }
  }
  if (found.length) {
    zone.row = Math.min(...found.map((item) => item.r));
    zone.col = Math.min(...found.filter((item) => item.r === zone.row).map((item) => item.c));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = found.filter((item) => item.time <= today.getTime());
    const pick = due.length
      ? due.reduce((best, item) => (item.time > best.time ? item : best))
      : found.reduce((best, item) => (item.time < best.time ? item : best));
    const merge = (sheet.merges || []).find((item) => pick.r >= item.r1 && pick.r <= item.r2 && pick.c >= item.c1 && pick.c <= item.c2);
    zone.mark = merge
      ? { r: merge.r1, c1: merge.c1, c2: merge.c2 }
      : { r: pick.r, c1: pick.c, c2: pick.c };
  }
  dateZoneCache.set(sheet, zone);
  return zone;
}

function dateStamp(value) {
  const text = String(value == null ? '' : value).trim();
  let matched = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(text);
  if (matched) return new Date(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3])).getTime();
  matched = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/.exec(text);
  if (!matched) return null;
  let year = Number(matched[3]);
  if (year < 100) year += 2000;
  return new Date(year, Number(matched[1]) - 1, Number(matched[2])).getTime();
}

export function headerLabels(layout, x0, x1) {
  const cStart = Math.max(1, colAt(layout, x0));
  const last = layout.colX.length - 2;
  const cEnd = Math.min(last, colAt(layout, x1) + 1);
  const labels = [];
  for (let c = cStart; c <= cEnd; c++) {
    const left = layout.colX[c];
    const width = layout.colX[c + 1] - left;
    if (width <= 0) continue;
    labels.push({
      key: 'c' + c,
      c,
      text: indexToCol(c),
      left,
      width,
    });
  }
  return labels;
}

export function selectionRect(layout, r1, c1, r2, c2) {
  const top = Math.min(r1, r2);
  const bot = Math.max(r1, r2);
  let topRow = layout.rowPos[top];
  let botRow = layout.rowPos[bot];
  if (!topRow || !botRow) {
    for (let i = 0; i < layout.rows.length; i++) {
      const row = layout.rows[i];
      if (row.r < top || row.r > bot) continue;
      if (!topRow) topRow = row;
      botRow = row;
    }
  }
  if (!topRow || !botRow) return null;
  const left = layout.colX[Math.min(c1, c2)];
  const right = layout.colX[Math.max(c1, c2) + 1];
  return {
    left,
    top: topRow.y,
    width: right - left,
    height: botRow.y + botRow.h - topRow.y,
  };
}
