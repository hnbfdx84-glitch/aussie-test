import { colToIndex, indexToCol, pxToExcelWidth, pxToPt } from './sheetModel.js';

function sideBorder(style, key) {
  if (!style || !style[key]) return undefined;
  return { style: style[key], color: { argb: style[key + 'c'] || 'FF7F7F7F' } };
}

function cellPos(key) {
  const n = Number(key);
  return { r: Math.floor(n / 16384), c: n % 16384 };
}

function parseRef(ref) {
  const matched = /^([A-Za-z]+)(\d+)(?::([A-Za-z]+)(\d+))?$/.exec(String(ref || '').replace(/\$/g, ''));
  if (!matched) return null;
  const c1 = colToIndex(matched[1]);
  const r1 = Number(matched[2]);
  const c2 = matched[3] ? colToIndex(matched[3]) : c1;
  const r2 = matched[4] ? Number(matched[4]) : r1;
  if (![r1, c1, r2, c2].every((n) => n >= 1)) return null;
  return {
    r1: Math.min(r1, r2),
    c1: Math.min(c1, c2),
    r2: Math.max(r1, r2),
    c2: Math.max(c1, c2),
  };
}

function areaRef(area) {
  return indexToCol(area.c1) + area.r1 + ':' + indexToCol(area.c2) + area.r2;
}

function fitArea(area, contentR, contentC) {
  if (!area) return null;
  const baseR = Math.max(contentR || 1, 1);
  const baseC = Math.max(contentC || 1, 1);
  let r2 = area.r2;
  let c2 = area.c2;
  if (r2 >= 10000 && r2 > baseR + 50) r2 = Math.max(baseR, area.r1);
  if (c2 >= 512 && c2 > baseC + 30) c2 = Math.max(baseC, area.c1);
  if (area.r1 > r2 || area.c1 > c2) return null;
  return { r1: area.r1, c1: area.c1, r2, c2 };
}

function styledEdge(map, content, hard, slack) {
  const list = Object.keys(map || {}).map(Number).filter((n) => n >= 1 && n <= hard);
  if (!list.length) return content;
  if (list.length <= 400) return Math.max(content, ...list);
  let edge = content;
  list.forEach((n) => {
    if (n <= content + slack && n > edge) edge = n;
  });
  return edge;
}

function usedExtent(sheet) {
  let maxR = 0;
  let maxC = 0;
  const add = (r, c) => {
    if (r > maxR) maxR = r;
    if (c > maxC) maxC = c;
  };
  if (sheet.cells && sheet.cells.forEach) {
    sheet.cells.forEach((cell, key) => add(cellPos(key).r, cellPos(key).c));
  }
  Object.keys(sheet.comments || {}).forEach((key) => {
    const [r, c] = key.split(',').map(Number);
    add(r, c);
  });
  const baseR = maxR;
  const baseC = maxC;
  (sheet.merges || []).forEach((merge) => {
    if (!keepMerge(merge, baseR, baseC)) return;
    add(merge.r2, merge.c2);
  });
  const contentR = Math.max(maxR, 1);
  const contentC = Math.max(maxC, 1);
  return {
    maxR: styledEdge(sheet.rowHeights, contentR, 60000, 80),
    maxC: styledEdge(sheet.colWidths, contentC, 9000, 40),
    contentR,
    contentC,
  };
}

function keepMerge(merge, baseR, baseC) {
  if (!merge || !(merge.r2 > merge.r1 || merge.c2 > merge.c1)) return false;
  const contentR = baseR || 1;
  const contentC = baseC || 1;
  if (merge.r2 >= 10000 && merge.r2 > contentR + 50) return false;
  if (merge.c2 >= 512 && merge.c2 > contentC + 30) return false;
  return true;
}

function bytesOf(buffer) {
  if (buffer instanceof Uint8Array) return buffer;
  if (buffer instanceof ArrayBuffer) return new Uint8Array(buffer);
  return new Uint8Array(buffer || []);
}

function patchCalcPr(xml) {
  const tag = '<calcPr calcId="191029" calcCompleted="1" fullCalcOnLoad="0"/>';
  if (/<calcPr\b[^>]*\/>/.test(xml)) return xml.replace(/<calcPr\b[^>]*\/>/, tag);
  if (/<calcPr\b[^>]*>[\s\S]*?<\/calcPr>/.test(xml)) return xml.replace(/<calcPr\b[^>]*>[\s\S]*?<\/calcPr>/, tag);
  if (xml.indexOf('</workbook>') >= 0) return xml.replace('</workbook>', tag + '</workbook>');
  return xml;
}

async function markCurrentCalc(buffer) {
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(buffer);
  const entry = zip.file('xl/workbook.xml');
  if (!entry) return buffer;
  const xml = await entry.async('string');
  const next = patchCalcPr(xml);
  if (next === xml) return buffer;
  zip.file('xl/workbook.xml', next);
  return zip.generateAsync({
    type: 'uint8array',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  });
}

export function downloadName(meta, storedName, buffer) {
  const raw = String((meta && meta.name) || 'Sheet1').replace(/[\\/:*?"<>|]/g, ' ').trim() || 'Sheet1';
  const title = raw.slice(0, 80);
  const matched = /\.(xls[xm]?)$/i.exec(storedName || (meta && meta.fileName) || '');
  if (matched) return title + '.' + matched[1].toLowerCase();
  const bytes = bytesOf(buffer);
  const ext = bytes.length >= 4 && bytes[0] === 0xd0 && bytes[1] === 0xcf ? 'xls' : 'xlsx';
  return title + '.' + ext;
}

export async function preserveSourceBlob(buffer) {
  const bytes = bytesOf(buffer);
  const zip = bytes.length >= 2 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  let body = bytes;
  if (zip) {
    try {
      body = await markCurrentCalc(bytes);
    } catch (error) {
      body = bytes;
    }
  }
  return new Blob([body], {
    type: zip
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      : 'application/vnd.ms-excel',
  });
}

function zipEntry(zip, filePath) {
  const direct = zip.file(filePath);
  if (direct && !direct.dir) return direct;
  const lower = String(filePath || '').toLowerCase();
  let found = null;
  zip.forEach((name, entry) => {
    if (!entry.dir && name.toLowerCase() === lower) found = entry;
  });
  return found;
}

function tagAttr(tag, name) {
  const re = new RegExp('(?:^|[\\s])' + String(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i');
  const matched = re.exec(tag || '');
  return matched ? (matched[1] != null ? matched[1] : matched[2]) : '';
}

function encodeXmlText(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function sheetNeedsRebuild(workbook) {
  return (workbook.sheets || []).some((sheet) => sheet.rebuilt);
}

function patchNeeded(workbook) {
  return (workbook.sheets || []).some((sheet) => (sheet.edits && sheet.edits.size) || sheet.layoutChanged);
}

function styleWasEdited(sheet, cell, r, c) {
  if (!cell || !cell.styled || !cell.si) return false;
  const grid = sheet.styleGrid;
  if (!grid || !sheet.colCount) return true;
  const index = (r - 1) * sheet.colCount + (c - 1);
  const base = index >= 0 && index < grid.length ? (grid[index] || 0) : 0;
  return cell.si !== base;
}

function modelCellXml(addr, cell, styleId) {
  const style = styleId != null && styleId !== '' ? ' s="' + styleId + '"' : '';
  if (!cell || ((cell.v == null || cell.v === '') && !cell.f)) return style ? '<c r="' + addr + '"' + style + '/>' : '';
  if (cell.f) {
    const cached = cell.v != null && cell.v !== '' && typeof cell.v !== 'object' && !String(cell.v).startsWith('#')
      ? '<v>' + encodeXmlText(cell.v) + '</v>'
      : '';
    return '<c r="' + addr + '"' + style + '><f>' + encodeXmlText(cell.f) + '</f>' + cached + '</c>';
  }
  if (typeof cell.v === 'number' && Number.isFinite(cell.v)) return '<c r="' + addr + '"' + style + '><v>' + cell.v + '</v></c>';
  if (typeof cell.v === 'boolean') return '<c r="' + addr + '"' + style + ' t="b"><v>' + (cell.v ? '1' : '0') + '</v></c>';
  return '<c r="' + addr + '"' + style + ' t="inlineStr"><is><t xml:space="preserve">' + encodeXmlText(cell.v) + '</t></is></c>';
}

function insertCount(xml, tag, fragment) {
  const open = new RegExp('<' + tag + '\\b([^>]*)>', 'i').exec(xml);
  if (!open) return null;
  const closeAt = xml.toLowerCase().indexOf('</' + tag.toLowerCase() + '>', open.index);
  if (closeAt < 0) return null;
  const count = Number((/count="(\d+)"/i.exec(open[1]) || [])[1] || 0);
  const attrs = /count="\d+"/i.test(open[1])
    ? open[1].replace(/count="\d+"/i, 'count="' + (count + 1) + '"')
    : open[1] + ' count="' + (count + 1) + '"';
  return {
    index: count,
    xml: xml.slice(0, open.index) + '<' + tag + attrs + '>' + xml.slice(open.index + open[0].length, closeAt) + fragment + xml.slice(closeAt),
  };
}

function numFmtIdOf(stylesXml, styleIndex) {
  const block = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/i.exec(stylesXml || '');
  if (!block) return '0';
  const tags = block[1].match(/<xf\b[^>]*(?:\/>|>[\s\S]*?<\/xf>)/gi) || [];
  return (/numFmtId="(\d+)"/i.exec(tags[Number(styleIndex)] || '') || [])[1] || '0';
}

function fontXml(font) {
  const src = font || {};
  let xml = '<font>';
  if (src.bold) xml += '<b/>';
  if (src.italic) xml += '<i/>';
  if (src.strike) xml += '<strike/>';
  if (src.underline) xml += '<u/>';
  xml += '<sz val="' + (src.size || 11) + '"/>';
  if (src.color) xml += '<color rgb="' + src.color + '"/>';
  xml += '<name val="' + encodeXmlText(src.name || 'Arial') + '"/>';
  return xml + '</font>';
}

function borderXml(border) {
  const side = (key) => {
    if (!border || !border[key]) return '<' + { l: 'left', r: 'right', t: 'top', b: 'bottom' }[key] + '/>';
    const name = { l: 'left', r: 'right', t: 'top', b: 'bottom' }[key];
    const color = border[key + 'c'] ? '<color rgb="' + border[key + 'c'] + '"/>' : '';
    return '<' + name + ' style="' + border[key] + '">' + color + '</' + name + '>';
  };
  return '<border>' + side('l') + side('r') + side('t') + side('b') + '<diagonal/></border>';
}

function appendXf(stylesXml, style, numFmtId) {
  const font = style && style.font;
  const hasFont = !!(font && (font.name || font.size || font.bold || font.italic || font.color || font.underline || font.strike));
  let xml = stylesXml;
  let fontId = 0;
  let fillId = 0;
  let borderId = 0;
  if (hasFont) {
    const added = insertCount(xml, 'fonts', fontXml(font));
    if (!added) return null;
    fontId = added.index;
    xml = added.xml;
  }
  if (style && style.fill) {
    const added = insertCount(xml, 'fills', '<fill><patternFill patternType="solid"><fgColor rgb="' + style.fill + '"/><bgColor indexed="64"/></patternFill></fill>');
    if (!added) return null;
    fillId = added.index;
    xml = added.xml;
  }
  if (style && style.border) {
    const added = insertCount(xml, 'borders', borderXml(style.border));
    if (!added) return null;
    borderId = added.index;
    xml = added.xml;
  }
  const align = style && style.align;
  const alignXml = align && (align.h || align.v || align.wrap)
    ? '<alignment' + (align.h ? ' horizontal="' + align.h + '"' : '') + (align.v ? ' vertical="' + align.v + '"' : '') + (align.wrap ? ' wrapText="1"' : '') + '/>'
    : '';
  const xf = '<xf numFmtId="' + (numFmtId || '0') + '" fontId="' + fontId + '" fillId="' + fillId + '" borderId="' + borderId + '" xfId="0"'
    + (hasFont ? ' applyFont="1"' : '') + (style && style.fill ? ' applyFill="1"' : '') + (style && style.border ? ' applyBorder="1"' : '')
    + (alignXml ? ' applyAlignment="1"' : '') + (alignXml ? '>' + alignXml + '</xf>' : '/>');
  const added = insertCount(xml, 'cellXfs', xf);
  if (!added) return null;
  return added;
}

function ensureXf(ctx, sheet, cell, originalS) {
  const key = (sheet.name || '') + ':' + cell.si;
  if (ctx.xfOf.has(key)) return ctx.xfOf.get(key);
  const added = appendXf(ctx.stylesXml, (sheet.styles || [])[cell.si] || {}, originalS ? numFmtIdOf(ctx.stylesXml, originalS) : '0');
  const index = added ? added.index : (originalS || '0');
  if (added) ctx.stylesXml = added.xml;
  ctx.xfOf.set(key, index);
  return index;
}

function replaceMerges(xml, sheet) {
  const list = (sheet.merges || []).filter((item) => item && (item.r2 > item.r1 || item.c2 > item.c1));
  const next = list.length
    ? '<mergeCells count="' + list.length + '">' + list.map((item) => '<mergeCell ref="' + indexToCol(item.c1) + item.r1 + ':' + indexToCol(item.c2) + item.r2 + '"/>').join('') + '</mergeCells>'
    : '';
  if (/<mergeCells\b[\s\S]*?<\/mergeCells>/i.test(xml)) return xml.replace(/<mergeCells\b[\s\S]*?<\/mergeCells>/i, next);
  if (!next || xml.indexOf('</worksheet>') < 0) return xml;
  return xml.replace('</worksheet>', next + '</worksheet>');
}

function placeNewCells(xml, pending, sheet, ctx) {
  const byRow = new Map();
  pending.forEach((key, addr) => {
    const r = Math.floor(key / 16384);
    const c = key % 16384;
    if (!byRow.has(r)) byRow.set(r, []);
    byRow.get(r).push({ addr, c, key });
  });
  const rows = Array.from(byRow.keys()).sort((a, b) => a - b);
  rows.forEach((r) => {
    const cells = byRow.get(r).sort((a, b) => a.c - b.c).map((item) => {
      const cell = sheet.cells.get(item.key);
      const styleId = cell && styleWasEdited(sheet, cell, r, item.c) ? ensureXf(ctx, sheet, cell, '') : '';
      return modelCellXml(item.addr, cell, styleId);
    }).filter(Boolean).join('');
    if (!cells) return;
    const rowRe = new RegExp('<row\\b[^>]*\\sr="' + r + '"[^>]*>', 'i');
    const open = rowRe.exec(xml);
    if (open) {
      const close = xml.toLowerCase().indexOf('</row>', open.index);
      if (close >= 0) {
        xml = xml.slice(0, close) + cells + xml.slice(close);
        return;
      }
    }
    const rowXml = '<row r="' + r + '">' + cells + '</row>';
    if (xml.indexOf('</sheetData>') >= 0) xml = xml.replace('</sheetData>', rowXml + '</sheetData>');
  });
  return xml;
}

function patchSheetXml(xml, sheet, ctx) {
  const edits = sheet.edits;
  let next = xml;
  if (edits && edits.size) {
    const pending = new Map();
    edits.forEach((key) => pending.set(indexToCol(key % 16384) + Math.floor(key / 16384), key));
    const pieces = [];
    let cursor = 0;
    let i = 0;
    while (pending.size && i < next.length) {
      const start = next.indexOf('<c', i);
      if (start < 0) break;
      const mark = next.charCodeAt(start + 2);
      if (mark !== 32 && mark !== 62 && mark !== 47) {
        i = start + 2;
        continue;
      }
      const openEnd = next.indexOf('>', start);
      if (openEnd < 0) break;
      const open = next.slice(start, openEnd + 1);
      const selfClose = open.charCodeAt(open.length - 2) === 47;
      let end = openEnd + 1;
      if (!selfClose) {
        const close = next.indexOf('</c>', openEnd);
        if (close < 0) break;
        end = close + 4;
      }
      const addr = tagAttr(open, 'r');
      if (!pending.has(addr)) {
        i = end;
        continue;
      }
      const key = pending.get(addr);
      pending.delete(addr);
      const r = Math.floor(key / 16384);
      const c = key % 16384;
      const cell = sheet.cells.get(key);
      const originalS = (/\ss="(\d+)"/i.exec(open) || [])[1] || '';
      const styleId = cell && styleWasEdited(sheet, cell, r, c) ? ensureXf(ctx, sheet, cell, originalS) : originalS;
      pieces.push(next.slice(cursor, start));
      pieces.push(modelCellXml(addr, cell, styleId));
      cursor = end;
      i = end;
    }
    pieces.push(next.slice(cursor));
    next = pieces.join('');
    if (pending.size) next = placeNewCells(next, pending, sheet, ctx);
  }
  if (sheet.layoutChanged) next = replaceMerges(next, sheet);
  return next;
}

async function sourceSheets(zip) {
  const workbookFile = zipEntry(zip, 'xl/workbook.xml');
  const relsFile = zipEntry(zip, 'xl/_rels/workbook.xml.rels');
  if (!workbookFile || !relsFile) return [];
  const workbookXml = await workbookFile.async('string');
  const relsXml = await relsFile.async('string');
  const tags = workbookXml.match(/<(?:[\w.-]+:)?sheet\b[^>]*>/gi) || [];
  const rels = relsXml.match(/<Relationship\b[^>]*>(?:<\/Relationship>)?/gi) || [];
  const sheets = [];
  tags.forEach((tag) => {
    const id = tagAttr(tag, 'r:id') || tagAttr(tag, 'id');
    const rel = rels.find((item) => tagAttr(item, 'Id') === id);
    let path = tagAttr(rel || '', 'Target').replace(/\\/g, '/').replace(/^\/+/, '');
    if (path.startsWith('./')) path = path.slice(2);
    if (path && !/^xl\//i.test(path)) path = 'xl/' + path;
    path = path.replace(/^xl\/xl\//i, 'xl/');
    if (!/^xl\/worksheets\//i.test(path)) return;
    sheets.push({
      name: tagAttr(tag, 'name').replace(/&amp;/g, '&').replace(/&lt;/g, '<').trim(),
      path,
    });
  });
  return sheets;
}

async function patchSource(bytes, workbook) {
  if (!patchNeeded(workbook)) return bytes;
  const JSZip = (await import('jszip')).default;
  const zip = await JSZip.loadAsync(bytes);
  const listed = await sourceSheets(zip);
  const stylesFile = zipEntry(zip, 'xl/styles.xml');
  const ctx = {
    stylesXml: stylesFile ? await stylesFile.async('string') : '',
    xfOf: new Map(),
  };
  let stylesTouched = false;
  for (let i = 0; i < (workbook.sheets || []).length; i++) {
    const sheet = workbook.sheets[i];
    const named = listed.find((item) => item.name.toLowerCase() === String(sheet.name || '').trim().toLowerCase()) || listed[i];
    if (!named) continue;
    const file = zipEntry(zip, named.path);
    if (!file) continue;
    const before = ctx.stylesXml;
    const xml = patchSheetXml(await file.async('string'), sheet, ctx);
    if (ctx.stylesXml !== before) stylesTouched = true;
    zip.file(file.name, xml);
  }
  if (stylesTouched && stylesFile) zip.file(stylesFile.name, ctx.stylesXml);
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 6 } });
}

function resolvedStyle(sheet, cell, r, c) {
  let si = cell && cell.si ? cell.si : 0;
  if (!si && sheet.styleGrid && sheet.colCount) {
    const index = (r - 1) * sheet.colCount + (c - 1);
    if (index >= 0 && index < sheet.styleGrid.length) si = sheet.styleGrid[index] || 0;
  }
  return si ? (sheet.styles[si] || null) : null;
}

function paintOf(style) {
  if (!style) return null;
  const font = style.font || {};
  const paint = {};
  if (font.name || font.size || font.bold || font.italic || font.color || font.underline || font.strike) {
    paint.font = {
      name: font.name || 'Arial',
      size: font.size || 11,
      bold: !!font.bold,
      italic: !!font.italic,
      underline: font.underline || undefined,
      strike: font.strike ? true : undefined,
      color: font.color ? { argb: font.color } : undefined,
    };
  }
  if (style.fill) paint.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: style.fill } };
  if (style.align && (style.align.h || style.align.v || style.align.wrap)) {
    paint.alignment = {
      horizontal: style.align.h || undefined,
      vertical: style.align.v || undefined,
      wrapText: !!style.align.wrap,
    };
  }
  if (style.border) {
    paint.border = {
      left: sideBorder(style.border, 'l'),
      right: sideBorder(style.border, 'r'),
      top: sideBorder(style.border, 't'),
      bottom: sideBorder(style.border, 'b'),
    };
  }
  return paint.font || paint.fill || paint.alignment || paint.border ? paint : null;
}

function applyPaint(target, paint) {
  if (!paint) return;
  if (paint.font) target.font = paint.font;
  if (paint.fill) target.fill = paint.fill;
  if (paint.alignment) target.alignment = paint.alignment;
  if (paint.border) target.border = paint.border;
}

function writeGridStyles(ws, sheet) {
  const grid = sheet.styleGrid;
  const cols = sheet.colCount || 0;
  if (!grid || !cols || !sheet.cells) return;
  const rows = Math.floor(grid.length / cols);
  const cache = new Map();
  for (let r = 1; r <= rows; r++) {
    const base = (r - 1) * cols;
    for (let c = 1; c <= cols; c++) {
      const si = grid[base + c - 1];
      if (!si || sheet.cells.has(r * 16384 + c)) continue;
      let paint = cache.get(si);
      if (paint === undefined) {
        paint = paintOf(sheet.styles[si]);
        cache.set(si, paint);
      }
      if (!paint) continue;
      applyPaint(ws.getCell(r, c), paint);
    }
  }
}

export async function workbookToBlob(workbook, fileName, sourceBuffer) {
  const source = sourceBuffer ? bytesOf(sourceBuffer) : null;
  const zipped = source && source.length >= 2 && source[0] === 0x50 && source[1] === 0x4b;
  if (zipped && !sheetNeedsRebuild(workbook)) {
    try {
      const patched = await patchSource(source, workbook);
      const body = patched === source ? source : await markCurrentCalc(patched);
      return new Blob([body], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
    } catch (error) { /* 原文件补丁失败时再整本重写 */ }
  }
  const ExcelJS = (await import('exceljs')).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'erp-report';
  wb.calcProperties.fullCalcOnLoad = false;
  for (const sheet of workbook.sheets || []) {
    const extent = usedExtent(sheet);
    let baseR = 0;
    let baseC = 0;
    if (sheet.cells && sheet.cells.forEach) {
      sheet.cells.forEach((cell, key) => {
        const pos = cellPos(key);
        if (pos.r > baseR) baseR = pos.r;
        if (pos.c > baseC) baseC = pos.c;
      });
    }
    const ws = wb.addWorksheet(sheet.name, {
      state: sheet.hidden ? 'hidden' : 'visible',
      views: [{
        state: sheet.freeze && (sheet.freeze.rows || sheet.freeze.cols) ? 'frozen' : 'normal',
        xSplit: sheet.freeze ? Math.min(sheet.freeze.cols || 0, extent.maxC) : 0,
        ySplit: sheet.freeze ? Math.min(sheet.freeze.rows || 0, extent.maxR) : 0,
        showGridLines: true,
      }],
    });
    const defaultWidth = pxToExcelWidth(sheet.defaultColWidth);
    const defaultHeight = pxToPt(sheet.defaultRowHeight || 20);
    ws.properties.defaultColWidth = defaultWidth;
    ws.properties.defaultRowHeight = defaultHeight;
    for (let c = 1; c <= extent.maxC; c++) {
      const column = ws.getColumn(c);
      if (sheet.hiddenCols && sheet.hiddenCols[c]) column.hidden = true;
      if (sheet.colWidths[c] == null) continue;
      const width = pxToExcelWidth(sheet.colWidths[c]);
      if (Math.abs(width - defaultWidth) < 0.2) continue;
      column.width = width;
    }
    Object.keys(sheet.rowHeights || {}).forEach((key) => {
      const r = Number(key);
      if (r < 1 || r > extent.maxR) return;
      const height = pxToPt(sheet.rowHeights[key]);
      if (Math.abs(height - defaultHeight) < 0.2) return;
      ws.getRow(r).height = height;
    });
    Object.keys(sheet.hiddenRows || {}).forEach((key) => {
      const r = Number(key);
      if (r < 1 || r > extent.maxR) return;
      ws.getRow(r).hidden = true;
    });
    const covered = new Set();
    (sheet.merges || []).forEach((m) => {
      if (!keepMerge(m, baseR, baseC)) return;
      for (let r = m.r1; r <= m.r2; r++) {
        for (let c = m.c1; c <= m.c2; c++) {
          if (r !== m.r1 || c !== m.c1) covered.add(r + ',' + c);
        }
      }
    });
    sheet.cells.forEach((cell, k) => {
      const r = Math.floor(k / 16384);
      const c = k % 16384;
      const target = ws.getCell(r, c);
      writeCell(target, sheet, cell, covered.has(r + ',' + c), r, c);
      const comment = sheet.comments && sheet.comments[r + ',' + c];
      if (comment) target.note = comment;
    });
    writeGridStyles(ws, sheet);
    Object.keys(sheet.comments || {}).forEach((key) => {
      const [r, c] = key.split(',').map(Number);
      const target = ws.getCell(r, c);
      if (!target.note) target.note = sheet.comments[key];
    });
    (sheet.merges || []).forEach((m) => {
      if (!keepMerge(m, baseR, baseC)) return;
      ws.mergeCells(m.r1, m.c1, m.r2, m.c2);
    });
    const filter = fitArea(parseRef(sheet.autoFilter), baseR, baseC);
    if (filter) ws.autoFilter = areaRef(filter);
    (sheet.cfRules || []).forEach((rule) => {
      const refs = [];
      (rule.ranges || []).forEach((rg) => {
        const area = fitArea(rg, baseR, baseC);
        if (area) refs.push(areaRef(area));
      });
      for (let i = 0; i < refs.length; i += 20) {
        const style = {};
        if (rule.style && (rule.style.fontColor || rule.style.bold || rule.style.fontSize)) {
          style.font = {
            color: rule.style.fontColor ? { argb: rule.style.fontColor } : undefined,
            bold: rule.style.bold || undefined,
            size: rule.style.fontSize || undefined,
          };
        }
        if (rule.style && rule.style.fill) {
          style.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rule.style.fill } };
        }
        ws.addConditionalFormatting({
          ref: refs.slice(i, i + 20).join(' '),
          rules: [{
            type: 'cellIs',
            operator: rule.operator || 'greaterThan',
            formulae: [rule.formula || '0', rule.formula2 || undefined].filter((v) => v != null && v !== ''),
            style,
          }],
        });
      }
    });
  }
  const buffer = await markCurrentCalc(await wb.xlsx.writeBuffer());
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

function writeCell(target, sheet, cell, skipValue, r, c) {
  applyPaint(target, paintOf(resolvedStyle(sheet, cell, r, c)));
  if (cell.nf) target.numFmt = cell.nf;
  if (skipValue) return;
  if (cell.f) {
    let result = cell.v;
    if (typeof result === 'string' && result.startsWith('#')) result = null;
    target.value = { formula: cell.f, result: result == null ? null : result };
    return;
  }
  if (cell.v == null || cell.v === '') return;
  if (cell.nf && /y/i.test(cell.nf) && typeof cell.v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(cell.v)) {
    const matched = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2}))?/.exec(cell.v);
    if (matched) {
      target.value = new Date(Date.UTC(
        Number(matched[1]),
        Number(matched[2]) - 1,
        Number(matched[3]),
        Number(matched[4] || 0),
        Number(matched[5] || 0),
        Number(matched[6] || 0),
      ));
      return;
    }
  }
  target.value = cell.v;
}

export function downloadBlob(blob, fileName) {
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = fileName || 'report.xlsx';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
