import {
  adjustFormula,
  bindWorkbook,
  cellKey,
  colToIndex,
  formatCellValue,
  indexToCol,
  invalidateDeps,
  recalcSheet,
  shiftFormulaBy,
} from './formula.js';
import { ensureIndex, ensureNums, foldSearchText, mergeSearchRows, parseTokens, querySearchIndex } from './cellSearch.js';

const MAX_ROWS = 60000;
const MAX_COLS = 9000;

export function excelWidthToPx(w) {
  const width = w == null ? 8.43 : w;
  return Math.max(24, Math.round(width * 8 + 4));
}

export function pxToExcelWidth(px) {
  return Math.max(0.5, (px - 4) / 8);
}

export function ptToPx(pt) {
  return Math.max(16, Math.round((pt == null ? 15 : pt) * 96 / 72));
}

export function pxToPt(px) {
  return Math.round((px * 72 / 96) * 100) / 100;
}

export function createEmptyWorkbook() {
  const sheet = createEmptySheet('Sheet1');
  return { sheets: [sheet] };
}

export function createEmptySheet(name) {
  const sheet = {
    name: name || 'Sheet1',
    hidden: false,
    freeze: { rows: 0, cols: 0 },
    rowCount: 40,
    colCount: 16,
    rowHeights: {},
    colWidths: {},
    hiddenCols: {},
    hiddenRows: {},
    defaultRowHeight: ptToPx(15),
    defaultColWidth: excelWidthToPx(8.43),
    merges: [],
    comments: {},
    autoFilter: '',
    cfRules: [],
    styles: [emptyStyle()],
    cells: new Map(),
  };
  prepareSheet(sheet);
  return sheet;
}

function emptyStyle() {
  return { font: {}, fill: '', align: {}, border: null };
}

export function prepareSheet(sheet) {
  if (!sheet.styles || !sheet.styles.length) sheet.styles = [emptyStyle()];
  if (!sheet.cells) sheet.cells = new Map();
  if (!(sheet.cells instanceof Map)) {
    const map = new Map();
    const raw = sheet.cells;
    if (Array.isArray(raw)) {
      for (let i = 0; i < raw.length; i++) {
        const item = raw[i];
        if (!item || !Array.isArray(item)) continue;
        if (item.length === 2 && item[1] && typeof item[1] === 'object') map.set(item[0], item[1]);
        else if (item.length === 2) map.set(item[0], { v: item[1] });
        else {
          const cell = {};
          if (item[1] != null) cell.v = item[1];
          if (item[2]) cell.f = item[2];
          if (item[3]) cell.si = item[3];
          if (item[4]) cell.nf = item[4];
          map.set(item[0], cell);
        }
      }
    } else {
      Object.keys(raw).forEach((k) => map.set(Number(k), raw[k]));
    }
    sheet.cells = map;
  }
  sheet.freeze = sheet.freeze || { rows: 0, cols: 0 };
  sheet.comments = sheet.comments || {};
  sheet.merges = sheet.merges || [];
  sheet.cfRules = sheet.cfRules || [];
  sheet.rowHeights = sheet.rowHeights || {};
  sheet.colWidths = sheet.colWidths || {};
  sheet.hiddenCols = sheet.hiddenCols || {};
  sheet.hiddenRows = sheet.hiddenRows || {};
  sheet.defaultRowHeight = sheet.defaultRowHeight || ptToPx(15);
  sheet.defaultColWidth = sheet.defaultColWidth || excelWidthToPx(8.43);

  const byRow = new Array(sheet.rowCount + 1);
  for (let r = 0; r <= sheet.rowCount; r++) byRow[r] = [];
  sheet.merges.forEach((m) => {
    m.r1 = Number(m.r1);
    m.c1 = Number(m.c1);
    m.r2 = Number(m.r2);
    m.c2 = Number(m.c2);
    for (let r = m.r1; r <= m.r2 && r <= sheet.rowCount; r++) {
      if (byRow[r]) byRow[r].push(m);
    }
  });
  byRow.forEach((list) => list.sort((a, b) => a.c1 - b.c1));
  sheet.mergesByRow = byRow;

  const byCol = new Array(sheet.colCount + 1);
  (sheet.cfRules || []).forEach((rule) => {
    (rule.ranges || []).forEach((rg) => {
      for (let c = rg.c1; c <= rg.c2 && c <= sheet.colCount; c++) {
        if (!byCol[c]) byCol[c] = [];
        byCol[c].push({ r1: rg.r1, r2: rg.r2, rule });
      }
    });
  });
  sheet.cfByCol = byCol;

  const styleMap = new Map();
  sheet.styles.forEach((st, idx) => styleMap.set(styleHash(st), idx));
  sheet.styleMap = styleMap;
  return sheet;
}

export function prepareWorkbook(workbook) {
  (workbook.sheets || []).forEach((sheet) => prepareSheet(sheet));
  bindWorkbook(workbook);
  return workbook;
}

export function stripRuntime(workbook) {
  (workbook.sheets || []).forEach((sheet) => {
    delete sheet.mergesByRow;
    delete sheet.cfByCol;
    delete sheet.styleMap;
  });
  return workbook;
}

function styleHash(st) {
  if (!st) return '';
  const f = st.font || {};
  const a = st.align || {};
  const b = st.border || {};
  return [
    f.name || '', f.size || '', f.bold ? 1 : 0, f.italic ? 1 : 0, f.underline || '', f.strike ? 1 : 0, f.color || '',
    st.fill || '',
    a.h || '', a.v || '', a.wrap ? 1 : 0,
    b.l || '', b.r || '', b.t || '', b.b || '',
    b.lc || '', b.rc || '', b.tc || '', b.bc || '',
  ].join('|');
}

export function internStyle(sheet, style) {
  const hash = styleHash(style);
  if (sheet.styleMap && sheet.styleMap.has(hash)) return sheet.styleMap.get(hash);
  const idx = sheet.styles.length;
  sheet.styles.push(style);
  if (!sheet.styleMap) sheet.styleMap = new Map();
  sheet.styleMap.set(hash, idx);
  return idx;
}

function cloneStyle(st) {
  const src = st || emptyStyle();
  return {
    font: { ...(src.font || {}) },
    fill: src.fill || '',
    align: { ...(src.align || {}) },
    border: src.border ? { ...src.border } : null,
  };
}

export function styleOf(sheet, cell, at) {
  let si = cell && cell.si;
  if (!si && at && sheet.styleGrid) {
    const index = (at.r - 1) * sheet.colCount + (at.c - 1);
    if (index >= 0 && index < sheet.styleGrid.length) si = sheet.styleGrid[index];
  }
  if (!si) return sheet.styles[0] || emptyStyle();
  return sheet.styles[si] || sheet.styles[0] || emptyStyle();
}

export function readBorder(border) {
  if (!border) return null;
  const out = {};
  let any = false;
  const sides = [['left', 'l'], ['right', 'r'], ['top', 't'], ['bottom', 'b']];
  sides.forEach(([name, key]) => {
    const side = border[name];
    if (side && side.style) {
      any = true;
      out[key] = side.style;
      const color = colorToArgb(side.color);
      if (color) out[key + 'c'] = color;
    }
  });
  return any ? out : null;
}

function readFont(font) {
  if (!font) return {};
  return {
    name: font.name || '',
    size: font.size || 0,
    bold: !!font.bold,
    italic: !!font.italic,
    underline: font.underline && font.underline !== 'none' ? (font.underline === true ? 'single' : font.underline) : '',
    strike: !!font.strike,
    color: colorToArgb(font.color),
  };
}

function readAlign(alignment) {
  if (!alignment) return {};
  return {
    h: alignment.horizontal || '',
    v: alignment.vertical || '',
    wrap: !!alignment.wrapText,
  };
}

function readFill(fill) {
  if (!fill || !fill.pattern || fill.pattern === 'none') return '';
  return colorToArgb(fill.fgColor) || colorToArgb(fill.bgColor);
}

const OFFICE_THEME = ['FFFFFF', '000000', 'E7E6E6', '44546A', '5B9BD5', 'ED7D31', 'A9D08E', 'FFC000', '5B9BD5', '70AD47', '0563C1', '954F72'];
const INDEXED = [
  '000000', 'FFFFFF', 'FF0000', '00FF00', '0000FF', 'FFFF00', 'FF00FF', '00FFFF',
  '000000', 'FFFFFF', 'FF0000', '00FF00', '0000FF', 'FFFF00', 'FF00FF', '00FFFF',
  '800000', '008000', '000080', '808000', '800080', '008080', 'C0C0C0', '808080',
  '9999FF', '993366', 'FFFFCC', 'CCFFFF', '660066', 'FF8080', '0066CC', 'CCCCFF',
  '000080', 'FF00FF', 'FFFF00', '00FFFF', '800080', '800000', '008080', '0000FF',
  '00CCFF', 'CCFFFF', 'CCFFCC', 'FFFF99', '99CCFF', 'FF99CC', 'CC99FF', 'FFCC99',
  '3366FF', '33CCCC', '99CC00', 'FFCC00', 'FF9900', 'FF6600', '666699', '969696',
  '003366', '339966', '003300', '333300', '993300', '993366', '333399', '333333',
];
let themePalette = OFFICE_THEME;

function colorToArgb(color) {
  if (!color) return '';
  const argb = color.argb ? String(color.argb).replace('#', '') : '';
  if (argb.length === 8 && argb.slice(0, 2).toUpperCase() !== '00') return argb.toUpperCase();
  if (argb.length === 6) return 'FF' + argb.toUpperCase();
  let rgb = '';
  if (color.theme != null && themePalette[Number(color.theme)]) rgb = themePalette[Number(color.theme)];
  else if (color.indexed != null && color.indexed >= 0 && color.indexed < INDEXED.length) rgb = INDEXED[color.indexed];
  if (!rgb) return '';
  if (color.tint) rgb = applyTint(rgb, Number(color.tint));
  return 'FF' + rgb.toUpperCase();
}

function applyTint(hex, tint) {
  const n = Number(tint);
  if (!n) return hex;
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(rgb[0], rgb[1], rgb[2]);
  const min = Math.min(rgb[0], rgb[1], rgb[2]);
  let h = 0;
  let sat = 0;
  let lum = (max + min) / 2;
  const span = max - min;
  if (span) {
    sat = lum > 0.5 ? span / (2 - max - min) : span / (max + min);
    if (max === rgb[0]) h = (rgb[1] - rgb[2]) / span + (rgb[1] < rgb[2] ? 6 : 0);
    else if (max === rgb[1]) h = (rgb[2] - rgb[0]) / span + 2;
    else h = (rgb[0] - rgb[1]) / span + 4;
    h /= 6;
  }
  lum = n < 0 ? lum * (1 + n) : 1 - (1 - lum) * (1 - n);
  const hue = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  let out = [lum, lum, lum];
  if (sat) {
    const q = lum < 0.5 ? lum * (1 + sat) : lum + sat - lum * sat;
    const p = 2 * lum - q;
    out = [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)];
  }
  return out.map((channel) => Math.round(Math.max(0, Math.min(1, channel)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function themeFromXml(xml) {
  if (!xml) return OFFICE_THEME.slice();
  const scheme = xml.match(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/);
  if (!scheme) return OFFICE_THEME.slice();
  // 单元格 theme 下标：0=lt1 白，1=dk1 黑，2=lt2，3=dk2，其后为强调色。
  const order = ['lt1', 'dk1', 'lt2', 'dk2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'];
  return order.map((name, index) => {
    const block = scheme[0].match(new RegExp('<a:' + name + '>[\\s\\S]*?</a:' + name + '>'));
    const srgb = block && block[0].match(/srgbClr[^>]*val="([0-9A-Fa-f]{6})"/i);
    const last = block && block[0].match(/lastClr="([0-9A-Fa-f]{6})"/i);
    return ((srgb && srgb[1]) || (last && last[1]) || OFFICE_THEME[index]).toUpperCase();
  });
}

function clockText(d, utc) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '';
  const year = utc ? d.getUTCFullYear() : d.getFullYear();
  const month = String((utc ? d.getUTCMonth() : d.getMonth()) + 1).padStart(2, '0');
  const day = String(utc ? d.getUTCDate() : d.getDate()).padStart(2, '0');
  const hour = utc ? d.getUTCHours() : d.getHours();
  const minute = utc ? d.getUTCMinutes() : d.getMinutes();
  const second = utc ? d.getUTCSeconds() : d.getSeconds();
  const date = `${year}-${month}-${day}`;
  if (!hour && !minute && !second) return date;
  return `${date} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
}

function localDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return clockText(d, false);
}

function excelWallClock(value) {
  const d = value instanceof Date ? value : new Date(value);
  return clockText(d, true);
}

function noteText(note) {
  if (!note) return '';
  if (typeof note === 'string') return note;
  if (Array.isArray(note.texts)) return note.texts.map((t) => t.text || '').join('');
  return '';
}

function parseRef(ref) {
  const m = /^([A-Za-z]{1,3})(\d+)(?::([A-Za-z]{1,3})(\d+))?$/.exec(String(ref).trim());
  if (!m) return null;
  const c1 = colToIndex(m[1]);
  const r1 = Number(m[2]);
  const c2 = m[3] ? colToIndex(m[3]) : c1;
  const r2 = m[4] ? Number(m[4]) : r1;
  return {
    r1: Math.min(r1, r2),
    c1: Math.min(c1, c2),
    r2: Math.max(r1, r2),
    c2: Math.max(c1, c2),
  };
}

function readAutoFilter(ws) {
  const filter = ws.autoFilter;
  if (!filter) return '';
  if (typeof filter === 'string') return filter;
  return filter.ref || '';
}

function readCfStyle(style) {
  if (!style) return {};
  const font = style.font || {};
  const fill = style.fill || {};
  return {
    fontColor: colorToArgb(font.color),
    bold: !!font.bold,
    fontSize: font.size || 0,
    fill: colorToArgb(fill.fgColor) || colorToArgb(fill.bgColor),
  };
}

export function xlsxKind(buffer) {
  const bytes = new Uint8Array(buffer.slice(0, 8));
  if (bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b) return 'xlsx';
  if (bytes.length >= 4 && bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) return 'xls';
  return '';
}

function findZip(zip, path) {
  const direct = zip.file(path);
  if (direct && !direct.dir) return direct;
  const lower = path.toLowerCase();
  let found = null;
  zip.forEach((filePath, entry) => {
    if (!entry.dir && filePath.toLowerCase() === lower) found = entry;
  });
  return found;
}

function xmlAttr(tag, name) {
  const re = new RegExp('(?:^|[\\s])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i');
  const matched = re.exec(tag);
  return matched ? (matched[1] != null ? matched[1] : matched[2]) : '';
}

function decodeXml(text) {
  return String(text || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function sheetEntries(workbookXml) {
  const tags = workbookXml.match(/<(?:[\w.-]+:)?sheet\b[^>]*>/gi) || [];
  return tags.map((tag) => ({
    tag: tag.replace(/\/?>$/, '/>'),
    name: decodeXml(xmlAttr(tag, 'name')).trim(),
    id: xmlAttr(tag, 'r:id') || xmlAttr(tag, 'id'),
  })).filter((item) => item.id);
}

function worksheetPath(target) {
  let path = String(target || '').replace(/\\/g, '/').replace(/^\/+/, '');
  if (path.startsWith('./')) path = path.slice(2);
  if (!/^xl\//i.test(path)) path = 'xl/' + path;
  return path.replace(/^xl\/xl\//i, 'xl/');
}

async function openXlsx(buffer) {
  const JSZip = (await import('jszip')).default;
  let zip;
  try {
    zip = await JSZip.loadAsync(buffer);
  } catch (e) {
    throw new Error('不是有效的 xlsx 文件');
  }
  const workbookFile = findZip(zip, 'xl/workbook.xml');
  const relsFile = findZip(zip, 'xl/_rels/workbook.xml.rels');
  if (!workbookFile || !relsFile) throw new Error('不是有效的 xlsx 文件');
  const workbookXml = await workbookFile.async('string');
  const relsXml = await relsFile.async('string');
  const entries = sheetEntries(workbookXml);
  const relMatch = relsXml.match(/<Relationship\b[^>]*>(?:<\/Relationship>)?/gi) || [];
  const sheets = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const rel = relMatch.find((tag) => xmlAttr(tag, 'Id') === entry.id);
    const target = rel && xmlAttr(rel, 'Target');
    const path = worksheetPath(target);
    if (!/^xl\/worksheets\//i.test(path)) continue;
    const sheetFile = findZip(zip, path);
    sheets.push({
      name: entry.name || ('Sheet' + (sheets.length + 1)),
      xml: sheetFile ? await sheetFile.async('string') : '',
    });
  }
  if (!sheets.length) throw new Error('工作簿中没有可解析的工作表');
  const themeFile = findZip(zip, 'xl/theme/theme1.xml');
  const [themeXml, shared] = await Promise.all([
    themeFile ? themeFile.async('string') : Promise.resolve(''),
    readSharedStrings(zip),
  ]);
  return { buffer, themeXml, shared, sheets, zip, relsFile, relsXml };
}

export async function parseExcelBuffer(buffer) {
  const kind = xlsxKind(buffer);
  if (kind === 'xls') return parseXlsBuffer(buffer);
  if (kind !== 'xlsx') throw new Error('只支持 Excel 格式（.xls、.xlsx）');
  const opened = await openXlsx(buffer);
  themePalette = themeFromXml(opened.themeXml);
  const wb = await loadWorkbook(opened);
  const errors = [];
  const sheets = [];
  const used = new Set();
  const take = (ws, xml) => {
    if (!ws || used.has(ws)) return;
    used.add(ws);
    try {
      const sheet = parseWorksheet(ws, errors);
      if (xml) recoverMissingValuesFromXml(xml, opened.shared, sheet, ws);
      sheets.push(sheet);
    } catch (e) {
      errors.push({ sheet: ws.name, address: '', message: e.message || '工作表解析失败' });
    }
  };
  opened.sheets.forEach((item) => {
    const key = String(item.name || '').trim().toLowerCase();
    const picked = wb.worksheets.find((ws) => String(ws.name || '').trim().toLowerCase() === key && !used.has(ws));
    take(picked, item.xml);
  });
  wb.worksheets.forEach((ws) => take(ws, ''));
  if (!sheets.length) throw new Error('未解析到工作表');
  const workbook = { sheets };
  prepareWorkbook(workbook);
  return { workbook, errors };
}

async function loadWorkbook(opened) {
  const ExcelJS = (await import('exceljs')).default;
  const load = async (buf) => {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf);
    return wb;
  };
  try {
    return await load(opened.buffer);
  } catch (e) {
    const calc = findZip(opened.zip, 'xl/calcChain.xml');
    if (!calc) throw new Error('不是有效的 xlsx 文件');
    opened.zip.remove(calc.name);
    const nextRels = opened.relsXml.replace(/<Relationship\b[^>]*>(?:<\/Relationship>)?/gi, (tag) => {
      if (/\/calcChain$/i.test(xmlAttr(tag, 'Type'))) return '';
      return tag;
    });
    opened.zip.file(opened.relsFile.name, nextRels);
    try {
      return await load(await opened.zip.generateAsync({ type: 'arraybuffer' }));
    } catch (err) {
      throw new Error('不是有效的 xlsx 文件');
    }
  }
}

async function parseXlsBuffer(buffer) {
  const loaded = await import('xlsx');
  const XLSX = loaded.read ? loaded : loaded.default;
  let book;
  try {
    book = XLSX.read(new Uint8Array(buffer), {
      type: 'array',
      cellDates: true,
      cellNF: true,
      cellFormula: true,
      cellStyles: true,
    });
  } catch (e) {
    throw new Error('不是有效的 Excel 文件');
  }
  const names = book.SheetNames || [];
  const errors = [];
  const sheets = [];
  names.forEach((name) => {
    if (!name || !book.Sheets[name]) return;
    try {
      sheets.push(sheetFromXls(XLSX, book.Sheets[name], name, errors));
    } catch (e) {
      errors.push({ sheet: name, address: '', message: e.message || '工作表解析失败' });
    }
  });
  if (!sheets.length) throw new Error('未解析到工作表');
  const workbook = { sheets };
  prepareWorkbook(workbook);
  return { workbook, errors };
}

function sheetFromXls(XLSX, ws, name, errors) {
  const range = ws['!ref'] ? XLSX.utils.decode_range(ws['!ref']) : { s: { r: 0, c: 0 }, e: { r: 0, c: 0 } };
  const rowCount = Math.min(Math.max(range.e.r + 1, 1), MAX_ROWS);
  const colCount = Math.min(Math.max(range.e.c + 1, 1), MAX_COLS);
  if (range.e.r + 1 > MAX_ROWS || range.e.c + 1 > MAX_COLS) {
    errors.push({ sheet: name, address: '', message: `表格超过前端上限 ${MAX_ROWS} 行 × ${MAX_COLS} 列，已截断` });
  }
  const freeze = ws['!freeze'] || {};
  const sheet = {
    name,
    hidden: false,
    freeze: {
      rows: Number(freeze.ySplit || 0),
      cols: Number(freeze.xSplit || 0),
    },
    rowCount,
    colCount,
    rowHeights: {},
    colWidths: {},
    hiddenCols: {},
    hiddenRows: {},
    defaultRowHeight: ptToPx(15),
    defaultColWidth: excelWidthToPx(8.43),
    merges: [],
    comments: {},
    autoFilter: ws['!autofilter'] && ws['!autofilter'].ref ? ws['!autofilter'].ref : '',
    cfRules: [],
    styles: [emptyStyle()],
    cells: new Map(),
  };
  const styleMap = new Map();
  styleMap.set(styleHash(sheet.styles[0]), 0);
  sheet.styleMap = styleMap;
  (ws['!cols'] || []).forEach((col, index) => {
    if (!col || index + 1 > colCount) return;
    const px = col.wpx || (col.wch ? col.wch * 8 + 4 : 0) || (col.width ? col.width * 8 + 4 : 0);
    if (px) sheet.colWidths[index + 1] = Math.max(24, Math.round(px));
    if (col.hidden) sheet.hiddenCols[index + 1] = true;
  });
  (ws['!rows'] || []).forEach((row, index) => {
    if (!row || index + 1 > rowCount) return;
    if (row.hidden) sheet.hiddenRows[index + 1] = true;
    const px = row.hpx || (row.hpt ? row.hpt * 96 / 72 : 0);
    if (px) sheet.rowHeights[index + 1] = Math.max(16, Math.round(px));
  });
  (ws['!merges'] || []).forEach((merge) => {
    const r1 = merge.s.r + 1;
    const c1 = merge.s.c + 1;
    if (r1 > rowCount || c1 > colCount) return;
    sheet.merges.push({
      r1,
      c1,
      r2: Math.min(merge.e.r + 1, rowCount),
      c2: Math.min(merge.e.c + 1, colCount),
    });
  });
  for (let r = range.s.r; r <= range.e.r && r < MAX_ROWS; r++) {
    for (let c = range.s.c; c <= range.e.c && c < MAX_COLS; c++) {
      const cell = ws[XLSX.utils.encode_cell({ r, c })];
      if (!cell) continue;
      const stored = {};
      if (cell.f) stored.f = String(cell.f).replace(/^=/, '');
      const plain = xlsCellValue(cell);
      if (plain != null && plain !== '') stored.v = plain;
      else if (!stored.f && plain === 0) stored.v = 0;
      if (cell.z && cell.z !== 'General') stored.nf = cell.z;
      const style = xlsCellStyle(cell);
      if (style) stored.si = internStyle(sheet, style);
      const comment = xlsComment(cell);
      if (comment) sheet.comments[(r + 1) + ',' + (c + 1)] = comment;
      if (stored.f || stored.v != null || stored.si || stored.nf) sheet.cells.set(cellKey(r + 1, c + 1), stored);
    }
  }
  return sheet;
}

function xlsCellValue(cell) {
  const value = cell.v;
  if (value instanceof Date) return localDate(value);
  if (cell.t === 'b') return value ? 'TRUE' : 'FALSE';
  if (cell.t === 'e') return cell.w || value || '';
  if (value == null) return null;
  if (typeof value === 'number' || typeof value === 'string') return value;
  return String(value);
}

function xlsComment(cell) {
  const notes = cell.c;
  if (!Array.isArray(notes) || !notes.length) return '';
  return notes.map((item) => item.t || item.h || '').filter(Boolean).join('\n').trim();
}

function xlsRgb(color) {
  if (!color) return '';
  const rgb = String(color.rgb || color.theme || '').replace('#', '');
  if (!/^[0-9A-Fa-f]{6}([0-9A-Fa-f]{2})?$/.test(rgb)) return '';
  return ('FF' + rgb).slice(-8);
}

function xlsCellStyle(cell) {
  const raw = cell.s;
  if (!raw || typeof raw !== 'object') return null;
  const font = {};
  if (raw.font) {
    if (raw.font.bold) font.bold = true;
    if (raw.font.italic) font.italic = true;
    if (raw.font.name) font.name = raw.font.name;
    if (raw.font.sz) font.size = raw.font.sz;
    const color = xlsRgb(raw.font.color);
    if (color) font.color = color;
  }
  const fill = raw.patternType && raw.patternType !== 'none' ? xlsRgb(raw.fgColor) : '';
  const align = {};
  if (raw.alignment) {
    if (raw.alignment.horizontal) align.h = raw.alignment.horizontal;
    if (raw.alignment.vertical) align.v = raw.alignment.vertical;
    if (raw.alignment.wrapText) align.wrap = true;
  }
  const hasFont = font.bold || font.italic || font.color || font.size || font.name;
  if (!hasFont && !fill && !align.h && !align.v && !align.wrap) return null;
  return { font, fill: fill || '', align, border: null };
}

function parseWorksheet(ws, errors) {
  const rowCount = Math.min(ws.rowCount || 1, MAX_ROWS);
  const colCount = Math.min(ws.columnCount || 1, MAX_COLS);
  if ((ws.rowCount || 0) > MAX_ROWS || (ws.columnCount || 0) > MAX_COLS) {
    errors.push({
      sheet: ws.name,
      address: '',
      message: `表格超过前端上限 ${MAX_ROWS} 行 × ${MAX_COLS} 列，已截断`,
    });
  }
  const view = (ws.views && ws.views[0]) || {};
  const sheet = {
    name: ws.name,
    hidden: ws.state === 'hidden' || ws.state === 'veryHidden',
    freeze: {
      rows: view.state === 'frozen' ? Number(view.ySplit || 0) : 0,
      cols: view.state === 'frozen' ? Number(view.xSplit || 0) : 0,
    },
    rowCount: Math.max(rowCount, 1),
    colCount: Math.max(colCount, 1),
    rowHeights: {},
    colWidths: {},
    hiddenCols: {},
    hiddenRows: {},
    defaultRowHeight: ptToPx(ws.properties && ws.properties.defaultRowHeight),
    defaultColWidth: excelWidthToPx(ws.properties && ws.properties.defaultColWidth),
    merges: [],
    comments: {},
    autoFilter: readAutoFilter(ws),
    cfRules: [],
    styles: [emptyStyle()],
    cells: new Map(),
  };
  const styleMap = new Map();
  styleMap.set(styleHash(sheet.styles[0]), 0);
  sheet.styleMap = styleMap;

  for (let c = 1; c <= sheet.colCount; c++) {
    const column = ws.getColumn(c);
    if (column.width) sheet.colWidths[c] = excelWidthToPx(column.width);
    if (column.hidden) sheet.hiddenCols[c] = true;
  }
  for (let r = 1; r <= sheet.rowCount; r++) {
    const row = ws.getRow(r);
    if (row.hidden) sheet.hiddenRows[r] = true;
    const height = row.height;
    if (height) sheet.rowHeights[r] = ptToPx(height);
  }

  const mergeSource = (ws.model && ws.model.merges) || Object.keys(ws._merges || {});
  mergeSource.forEach((ref) => {
    const rg = parseRef(ref);
    if (!rg) return;
    if (rg.r1 > sheet.rowCount || rg.c1 > sheet.colCount) return;
    rg.r2 = Math.min(rg.r2, sheet.rowCount);
    rg.c2 = Math.min(rg.c2, sheet.colCount);
    sheet.merges.push(rg);
  });

  const masters = new Map();
  ws.eachRow({ includeEmpty: false }, (row) => {
    if (row.number > sheet.rowCount) return;
    row.eachCell({ includeEmpty: false }, (cell) => {
      if (cell.col > sheet.colCount) return;
      const value = cell.value;
      const model = cell.model || {};
      const formula = (value && typeof value === 'object' && value.formula) || cell.formula || model.formula;
      if (formula) masters.set(cell.address, { formula: String(formula), row: cell.row, col: cell.col });
    });
  });

  ws.eachRow({ includeEmpty: false }, (row) => {
    if (row.number > sheet.rowCount) return;
    row.eachCell({ includeEmpty: false }, (cell) => {
      if (cell.col > sheet.colCount) return;
      try {
        readCell(sheet, cell, masters);
      } catch (e) {
        if (errors.length < 30) {
          errors.push({ sheet: ws.name, address: cell.address, message: e.message || '单元格解析失败' });
        }
      }
    });
  });

  const cfList = ws.conditionalFormattings || (ws.model && ws.model.conditionalFormattings) || [];
  cfList.forEach((item) => {
    const ranges = [];
    String(item.ref || '').split(/\s+/).forEach((part) => {
      const rg = parseRef(part);
      if (rg) ranges.push(rg);
    });
    (item.rules || []).forEach((rule) => {
      if (!ranges.length) return;
      sheet.cfRules.push({
        operator: rule.operator || 'greaterThan',
        formula: Array.isArray(rule.formulae) ? String(rule.formulae[0] ?? '0') : '0',
        formula2: Array.isArray(rule.formulae) ? String(rule.formulae[1] ?? '') : '',
        style: readCfStyle(rule.style),
        ranges,
      });
    });
  });
  return sheet;
}

function styleParts(cell) {
  const font = readFont(cell && cell.font);
  const fill = readFill(cell && cell.fill);
  const align = readAlign(cell && cell.alignment);
  const border = readBorder(cell && cell.border);
  const hasStyle = !!(font.name || font.size || font.bold || font.italic || font.underline || font.strike || font.color || fill || align.h || align.v || align.wrap || border);
  return hasStyle ? { font, fill, align, border } : null;
}

function recoverMissingValuesFromXml(xml, shared, sheet, ws) {
  if (!xml) return;
  const strings = shared || [];
  let maxR = sheet.rowCount || 1;
  let maxC = sheet.colCount || 1;
  let rows = maxR;
  let cols = maxC;
  let grid = ws ? new Uint16Array(rows * cols) : null;
  let used = false;
  const styleIds = new Map();
  const ensureGrid = (r, c) => {
    if (!grid || (r <= rows && c <= cols)) return;
    const nextRows = Math.max(rows, r);
    const nextCols = Math.max(cols, c);
    const next = new Uint16Array(nextRows * nextCols);
    for (let rr = 0; rr < rows; rr++) next.set(grid.subarray(rr * cols, rr * cols + cols), rr * nextCols);
    grid = next;
    rows = nextRows;
    cols = nextCols;
  };
  const styleIndex = (addr, xlsxId) => {
    if (!ws || !xlsxId) return 0;
    if (!styleIds.has(xlsxId)) {
      const sample = ws.getCell(indexToCol(addr.c) + addr.r);
      const parts = styleParts(sample);
      styleIds.set(xlsxId, parts ? internStyle(sheet, parts) : 0);
    }
    return styleIds.get(xlsxId);
  };
  let i = 0;
  while (i < xml.length) {
    const start = xml.indexOf('<c', i);
    if (start < 0) break;
    const mark = xml.charCodeAt(start + 2);
    if (mark !== 32 && mark !== 62 && mark !== 47) {
      i = start + 2;
      continue;
    }
    const openEnd = xml.indexOf('>', start);
    if (openEnd < 0) break;
    const open = xml.slice(start, openEnd + 1);
    const selfClose = open.charCodeAt(open.length - 2) === 47;
    let close = openEnd;
    if (!selfClose) {
      close = xml.indexOf('</c>', openEnd);
      if (close < 0) break;
    }
    i = selfClose ? openEnd + 1 : close + 4;
    const addr = decodeAddress((/r="([^"]+)"/i.exec(open) || [])[1]);
    if (!addr || addr.r > MAX_ROWS || addr.c > MAX_COLS || addr.r < 1 || addr.c < 1) continue;
    if (addr.r > maxR) maxR = addr.r;
    if (addr.c > maxC) maxC = addr.c;
    const styleAttr = (/\ss="(\d+)"/i.exec(open) || [])[1];
    if (grid && styleAttr != null) {
      ensureGrid(addr.r, addr.c);
      const si = styleIndex(addr, Number(styleAttr));
      if (si) {
        grid[(addr.r - 1) * cols + (addr.c - 1)] = si;
        used = true;
      }
    }
    const key = cellKey(addr.r, addr.c);
    const current = sheet.cells.get(key);
    if (current && current.v != null && current.v !== '') continue;
    const body = selfClose ? '' : xml.slice(openEnd + 1, close);
    const kind = ((/t="([^"]+)"/i.exec(open) || [])[1] || 'n').toLowerCase();
    const value = cellValueFromXml(body, kind, strings);
    if (value == null || value === '') continue;
    if (addr.r > maxR) maxR = addr.r;
    if (addr.c > maxC) maxC = addr.c;
    if (!current) sheet.cells.set(key, { v: value });
    else current.v = value;
  }
  sheet.rowCount = Math.min(Math.max(sheet.rowCount || 1, maxR), MAX_ROWS);
  sheet.colCount = Math.min(Math.max(sheet.colCount || 1, maxC), MAX_COLS);
  if (used && grid) {
    if (rows !== sheet.rowCount || cols !== sheet.colCount) {
      const fitted = new Uint16Array(sheet.rowCount * sheet.colCount);
      const copyRows = Math.min(rows, sheet.rowCount);
      const copyCols = Math.min(cols, sheet.colCount);
      for (let rr = 0; rr < copyRows; rr++) {
        fitted.set(grid.subarray(rr * cols, rr * cols + copyCols), rr * sheet.colCount);
      }
      grid = fitted;
    }
    sheet.styleGrid = grid;
  }
}

async function readSharedStrings(zip) {
  const file = findZip(zip, 'xl/sharedStrings.xml');
  if (!file) return [];
  const xml = await file.async('string');
  const items = [];
  const re = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
  let matched;
  while ((matched = re.exec(xml))) {
    const texts = [];
    const textRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let text;
    while ((text = textRe.exec(matched[1]))) texts.push(decodeXml(text[1]));
    items.push(texts.join(''));
  }
  return items;
}

function cellValueFromXml(body, kind, shared) {
  if (kind === 'inlinestr') {
    const texts = [];
    const textRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let text;
    while ((text = textRe.exec(body))) texts.push(decodeXml(text[1]));
    return texts.join('');
  }
  const raw = (/<v[^>]*>([\s\S]*?)<\/v>/i.exec(body) || [])[1];
  if (raw == null) return null;
  const text = decodeXml(raw);
  if (kind === 's') return shared[Number(text)] == null ? '' : shared[Number(text)];
  if (kind === 'b') return text === '1' || text.toLowerCase() === 'true';
  if (kind === 'str' || kind === 'e') return text;
  const num = Number(text);
  return text !== '' && Number.isFinite(num) ? num : text;
}

function decodeAddress(addr) {
  const matched = /^([A-Z]+)(\d+)$/i.exec(addr || '');
  if (!matched) return null;
  return { c: colToIndex(matched[1]), r: Number(matched[2]) };
}

function formulaTextOf(cell, value, masters) {
  const model = cell.model || {};
  const shared = (value && value.sharedFormula) || model.sharedFormula;
  if (typeof shared === 'string' && shared) {
    const master = masters.get(shared);
    if (master) return shiftFormulaBy(master.formula, cell.row - master.row, cell.col - master.col);
  }
  const own = (value && value.formula) || cell.formula || model.formula;
  return own ? String(own) : '';
}

function cachedResult(value) {
  if (!value || typeof value !== 'object' || !Object.prototype.hasOwnProperty.call(value, 'result')) return undefined;
  if (value.result instanceof Date) return excelWallClock(value.result);
  if (value.result == null || typeof value.result === 'object') return undefined;
  return value.result;
}

function readCell(sheet, cell, masters) {
  const value = cell.value;
  const note = noteText(cell.note).trim();
  let formula = formulaTextOf(cell, value, masters);
  let plain = null;
  let numFmt = cell.numFmt && cell.numFmt !== 'General' ? cell.numFmt : '';
  const cached = cachedResult(value);

  if (formula) {
    if (cached !== undefined) plain = cached;
  } else if (value instanceof Date) {
    plain = excelWallClock(value);
  } else if (value && typeof value === 'object') {
    if (Array.isArray(value.richText)) {
      plain = value.richText.map((t) => t.text || '').join('');
    } else if (value.text) {
      plain = value.text;
    } else if (cached !== undefined) {
      plain = cached;
    }
  } else if (value != null) {
    plain = value;
  }

  const parts = styleParts(cell);
  if (plain == null && !formula && !note && !parts && !numFmt) return;

  const stored = {};
  if (formula) stored.f = String(formula).replace(/^=/, '');
  if (plain != null && plain !== '') stored.v = plain;
  else if (!formula && plain === 0) stored.v = 0;
  if (numFmt) stored.nf = numFmt;
  if (parts) stored.si = internStyle(sheet, parts);
  if (note) sheet.comments[cell.row + ',' + cell.col] = note;
  if (stored.f || stored.v != null || stored.si || stored.nf) {
    sheet.cells.set(cellKey(cell.row, cell.col), stored);
  }
}

export function addressOf(r, c) {
  return indexToCol(c) + r;
}

export function cloneCell(cell) {
  if (!cell) return null;
  const next = {};
  if (cell.v != null) next.v = cell.v;
  if (cell.f) next.f = cell.f;
  if (cell.si) next.si = cell.si;
  if (cell.nf) next.nf = cell.nf;
  if (cell.styled) next.styled = true;
  return next;
}

export function markSheetEdit(sheet, key) {
  if (!sheet || key == null) return;
  if (!sheet.edits) sheet.edits = new Set();
  sheet.edits.add(key);
}

function shiftStyleGrid(sheet, axis, at, delta, deleteCount) {
  const grid = sheet.styleGrid;
  const cols = sheet.colCount || 0;
  if (!grid || !cols) return;
  const rows = Math.floor(grid.length / cols);
  const removed = deleteCount || 0;
  const start = Math.max(0, at - 1);
  if (axis === 'row') {
    const nextRows = Math.max(0, rows - removed + (removed ? 0 : delta));
    const next = new Uint16Array(nextRows * cols);
    if (removed) {
      if (start > 0) next.set(grid.subarray(0, start * cols));
      const tail = (start + removed) * cols;
      if (tail < grid.length) next.set(grid.subarray(tail), Math.min(start, nextRows) * cols);
    } else if (delta) {
      if (start > 0) next.set(grid.subarray(0, start * cols));
      next.set(grid.subarray(start * cols), (start + delta) * cols);
    }
    sheet.styleGrid = next;
    return;
  }
  const nextCols = Math.max(1, cols - removed + (removed ? 0 : delta));
  const next = new Uint16Array(rows * nextCols);
  for (let r = 0; r < rows; r++) {
    const src = r * cols;
    const dst = r * nextCols;
    if (removed) {
      if (start > 0) next.set(grid.subarray(src, src + Math.min(start, cols)), dst);
      const tail = src + start + removed;
      const keep = cols - start - removed;
      if (keep > 0) next.set(grid.subarray(tail, tail + keep), dst + start);
    } else if (delta) {
      if (start > 0) next.set(grid.subarray(src, src + Math.min(start, cols)), dst);
      next.set(grid.subarray(src + start, src + cols), dst + start + delta);
    }
  }
  sheet.styleGrid = next;
}

export function putCell(sheet, r, c, cell) {
  const k = cellKey(r, c);
  if (!cell || (cell.v == null && !cell.f && !cell.si && !cell.nf)) {
    sheet.cells.delete(k);
    return;
  }
  sheet.cells.set(k, cell);
}

export function setCellText(sheet, r, c, text) {
  const prev = cloneCell(sheet.cells.get(cellKey(r, c)));
  const old = sheet.cells.get(cellKey(r, c));
  const cell = {
    si: old && old.si ? old.si : 0,
    nf: old && old.nf ? old.nf : undefined,
  };
  const raw = text == null ? '' : String(text);
  if (raw.trim() === '') {
    cell.v = null;
    delete cell.f;
  } else if (raw.trim().startsWith('=')) {
    cell.f = raw.trim().slice(1);
    cell.v = null;
  } else if (/^-?\d+(\.\d+)?$/.test(raw.trim())) {
    delete cell.f;
    cell.v = Number(raw.trim());
  } else {
    delete cell.f;
    cell.v = raw;
  }
  if (!cell.nf) delete cell.nf;
  if (!cell.si) delete cell.si;
  putCell(sheet, r, c, cell.v == null && !cell.f && !cell.si && !cell.nf ? null : cell);
  markSheetEdit(sheet, cellKey(r, c));
  return { k: cellKey(r, c), prev };
}

export function applyStylePatch(sheet, r, c, patch) {
  const prev = cloneCell(sheet.cells.get(cellKey(r, c)));
  const old = sheet.cells.get(cellKey(r, c)) || {};
  const base = cloneStyle(styleOf(sheet, old, { r, c }));
  if (patch.font) base.font = { ...base.font, ...patch.font };
  if (patch.fill != null) base.fill = patch.fill;
  if (patch.align) base.align = { ...base.align, ...patch.align };
  if (patch.border) base.border = patch.border;
  const cell = cloneCell(old) || {};
  cell.si = internStyle(sheet, base);
  cell.styled = true;
  if (cell.v == null && !cell.f && !cell.nf && !cell.si) {
    putCell(sheet, r, c, null);
  } else {
    putCell(sheet, r, c, cell);
  }
  markSheetEdit(sheet, cellKey(r, c));
  return { k: cellKey(r, c), prev };
}

function shiftIndexMap(map, at, delta, deleteCount) {
  const next = {};
  Object.keys(map).forEach((key) => {
    let idx = Number(key);
    if (deleteCount && idx >= at && idx < at + deleteCount) return;
    if (idx >= at) idx += delta;
    if (idx >= 1) next[idx] = map[key];
  });
  return next;
}

export function insertRows(sheet, at, count) {
  const n = count || 1;
  const next = new Map();
  sheet.cells.forEach((cell, k) => {
    const r = Math.floor(k / 16384);
    const c = k % 16384;
    const nr = r >= at ? r + n : r;
    const copy = cloneCell(cell);
    if (copy.f) copy.f = adjustFormula(copy.f, { rowAt: at, rowDelta: n, structural: true, sheetName: sheet.name, local: true });
    next.set(cellKey(nr, c), copy);
  });
  sheet.cells = next;
  sheet.rowCount += n;
  sheet.rowHeights = shiftIndexMap(sheet.rowHeights, at, n, 0);
  sheet.hiddenRows = shiftIndexMap(sheet.hiddenRows || {}, at, n, 0);
  sheet.merges.forEach((m) => {
    if (m.r1 >= at) {
      m.r1 += n;
      m.r2 += n;
    } else if (m.r2 >= at) {
      m.r2 += n;
    }
  });
  shiftComments(sheet, (r, c) => (r >= at ? [r + n, c] : [r, c]));
  shiftStructure(sheet, 'row', at, n, 0);
  shiftStyleGrid(sheet, 'row', at, n, 0);
  sheet.rebuilt = true;
  invalidateDeps(sheet);
  prepareSheet(sheet);
}

export function deleteRows(sheet, at, count) {
  const n = count || 1;
  const next = new Map();
  sheet.cells.forEach((cell, k) => {
    const r = Math.floor(k / 16384);
    const c = k % 16384;
    if (r >= at && r < at + n) return;
    const nr = r >= at + n ? r - n : r;
    const copy = cloneCell(cell);
    if (copy.f) copy.f = adjustFormula(copy.f, { rowAt: at, rowDelta: -n, rowDelete: n, structural: true, sheetName: sheet.name, local: true });
    next.set(cellKey(nr, c), copy);
  });
  sheet.cells = next;
  sheet.rowCount = Math.max(1, sheet.rowCount - n);
  sheet.rowHeights = shiftIndexMap(sheet.rowHeights, at, -n, n);
  sheet.hiddenRows = shiftIndexMap(sheet.hiddenRows || {}, at, -n, n);
  sheet.merges = sheet.merges.map((m) => {
    if (m.r2 < at) return m;
    if (m.r1 >= at + n) return { ...m, r1: m.r1 - n, r2: m.r2 - n };
    if (m.r1 >= at && m.r2 < at + n) return null;
    const r1 = m.r1 >= at ? at : m.r1;
    const removed = Math.min(m.r2, at + n - 1) - Math.max(m.r1, at) + 1;
    const r2 = m.r2 - removed;
    if (r2 < r1) return null;
    return { ...m, r1, r2 };
  }).filter(Boolean);
  shiftComments(sheet, (r, c) => {
    if (r >= at && r < at + n) return null;
    return [r >= at + n ? r - n : r, c];
  });
  shiftStructure(sheet, 'row', at, -n, n);
  shiftStyleGrid(sheet, 'row', at, 0, n);
  sheet.rebuilt = true;
  invalidateDeps(sheet);
  prepareSheet(sheet);
}

export function insertCols(sheet, at, count) {
  const n = count || 1;
  const next = new Map();
  sheet.cells.forEach((cell, k) => {
    const r = Math.floor(k / 16384);
    const c = k % 16384;
    const nc = c >= at ? c + n : c;
    const copy = cloneCell(cell);
    if (copy.f) copy.f = adjustFormula(copy.f, { colAt: at, colDelta: n, structural: true, sheetName: sheet.name, local: true });
    next.set(cellKey(r, nc), copy);
  });
  sheet.cells = next;
  shiftStyleGrid(sheet, 'col', at, n, 0);
  sheet.colCount += n;
  sheet.rebuilt = true;
  sheet.colWidths = shiftIndexMap(sheet.colWidths, at, n, 0);
  sheet.hiddenCols = shiftIndexMap(sheet.hiddenCols || {}, at, n, 0);
  sheet.merges.forEach((m) => {
    if (m.c1 >= at) {
      m.c1 += n;
      m.c2 += n;
    } else if (m.c2 >= at) m.c2 += n;
  });
  shiftComments(sheet, (r, c) => (c >= at ? [r, c + n] : [r, c]));
  shiftStructure(sheet, 'col', at, n, 0);
  invalidateDeps(sheet);
  prepareSheet(sheet);
}

export function deleteCols(sheet, at, count) {
  const n = count || 1;
  const next = new Map();
  sheet.cells.forEach((cell, k) => {
    const r = Math.floor(k / 16384);
    const c = k % 16384;
    if (c >= at && c < at + n) return;
    const nc = c >= at + n ? c - n : c;
    const copy = cloneCell(cell);
    if (copy.f) copy.f = adjustFormula(copy.f, { colAt: at, colDelta: -n, colDelete: n, structural: true, sheetName: sheet.name, local: true });
    next.set(cellKey(r, nc), copy);
  });
  sheet.cells = next;
  shiftStyleGrid(sheet, 'col', at, 0, n);
  sheet.colCount = Math.max(1, sheet.colCount - n);
  sheet.rebuilt = true;
  sheet.colWidths = shiftIndexMap(sheet.colWidths, at, -n, n);
  sheet.hiddenCols = shiftIndexMap(sheet.hiddenCols || {}, at, -n, n);
  sheet.merges = sheet.merges.map((m) => {
    if (m.c2 < at) return m;
    if (m.c1 >= at + n) return { ...m, c1: m.c1 - n, c2: m.c2 - n };
    if (m.c1 >= at && m.c2 < at + n) return null;
    const c1 = m.c1 >= at ? at : m.c1;
    const removed = Math.min(m.c2, at + n - 1) - Math.max(m.c1, at) + 1;
    const c2 = m.c2 - removed;
    if (c2 < c1) return null;
    return { ...m, c1, c2 };
  }).filter(Boolean);
  shiftComments(sheet, (r, c) => {
    if (c >= at && c < at + n) return null;
    return [r, c >= at + n ? c - n : c];
  });
  shiftStructure(sheet, 'col', at, -n, n);
  invalidateDeps(sheet);
  prepareSheet(sheet);
}

function shiftComments(sheet, mapFn) {
  const next = {};
  Object.keys(sheet.comments || {}).forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    const pos = mapFn(r, c);
    if (!pos) return;
    next[pos[0] + ',' + pos[1]] = sheet.comments[key];
  });
  sheet.comments = next;
}

function shiftSpan(start, end, at, delta, deleteCount) {
  if (!deleteCount) {
    if (start >= at) return [start + delta, end + delta];
    if (end >= at) return [start, end + delta];
    return [start, end];
  }
  const n = deleteCount;
  if (end < at) return [start, end];
  if (start >= at + n) return [start - n, end - n];
  if (start >= at && end < at + n) return null;
  const removed = Math.min(end, at + n - 1) - Math.max(start, at) + 1;
  const nextStart = start >= at ? at : start;
  const nextEnd = end - removed;
  if (nextEnd < nextStart) return null;
  return [nextStart, nextEnd];
}

function shiftRange(rg, axis, at, delta, deleteCount) {
  if (!rg) return null;
  const next = { ...rg };
  const span = axis === 'row'
    ? shiftSpan(next.r1, next.r2, at, delta, deleteCount)
    : shiftSpan(next.c1, next.c2, at, delta, deleteCount);
  if (!span) return null;
  if (axis === 'row') {
    next.r1 = span[0];
    next.r2 = span[1];
  } else {
    next.c1 = span[0];
    next.c2 = span[1];
  }
  return next;
}

function shiftCfAxis(sheet, axis, at, delta, deleteCount) {
  const change = { structural: true, sheetName: sheet.name, local: true };
  if (axis === 'row') {
    change.rowAt = at;
    change.rowDelta = delta;
    change.rowDelete = deleteCount || 0;
  } else {
    change.colAt = at;
    change.colDelta = delta;
    change.colDelete = deleteCount || 0;
  }
  (sheet.cfRules || []).forEach((rule) => {
    if (rule.formula) rule.formula = adjustFormula(String(rule.formula), change);
    if (rule.formula2) rule.formula2 = adjustFormula(String(rule.formula2), change);
    rule.ranges = (rule.ranges || [])
      .map((rg) => shiftRange(rg, axis, at, delta, deleteCount))
      .filter((rg) => rg && rg.r2 >= rg.r1 && rg.c2 >= rg.c1);
  });
}

function shiftFreeze(sheet, axis, at, delta, deleteCount) {
  if (!sheet.freeze) return;
  const key = axis === 'row' ? 'rows' : 'cols';
  const count = sheet.freeze[key] || 0;
  if (!count) return;
  if (!deleteCount) {
    if (at <= count) sheet.freeze[key] = count + delta;
    return;
  }
  if (at > count) return;
  const removed = Math.min(count, at + deleteCount - 1) - at + 1;
  sheet.freeze[key] = Math.max(0, count - Math.max(0, removed));
}

function shiftAutoFilter(sheet, axis, at, delta, deleteCount) {
  const rg = parseRef(sheet.autoFilter || '');
  if (!rg) return;
  const next = shiftRange(rg, axis, at, delta, deleteCount);
  sheet.autoFilter = next ? indexToCol(next.c1) + next.r1 + ':' + indexToCol(next.c2) + next.r2 : '';
}

function shiftStructure(sheet, axis, at, delta, deleteCount) {
  shiftCfAxis(sheet, axis, at, delta, deleteCount);
  shiftFreeze(sheet, axis, at, delta, deleteCount);
  shiftAutoFilter(sheet, axis, at, delta, deleteCount);
}

export function mergeSelection(sheet, r1, c1, r2, c2) {
  const top = Math.min(r1, r2);
  const left = Math.min(c1, c2);
  const bottom = Math.max(r1, r2);
  const right = Math.max(c1, c2);
  if (top === bottom && left === right) return;
  sheet.merges = sheet.merges.filter((m) => m.r2 < top || m.r1 > bottom || m.c2 < left || m.c1 > right);
  sheet.merges.push({ r1: top, c1: left, r2: bottom, c2: right });
  for (let r = top; r <= bottom; r++) {
    for (let c = left; c <= right; c++) {
      if (r === top && c === left) continue;
      const cell = sheet.cells.get(cellKey(r, c));
      if (!cell) continue;
      const keep = cloneCell(cell);
      delete keep.v;
      delete keep.f;
      putCell(sheet, r, c, keep.si || keep.nf ? keep : null);
      markSheetEdit(sheet, cellKey(r, c));
    }
  }
  sheet.layoutChanged = true;
  prepareSheet(sheet);
}

export function unmergeSelection(sheet, r, c) {
  sheet.merges = sheet.merges.filter((m) => !(r >= m.r1 && r <= m.r2 && c >= m.c1 && c <= m.c2));
  sheet.layoutChanged = true;
  prepareSheet(sheet);
}

function findPreview(sheet, row) {
  const cell = sheet.cells.get(row.id);
  if (!cell) return '';
  const shown = formatCellValue(cell);
  const formula = cell.f ? '=' + cell.f : '';
  const text = formula && shown ? shown + '  ' + formula : (formula || shown);
  return text.length > 120 ? text.slice(0, 120) + '…' : text;
}

export function findCells(sheet, keyword, limit) {
  const q = String(keyword || '').trim();
  if (!q || !sheet || !sheet.cells) return { list: [], overflow: false, matched: 0 };
  const max = limit || 100;
  const box = ensureIndex(sheet);
  const needNum = parseTokens(q).some((token) => token.numeric);
  const found = querySearchIndex(box.text, needNum ? ensureNums(sheet) : [], q, null, 0);
  const rows = mergeSearchRows(found.text, found.nums, max);
  return {
    list: rows.map((row) => ({ r: row.r, c: row.c, text: findPreview(sheet, row) })),
    overflow: found.overflow,
    matched: found.text.length + found.nums.length,
  };
}

export function fuzzyMatch(text, keyword) {
  const raw = String(keyword || '').trim().toLowerCase();
  if (!raw) return true;
  const source = String(text || '').toLowerCase();
  const compact = foldSearchText(source);
  return raw.split(/\s+/).every((token) => {
    if (!token) return true;
    if (source.indexOf(token) >= 0) return true;
    const folded = foldSearchText(token);
    return !!folded && compact.indexOf(folded) >= 0;
  });
}

export { cellKey, recalcSheet, indexToCol, colToIndex };
