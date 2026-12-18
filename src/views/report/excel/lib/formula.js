/** Excel 公式：引用、区域、运算符，以及函数库里的全部函数。 */

import { callExcel, canonName, normalizeExcel } from './excelFn.js';

const fnCache = new Map();
const FN_CACHE_MAX = 4096;

export function colToIndex(letters) {
  let n = 0;
  const s = String(letters).toUpperCase();
  for (let i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
  return n;
}

export function indexToCol(n) {
  let s = '';
  let x = n;
  while (x > 0) {
    const m = (x - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    x = Math.floor((x - 1) / 26);
  }
  return s;
}

export function cellKey(r, c) {
  return r * 16384 + c;
}

export function splitKey(k) {
  return { r: Math.floor(k / 16384), c: k % 16384 };
}

const ERROR_CODES = new Set([
  '#NULL!', '#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#NUM!', '#N/A',
  '#GETTING_DATA', '#SPILL!', '#CALC!', '#CYCLE!', '#BUSY!', '#ERROR!',
]);

export function isError(v) {
  return typeof v === 'string' && ERROR_CODES.has(v);
}

function numericText(v) {
  return typeof v === 'string' && /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(v.trim());
}

export function dateSerial(v) {
  if (typeof v !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}):(\d{2}))?$/.exec(v.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const utc = Date.UTC(y, mo - 1, d);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
  const days = Math.round((utc - Date.UTC(1899, 11, 30)) / 86400000);
  const frac = m[4] ? (Number(m[4]) * 3600 + Number(m[5]) * 60 + Number(m[6])) / 86400 : 0;
  return days + frac;
}

function serialToText(serial) {
  const whole = Math.floor(serial + 1e-8);
  const frac = serial - whole;
  const utc = new Date(Date.UTC(1899, 11, 30) + whole * 86400000);
  const mm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(utc.getUTCDate()).padStart(2, '0');
  const date = `${utc.getUTCFullYear()}-${mm}-${dd}`;
  if (frac < 1 / 86400) return date;
  const secs = Math.round(frac * 86400);
  const hh = String(Math.floor(secs / 3600)).padStart(2, '0');
  const mi = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return `${date} ${hh}:${mi}:${ss}`;
}

function isDateNumFmt(nf) {
  if (!nf || nf === 'General' || nf === '@') return false;
  const body = String(nf).replace(/\[[^\]]*\]/g, '').replace(/"[^"]*"/g, '');
  return /[ymdhHs]/.test(body);
}

function isDateText(v) {
  return dateSerial(v) != null;
}

export function toNum(v) {
  if (isError(v)) return v;
  if (v == null) return 0;
  if (v === '') return '#VALUE!';
  if (typeof v === 'number') return Number.isFinite(v) ? v : '#NUM!';
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string') {
    const serial = dateSerial(v);
    if (serial != null) return serial;
    if (numericText(v)) return Number(v.trim());
    const up = v.trim().toUpperCase();
    if (up === 'TRUE') return 1;
    if (up === 'FALSE') return 0;
    return '#VALUE!';
  }
  return '#VALUE!';
}

function truthy(v) {
  if (isError(v)) return v;
  if (v == null || v === '') return false;
  if (typeof v === 'boolean') return v;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string') {
    const up = v.trim().toUpperCase();
    if (up === 'TRUE') return true;
    if (up === 'FALSE') return false;
    if (numericText(v) || isDateText(v)) return toNum(v) !== 0;
    return '#VALUE!';
  }
  return '#VALUE!';
}

function textOf(v) {
  if (v == null) return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return '#NUM!';
    if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
    return String(v);
  }
  return String(v);
}

function kindOf(v) {
  if (v == null || typeof v === 'number') return 'num';
  if (v === '') return 'text';
  if (typeof v === 'boolean') return 'bool';
  if (typeof v === 'string' && (numericText(v) || isDateText(v) || v.trim().toUpperCase() === 'TRUE' || v.trim().toUpperCase() === 'FALSE')) {
    return v.trim().toUpperCase() === 'TRUE' || v.trim().toUpperCase() === 'FALSE' ? 'bool' : 'num';
  }
  return 'text';
}

function looseEqual(a, b) {
  const aBlank = a == null;
  const bBlank = b == null;
  if ((aBlank || a === '') && (bBlank || b === '')) return true;
  if (aBlank && (b === 0 || b === false)) return true;
  if (bBlank && (a === 0 || a === false)) return true;
  if (typeof a === 'string' && typeof b === 'string' && kindOf(a) === 'text' && kindOf(b) === 'text') {
    return a.toUpperCase() === b.toUpperCase();
  }
  const na = toNum(a);
  const nb = toNum(b);
  if (!isError(na) && !isError(nb) && kindOf(a) !== 'text' && kindOf(b) !== 'text') return na === nb;
  return false;
}

function looseOrder(a, b) {
  const rank = { num: 1, text: 2, bool: 3 };
  const ka = kindOf(a);
  const kb = kindOf(b);
  if (ka !== kb) return rank[ka] - rank[kb];
  if (ka === 'text') {
    const x = String(a).toUpperCase();
    const y = String(b).toUpperCase();
    if (x === y) return 0;
    return x < y ? -1 : 1;
  }
  const na = toNum(a);
  const nb = toNum(b);
  if (isError(na)) return na;
  if (isError(nb)) return nb;
  if (na === nb) return 0;
  return na < nb ? -1 : 1;
}

function compare(a, b, op) {
  if (isError(a)) return a;
  if (isError(b)) return b;
  if (op === '=') return looseEqual(a, b);
  if (op === '<>') return !looseEqual(a, b);
  const order = looseOrder(a, b);
  if (isError(order)) return order;
  if (op === '>') return order > 0;
  if (op === '<') return order < 0;
  if (op === '>=') return order >= 0;
  if (op === '<=') return order <= 0;
  return '#VALUE!';
}

function roundDigits(n, digits, mode) {
  const d = Math.trunc(digits || 0);
  const f = 10 ** d;
  if (!Number.isFinite(n) || !Number.isFinite(f) || f === 0) return '#NUM!';
  let scaled = n * f;
  if (!Number.isFinite(scaled)) return '#NUM!';
  const bump = Math.max(Math.abs(scaled) * 1e-10, 1e-9);
  scaled += Math.sign(scaled || n) * bump;
  let out;
  if (mode === 'up') out = n >= 0 ? Math.ceil(scaled - bump * 2) : Math.floor(scaled + bump * 2);
  else if (mode === 'down') out = n >= 0 ? Math.floor(scaled + bump) : Math.ceil(scaled - bump);
  else out = n >= 0 ? Math.floor(scaled + 0.5) : Math.ceil(scaled - 0.5);
  return out / f;
}

function cleanNum(v) {
  if (!Number.isFinite(v)) return v;
  const abs = Math.abs(v);
  if (abs === 0) return 0;
  if (abs >= 1e16) return v;
  const exp = Math.floor(Math.log10(abs));
  const scale = 10 ** (12 - exp);
  if (!Number.isFinite(scale) || scale === 0) return v;
  return Math.round(v * scale) / scale;
}

function numPair(a, b) {
  const na = toNum(a);
  const nb = toNum(b);
  if (isError(na)) return na;
  if (isError(nb)) return nb;
  return [na, nb];
}

function addValues(a, b) {
  const pair = numPair(a, b);
  if (isError(pair)) return pair;
  const sum = pair[0] + pair[1];
  if (isDateText(a) !== isDateText(b) && (isDateText(a) || isDateText(b))) return serialToText(sum);
  return sum;
}

function subValues(a, b) {
  const pair = numPair(a, b);
  if (isError(pair)) return pair;
  const diff = pair[0] - pair[1];
  if (isDateText(a) && !isDateText(b)) return serialToText(diff);
  return diff;
}

function power(a, b) {
  if (a === 0 && b === 0) return '#NUM!';
  if (a === 0 && b < 0) return '#DIV/0!';
  if (a < 0 && Math.abs(b - Math.round(b)) > 1e-8) return '#NUM!';
  const r = a ** b;
  return Number.isFinite(r) ? r : '#NUM!';
}

function sheetQualifier(text, index) {
  let i = index - 1;
  while (i >= 0 && text[i] === ' ') i--;
  if (i < 0 || text[i] !== '!') return null;
  i--;
  while (i >= 0 && text[i] === ' ') i--;
  if (i < 0) return '';
  if (text[i] === "'") {
    i--;
    const chars = [];
    while (i >= 0) {
      if (text[i] === "'") {
        if (i > 0 && text[i - 1] === "'") {
          chars.push("'");
          i -= 2;
          continue;
        }
        return chars.reverse().join('');
      }
      chars.push(text[i]);
      i--;
    }
    return chars.reverse().join('');
  }
  const end = i + 1;
  while (i >= 0 && /[A-Za-z0-9_.\u4e00-\u9fff]/.test(text[i])) i--;
  if ((i >= 0 && text[i] === ':') || (i >= 0 && text[i] === ']')) return false;
  return text.slice(i + 1, end);
}

function previousEndpoint(text, index) {
  let i = index - 1;
  while (i >= 0 && text[i] === ' ') i--;
  if (i < 0 || text[i] !== ':') return null;
  i--;
  while (i >= 0 && text[i] === ' ') i--;
  if (i < 0) return null;
  const token = /(\$?[A-Za-z]{1,3}(?:\$?\d+)?|\$?\d+)$/.exec(text.slice(0, i + 1));
  if (!token) return null;
  return i + 1 - token[0].length;
}

function ownedSheet(text, index) {
  let at = index;
  for (let hop = 0; hop < 8; hop++) {
    const direct = sheetQualifier(text, at);
    if (direct !== null) return direct;
    const prev = previousEndpoint(text, at);
    if (prev == null) return null;
    at = prev;
  }
  return null;
}

function isRangeEdge(text, index, length) {
  let prev = index - 1;
  while (prev >= 0 && text[prev] === ' ') prev--;
  let next = index + length;
  while (next < text.length && text[next] === ' ') next++;
  return (prev >= 0 && text[prev] === ':') || text[next] === ':';
}

function refFollowsSheet(qualifier, change) {
  if (!change || !change.structural) return true;
  if (qualifier === false) return false;
  if (qualifier == null) return change.local !== false;
  const target = String(change.sheetName || '').trim().toLowerCase();
  const name = String(qualifier).trim().toLowerCase();
  if (!target || !name) return false;
  return name === target;
}

function movedRef(text, index, col, row, colAbs, rowAbs, change) {
  if (!refFollowsSheet(ownedSheet(text, index), change)) return null;
  const rowAt = change.rowAt || 0;
  const rowDelta = change.rowDelta || 0;
  const colAt = change.colAt || 0;
  const colDelta = change.colDelta || 0;
  const rowDelete = change.rowDelete || 0;
  const colDelete = change.colDelete || 0;
  const structural = !!change.structural;
  const followRow = !!row && (structural || !rowAbs);
  const followCol = !!col && (structural || !colAbs);
  let bad = false;
  if (followRow && rowAt && rowDelete && row >= rowAt && row < rowAt + rowDelete) bad = true;
  if (followCol && colAt && colDelete && col >= colAt && col < colAt + colDelete) bad = true;
  let nextRow = row;
  let nextCol = col;
  if (!bad && followRow && rowAt && nextRow >= rowAt) nextRow += rowDelta;
  if (!bad && followCol && colAt && nextCol >= colAt) nextCol += colDelta;
  if (bad || (row && nextRow < 1) || (col && nextCol < 1)) return '#REF!';
  let out = '';
  if (col) out += (colAbs ? '$' : '') + indexToCol(nextCol);
  if (row) out += (rowAbs ? '$' : '') + nextRow;
  return out;
}

function qualifierStart(text, index) {
  let i = index - 1;
  while (i >= 0 && text[i] === ' ') i--;
  if (i < 0 || text[i] !== '!') return index;
  i--;
  while (i >= 0 && text[i] === ' ') i--;
  if (i < 0) return index;
  if (text[i] === "'") {
    i--;
    while (i >= 0) {
      if (text[i] === "'") {
        if (i > 0 && text[i - 1] === "'") {
          i -= 2;
          continue;
        }
        return i;
      }
      i--;
    }
    return index;
  }
  while (i >= 0 && /[A-Za-z0-9_.\u4e00-\u9fff]/.test(text[i])) i--;
  if (i >= 0 && (text[i] === ':' || text[i] === ']')) return index;
  return i + 1;
}

function dropSheetPrefix(out, text, index) {
  const start = qualifierStart(text, index);
  if (start >= index) return out;
  const prefix = text.slice(start, index);
  return out.endsWith(prefix) ? out.slice(0, -prefix.length) : out;
}

function applyMoved(out, text, index, raw, moved) {
  if (moved === '#REF!' && !isRangeEdge(text, index, raw.length)) return dropSheetPrefix(out, text, index) + '#REF!';
  return out + (moved == null ? raw : moved);
}

function readAdjustEndpoint(text, index) {
  const prev = index > 0 ? text[index - 1] : '';
  if (/[A-Za-z0-9_]/.test(prev)) return null;
  const cell = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)/.exec(text.slice(index));
  if (cell) {
    const tail = text[index + cell[0].length] || '';
    if (/[A-Za-z_]/.test(tail) || tail === '(') return null;
    return {
      col: colToIndex(cell[2]),
      row: Number(cell[4]),
      colAbs: !!cell[1],
      rowAbs: !!cell[3],
      length: cell[0].length,
    };
  }
  const colOnly = /^(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_])/.exec(text.slice(index));
  if (colOnly && isRangeEdge(text, index, colOnly[0].length)) {
    return { col: colToIndex(colOnly[2]), row: 0, colAbs: !!colOnly[1], rowAbs: false, length: colOnly[0].length };
  }
  const rowOnly = /^(\$?)(\d{1,7})(?![\dA-Za-z_(])/.exec(text.slice(index));
  if (rowOnly && isRangeEdge(text, index, rowOnly[0].length)) {
    return { col: 0, row: Number(rowOnly[2]), colAbs: false, rowAbs: !!rowOnly[1], length: rowOnly[0].length };
  }
  return null;
}

function shiftAxis(start, end, at, delta, deleteCount) {
  let a = start;
  let b = end;
  const swapped = a > b;
  if (swapped) {
    const t = a;
    a = b;
    b = t;
  }
  let span;
  if (!at) span = [a, b];
  else if (!deleteCount) {
    if (a >= at) span = [a + delta, b + delta];
    else if (b >= at) span = [a, b + delta];
    else span = [a, b];
  } else {
    const n = deleteCount;
    if (b < at) span = [a, b];
    else if (a >= at + n) span = [a - n, b - n];
    else if (a >= at && b < at + n) span = null;
    else {
      const removed = Math.min(b, at + n - 1) - Math.max(a, at) + 1;
      const nextStart = a >= at ? at : a;
      const nextEnd = b - removed;
      span = nextEnd < nextStart ? null : [nextStart, nextEnd];
    }
  }
  if (!span) return null;
  if (span[0] < 1 || span[1] < 1) return null;
  return swapped ? [span[1], span[0]] : span;
}

function formatEndpoint(col, row, colAbs, rowAbs) {
  let out = '';
  if (col) out += (colAbs ? '$' : '') + indexToCol(col);
  if (row) out += (rowAbs ? '$' : '') + row;
  return out;
}

function sameKind(a, b) {
  if ((a.col && a.row) || (b.col && b.row)) return !!(a.col && a.row && b.col && b.row);
  if (a.col || b.col) return !!(a.col && b.col && !a.row && !b.row);
  return !!(a.row && b.row);
}

function tryStructuralRange(text, index, change) {
  const first = readAdjustEndpoint(text, index);
  if (!first) return null;
  let j = index + first.length;
  while (text[j] === ' ') j++;
  if (text[j] !== ':') return null;
  j++;
  while (text[j] === ' ') j++;
  if (sheetQualifier(text, j) != null) return null;
  const second = readAdjustEndpoint(text, j);
  if (!second || !sameKind(first, second)) return null;
  const tail = text[j + second.length] || '';
  if (/[A-Za-z0-9_(]/.test(tail)) return null;
  const end = j + second.length;
  if (!refFollowsSheet(ownedSheet(text, index), change)) {
    return { text: text.slice(index, end), next: end, ref: false };
  }
  const cols = first.col
    ? shiftAxis(first.col, second.col, change.colAt || 0, change.colDelta || 0, change.colDelete || 0)
    : null;
  if (first.col && !cols) return { text: '#REF!', next: end, ref: true };
  const rows = first.row
    ? shiftAxis(first.row, second.row, change.rowAt || 0, change.rowDelta || 0, change.rowDelete || 0)
    : null;
  if (first.row && !rows) return { text: '#REF!', next: end, ref: true };
  const left = formatEndpoint(cols ? cols[0] : 0, rows ? rows[0] : 0, first.colAbs, first.rowAbs);
  const right = formatEndpoint(cols ? cols[1] : 0, rows ? rows[1] : 0, second.colAbs, second.rowAbs);
  return { text: left + ':' + right, next: end, ref: false };
}

/** 插入或删除行列时，只移动落在切分点之后、并且属于这张表的引用。 */
export function adjustFormula(formula, change) {
  if (!formula || !change) return formula;
  let out = '';
  let i = 0;
  const s = String(formula);
  while (i < s.length) {
    if (s[i] === '"') {
      let j = i + 1;
      while (j < s.length) {
        if (s[j] === '"') {
          j++;
          if (s[j] === '"') {
            j++;
            continue;
          }
          break;
        }
        j++;
      }
      out += s.slice(i, j);
      i = j;
      continue;
    }
    if (change.structural) {
      const range = tryStructuralRange(s, i, change);
      if (range) {
        if (range.ref) out = dropSheetPrefix(out, s, i);
        out += range.text;
        i = range.next;
        continue;
      }
    }
    const prev = i > 0 ? s[i - 1] : '';
    const m = /^(\$?)([A-Za-z]{1,3})(\$?)(\d+)/.exec(s.slice(i));
    if (m && !/[A-Za-z0-9_]/.test(prev)) {
      const after = i + m[0].length;
      const tail = s[after] || '';
      if (/[A-Za-z_]/.test(tail)) {
        out += s[i];
        i++;
        continue;
      }
      if (tail === '(') {
        out += m[0];
        i = after;
        continue;
      }
      const moved = movedRef(s, i, colToIndex(m[2]), Number(m[4]), !!m[1], !!m[3], change);
      out = applyMoved(out, s, i, m[0], moved);
      i += m[0].length;
      continue;
    }
    if (!/[A-Za-z0-9_]/.test(prev)) {
      const colOnly = /^(\$?)([A-Za-z]{1,3})(?![A-Za-z0-9_])/.exec(s.slice(i));
      if (colOnly && isRangeEdge(s, i, colOnly[0].length)) {
        const moved = movedRef(s, i, colToIndex(colOnly[2]), 0, !!colOnly[1], false, change);
        out = applyMoved(out, s, i, colOnly[0], moved);
        i += colOnly[0].length;
        continue;
      }
      const rowOnly = /^(\$?)(\d{1,7})(?![\dA-Za-z_(])/.exec(s.slice(i));
      if (rowOnly && isRangeEdge(s, i, rowOnly[0].length)) {
        const moved = movedRef(s, i, 0, Number(rowOnly[2]), false, !!rowOnly[1], change);
        out = applyMoved(out, s, i, rowOnly[0], moved);
        i += rowOnly[0].length;
        continue;
      }
    }
    out += s[i];
    i++;
  }
  return out;
}

export function shiftFormulaBy(formula, dRow, dCol) {
  if (!dRow && !dCol) return formula;
  return adjustFormula(formula, {
    rowAt: 1,
    rowDelta: dRow,
    colAt: 1,
    colDelta: dCol,
  });
}

function sheetBounds(rg, sheet) {
  const maxR = Math.max(1, (sheet && sheet.rowCount) || 1);
  const maxC = Math.max(1, (sheet && sheet.colCount) || 1);
  let r1 = rg.r1;
  let r2 = rg.r2 || rg.r1;
  let c1 = rg.c1;
  let c2 = rg.c2 || rg.c1;
  if (!r1) {
    r1 = 1;
    r2 = maxR;
  }
  if (!c1) {
    c1 = 1;
    c2 = maxC;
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
  if (r1 < 1 || c1 < 1 || r2 < 1 || c2 < 1) return null;
  return { r1, c1, r2, c2 };
}

const sheetBooks = new WeakMap();

export function bindWorkbook(workbook) {
  const list = workbook && workbook.sheets || [];
  for (let i = 0; i < list.length; i++) sheetBooks.set(list[i], workbook);
}

function rangeHost(rg, ctx) {
  const current = ctx && ctx.sheet;
  if (!rg || !rg.sheet) return current;
  const book = current && sheetBooks.get(current);
  const list = book && book.sheets;
  if (!list) return null;
  const key = String(rg.sheet).replace(/^'+|'+$/g, '').toLowerCase();
  for (let i = 0; i < list.length; i++) {
    if (String(list[i].name || '').toLowerCase() === key) return list[i];
  }
  return null;
}

function wrongSheet(rg, ctx) {
  return !!(rg && rg.sheet && !rangeHost(rg, ctx));
}

function blankToZero(v) {
  return v == null ? 0 : v;
}

function scalar(v, ctx) {
  if (isError(v)) return v;
  if (!v || v.t !== 'range') return v;
  if (wrongSheet(v, ctx)) return '#REF!';
  const host = rangeHost(v, ctx);
  const b = sheetBounds(v, host);
  if (!b) return '#REF!';
  if (b.r1 === b.r2 && b.c1 === b.c2) return rangeValue(ctx, b.r1, b.c1, host);
  let r = null;
  let c = null;
  if (b.r1 === b.r2) r = b.r1;
  else if (ctx.row >= b.r1 && ctx.row <= b.r2) r = ctx.row;
  if (b.c1 === b.c2) c = b.c1;
  else if (ctx.col >= b.c1 && ctx.col <= b.c2) c = ctx.col;
  if (r == null || c == null) return '#VALUE!';
  return rangeValue(ctx, r, c, host);
}

function rangeValue(ctx, r, c, sheet) {
  const host = sheet || ctx.sheet;
  const cell = host.cells.get(r * 16384 + c);
  if (!cell || !cell.f || host !== ctx.sheet) return cell && cell.v != null ? cell.v : null;
  return ctx.cell(r, c);
}

function materialize(v, ctx) {
  if (isError(v)) return v;
  if (!v || v.t !== 'range') return v;
  if (wrongSheet(v, ctx)) return '#REF!';
  const host = rangeHost(v, ctx);
  const b = sheetBounds(v, host);
  if (!b) return '#REF!';
  if (b.r1 === b.r2 && b.c1 === b.c2) return rangeValue(ctx, b.r1, b.c1, host);
  const area = (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1);
  if (area > 250000) return '#NUM!';
  const grid = [];
  for (let r = b.r1; r <= b.r2; r++) {
    const row = [];
    for (let c = b.c1; c <= b.c2; c++) row.push(rangeValue(ctx, r, c, host));
    grid.push(row);
  }
  return grid;
}

function isMulti(v, ctx) {
  if (Array.isArray(v)) {
    if (!v.length) return false;
    if (Array.isArray(v[0])) return !(v.length === 1 && v[0].length === 1);
    return v.length !== 1;
  }
  if (!v || v.t !== 'range') return false;
  const b = sheetBounds(v, rangeHost(v, ctx) || ctx.sheet);
  if (!b) return false;
  return !(b.r1 === b.r2 && b.c1 === b.c2);
}

function asGrid(v, ctx) {
  const raw = v && v.t === 'range' ? materialize(v, ctx) : v;
  if (isError(raw)) return raw;
  if (Array.isArray(raw)) {
    if (!raw.length) return [[]];
    if (!Array.isArray(raw[0])) return [raw];
    return raw;
  }
  return [[raw]];
}

function zipValues(a, b, op, ctx) {
  const ga = asGrid(a, ctx);
  const gb = asGrid(b, ctx);
  if (isError(ga)) return ga;
  if (isError(gb)) return gb;
  const rows = Math.max(ga.length, gb.length);
  const cols = Math.max(widthOf(ga), widthOf(gb));
  const out = [];
  for (let r = 0; r < rows; r++) {
    const row = [];
    for (let c = 0; c < cols; c++) row.push(op(pickGrid(ga, r, c), pickGrid(gb, r, c)));
    out.push(row);
  }
  if (out.length === 1 && out[0].length === 1) return out[0][0];
  return out;
}

function widthOf(grid) {
  let width = 0;
  for (let i = 0; i < grid.length; i++) width = Math.max(width, (grid[i] || []).length);
  return width;
}

function pickGrid(grid, r, c) {
  if (grid.length !== 1 && r >= grid.length) return '#N/A';
  const row = grid[grid.length === 1 ? 0 : r] || [];
  if (row.length !== 1 && c >= row.length) return '#N/A';
  return row[row.length === 1 ? 0 : c];
}

function applyBinary(left, right, op, ctx) {
  const a = left(ctx);
  const b = right(ctx);
  if (isError(a)) return a;
  if (isError(b)) return b;
  if (isMulti(a, ctx) || isMulti(b, ctx)) return zipValues(a, b, op, ctx);
  return op(scalar(a, ctx), scalar(b, ctx));
}

function walkSum(v, ctx, mode) {
  if (isError(v)) return v;
  if (v && v.t === 'range') {
    if (wrongSheet(v, ctx)) return '#REF!';
    const host = rangeHost(v, ctx);
    const b = sheetBounds(v, host);
    if (!b) return '#REF!';
    const area = (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1);
    if (area > 250000) return '#NUM!';
    let total = 0;
    for (let r = b.r1; r <= b.r2; r++) {
      for (let c = b.c1; c <= b.c2; c++) {
        const cell = rangeValue(ctx, r, c, host);
        if (isError(cell)) return cell;
        if (cell == null || cell === '' || typeof cell === 'boolean') continue;
        if (typeof cell === 'string' && !isDateText(cell)) continue;
        const n = toNum(cell);
        if (isError(n)) return n;
        total += n;
      }
    }
    return total;
  }
  if (Array.isArray(v)) {
    let total = 0;
    for (let i = 0; i < v.length; i++) {
      const part = walkSum(v[i], ctx, 'array');
      if (isError(part)) return part;
      total += part;
    }
    return total;
  }
  if (v == null) return 0;
  if (v === '') return '#VALUE!';
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string' && mode === 'array' && !numericText(v) && !isDateText(v)) return '#VALUE!';
  const n = toNum(v);
  return isError(n) ? n : n;
}

function walkAvg(v, ctx, acc, fromRange) {
  if (isError(v)) return v;
  if (v && v.t === 'range') {
    if (wrongSheet(v, ctx)) return '#REF!';
    const host = rangeHost(v, ctx);
    const b = sheetBounds(v, host);
    if (!b) return '#REF!';
    const area = (b.r2 - b.r1 + 1) * (b.c2 - b.c1 + 1);
    if (area > 250000) return '#NUM!';
    for (let r = b.r1; r <= b.r2; r++) {
      for (let c = b.c1; c <= b.c2; c++) {
        const cell = rangeValue(ctx, r, c, host);
        if (isError(cell)) return cell;
        if (cell == null || cell === '' || typeof cell === 'boolean') continue;
        if (typeof cell === 'string') {
          if (!isDateText(cell)) continue;
          const serial = toNum(cell);
          if (isError(serial)) return serial;
          acc.sum += serial;
          acc.count++;
          continue;
        }
        if (typeof cell === 'number' && Number.isFinite(cell)) {
          acc.sum += cell;
          acc.count++;
        } else if (isError(cell)) return cell;
      }
    }
    return null;
  }
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) {
      const err = walkAvg(v[i], ctx, acc, false);
      if (isError(err)) return err;
    }
    return null;
  }
  if (v == null) return null;
  if (v === '') return fromRange ? null : '#VALUE!';
  if (typeof v === 'boolean') {
    if (!fromRange) {
      acc.sum += v ? 1 : 0;
      acc.count++;
    }
    return null;
  }
  if (typeof v === 'string') {
    if (fromRange) return null;
    return '#VALUE!';
  }
  const n = toNum(v);
  if (isError(n)) return n;
  acc.sum += n;
  acc.count++;
  return null;
}

function callLambda(lambda, argFns, ctx) {
  const child = {
    cell: ctx.cell,
    row: ctx.row,
    col: ctx.col,
    sheet: ctx.sheet,
    vars: { ...(lambda.closure || {}) },
  };
  for (let n = 0; n < lambda.names.length; n++) {
    let v = argFns[n] ? argFns[n](ctx) : null;
    if (v && v.t === 'range') v = scalar(v, ctx);
    child.vars[lambda.names[n]] = v;
  }
  return lambda.body(child);
}

function addressToRange(text) {
  let s = String(text || '').trim();
  let sheetName = '';
  if (s.charAt(0) === "'") {
    const m = /^'((?:[^']|'')*)'!([\s\S]+)$/.exec(s);
    if (!m) return null;
    sheetName = m[1].replace(/''/g, "'");
    s = m[2];
  } else if (s.includes('!')) {
    const at = s.lastIndexOf('!');
    sheetName = s.slice(0, at);
    s = s.slice(at + 1);
  }
  const parts = s.split(':');
  if (!parts.length || parts.length > 2) return null;
  const a = endpoint(parts[0]);
  const b = parts[1] ? endpoint(parts[1]) : a;
  if (!a || !b) return null;
  return {
    t: 'range',
    sheet: sheetName,
    r1: a.row,
    c1: a.col,
    r2: b.row || a.row,
    c2: b.col || a.col,
  };
}

function endpoint(text) {
  const s = String(text || '').replace(/\$/g, '').trim();
  const both = /^([A-Za-z]{1,3})(\d+)$/.exec(s);
  if (both) return { col: colToIndex(both[1]), row: Number(both[2]) };
  const col = /^([A-Za-z]{1,3})$/.exec(s);
  if (col) return { col: colToIndex(col[1]), row: 0 };
  const row = /^(\d+)$/.exec(s);
  if (row) return { col: 0, row: Number(row[1]) };
  return null;
}

function normalizeFormulaText(formula) {
  let out = '';
  for (let p = 0; p < formula.length; p++) {
    const ch = formula[p];
    if (ch === '"') {
      out += ch;
      p++;
      while (p < formula.length) {
        out += formula[p];
        if (formula[p] === '"') {
          if (formula[p + 1] === '"') {
            out += formula[p + 1];
            p += 2;
            continue;
          }
          break;
        }
        p++;
      }
      continue;
    }
    const code = ch.charCodeAt(0);
    if (code >= 0xFF10 && code <= 0xFF19) {
      out += String.fromCharCode(code - 0xFF10 + 48);
      continue;
    }
    if (ch === '（') out += '(';
    else if (ch === '）') out += ')';
    else if (ch === '＋') out += '+';
    else if (ch === '－' || ch === '−') out += '-';
    else if (ch === '＊' || ch === '×') out += '*';
    else if (ch === '／' || ch === '÷') out += '/';
    else if (ch === '＝') out += '=';
    else if (ch === '＞') out += '>';
    else if (ch === '＜') out += '<';
    else if (ch === '％') out += '%';
    else if (ch === '≥') out += '>=';
    else if (ch === '≤') out += '<=';
    else if (ch === '≠') out += '<>';
    else if (ch === '，') out += ',';
    else if (ch === '；') out += ';';
    else if (ch === '\u3000') out += ' ';
    else out += ch;
  }
  return out;
}

function compileFormula(formula) {
  const s = normalizeFormulaText(String(formula || '').trim().replace(/^=/, ''));
  let i = 0;
  const scope = [];

  function skip() {
    while (i < s.length) {
      const code = s.charCodeAt(i);
      if (code === 32 || code === 10 || code === 13 || code === 9 || code === 160) i++;
      else break;
    }
  }
  function inScope(name) {
    const key = String(name || '').toUpperCase();
    for (let n = scope.length - 1; n >= 0; n--) {
      if (scope[n].has(key)) return true;
    }
    return false;
  }
  function parseExpr() {
    return parseCmp();
  }
  function parseCmp() {
    let left = parseConcat();
    skip();
    const op = matchCmp();
    if (!op) return left;
    const right = parseConcat();
    return (ctx) => applyBinary(left, right, (a, b) => compare(a, b, op), ctx);
  }
  function matchCmp() {
    const two = s.slice(i, i + 2);
    if (two === '>=' || two === '<=' || two === '<>') {
      i += 2;
      return two;
    }
    const one = s[i];
    if (one === '>' || one === '<' || one === '=') {
      i++;
      return one;
    }
    return '';
  }
  function parseConcat() {
    let left = parseAdd();
    for (;;) {
      skip();
      if (s[i] !== '&') break;
      i++;
      const right = parseAdd();
      const prev = left;
      left = (ctx) => applyBinary(prev, right, (a, b) => {
        if (isError(a)) return a;
        if (isError(b)) return b;
        return textOf(a) + textOf(b);
      }, ctx);
    }
    return left;
  }
  function parseAdd() {
    let left = parseMul();
    for (;;) {
      skip();
      const op = s[i];
      if (op !== '+' && op !== '-') break;
      i++;
      const right = parseMul();
      const prev = left;
      left = (ctx) => applyBinary(prev, right, op === '+' ? addValues : subValues, ctx);
    }
    return left;
  }
  function parseMul() {
    let left = parsePow();
    for (;;) {
      skip();
      const op = s[i];
      if (op !== '*' && op !== '/') break;
      i++;
      const right = parsePow();
      const prev = left;
      left = (ctx) => applyBinary(prev, right, (a, b) => {
        const pair = numPair(a, b);
        if (isError(pair)) return pair;
        if (op === '/' && pair[1] === 0) return '#DIV/0!';
        return op === '*' ? pair[0] * pair[1] : pair[0] / pair[1];
      }, ctx);
    }
    return left;
  }
  function parsePow() {
    const left = parseUnary();
    skip();
    if (s[i] !== '^') return left;
    i++;
    const right = parsePow();
    return (ctx) => applyBinary(left, right, (a, b) => {
      const pair = numPair(a, b);
      if (isError(pair)) return pair;
      return power(pair[0], pair[1]);
    }, ctx);
  }
  function parseUnary() {
    skip();
    if (s[i] === '@') {
      i++;
      return parseUnary();
    }
    if (s[i] === '+') {
      i++;
      return parseUnary();
    }
    if (s[i] === '-') {
      i++;
      const inner = parseUnary();
      return (ctx) => {
        const v = inner(ctx);
        if (isMulti(v, ctx)) return zipValues(v, 0, (a) => {
          const n = toNum(a);
          return isError(n) ? n : -n;
        }, ctx);
        const n = toNum(scalar(v, ctx));
        return isError(n) ? n : -n;
      };
    }
    return parsePostfix();
  }
  function parsePostfix() {
    let node = parsePrimary();
    for (;;) {
      skip();
      if (s[i] === '(') {
        i++;
        const args = parseArgList();
        const fn = node;
        node = (ctx) => {
          const callee = fn(ctx);
          if (!callee || callee.t !== 'lambda') return '#VALUE!';
          return callLambda(callee, args, ctx);
        };
        continue;
      }
      if (s[i] === '%') {
        i++;
        const inner = node;
        node = (ctx) => {
          const v = inner(ctx);
          if (isMulti(v, ctx)) return zipValues(v, 0, (a) => {
            const n = toNum(a);
            return isError(n) ? n : n / 100;
          }, ctx);
          const n = toNum(scalar(v, ctx));
          return isError(n) ? n : n / 100;
        };
        continue;
      }
      break;
    }
    return node;
  }
  function blankArg() {
    return null;
  }
  blankArg.blankArg = true;
  function parseArgList() {
    const args = [];
    skip();
    if (s[i] === ')') {
      i++;
      return args;
    }
    for (;;) {
      skip();
      if (s[i] === ',' || s[i] === ';' || s[i] === '，' || s[i] === ')') args.push(blankArg);
      else args.push(parseExpr());
      skip();
      if (s[i] === ',' || s[i] === ';' || s[i] === '，') {
        i++;
        continue;
      }
      break;
    }
    if (s[i] !== ')') throw new Error('函数括号不匹配');
    i++;
    return args;
  }
  function parseLet() {
    const pairs = [];
    const mine = new Set();
    scope.push(mine);
    try {
      for (;;) {
        skip();
        const saved = i;
        const id = /^([A-Za-z_\u4e00-\u9fff][A-Za-z0-9_\u4e00-\u9fff]*)/.exec(s.slice(i));
        if (id) {
          let k = i + id[0].length;
          while (s[k] === ' ') k++;
          if (s[k] === ',' || s[k] === '，') {
            const name = id[1].toUpperCase();
            if (/^[A-Z]{1,3}\d+$/.test(name)) throw new Error('名称不能是单元格');
            i = k + 1;
            const value = parseExpr();
            mine.add(name);
            pairs.push({ name, value });
            skip();
            if (s[i] === ',' || s[i] === ';' || s[i] === '，') {
              i++;
              continue;
            }
            throw new Error('LET 缺少计算式');
          }
        }
        i = saved;
        const calc = parseExpr();
        skip();
        if (s[i] !== ')') throw new Error('函数括号不匹配');
        i++;
        return (ctx) => {
          if (!ctx.vars) ctx.vars = {};
          const prev = {};
          for (let n = 0; n < pairs.length; n++) {
            prev[pairs[n].name] = ctx.vars[pairs[n].name];
            ctx.vars[pairs[n].name] = pairs[n].value(ctx);
          }
          const out = calc(ctx);
          for (let n = 0; n < pairs.length; n++) {
            if (prev[pairs[n].name] === undefined) delete ctx.vars[pairs[n].name];
            else ctx.vars[pairs[n].name] = prev[pairs[n].name];
          }
          return out;
        };
      }
    } finally {
      scope.pop();
    }
  }
  function parseLambda() {
    const names = [];
    const mine = new Set();
    scope.push(mine);
    try {
      for (;;) {
        skip();
        const saved = i;
        const id = /^([A-Za-z_\u4e00-\u9fff][A-Za-z0-9_\u4e00-\u9fff]*)/.exec(s.slice(i));
        if (id) {
          let k = i + id[0].length;
          while (s[k] === ' ') k++;
          if (s[k] === ',' || s[k] === '，') {
            const name = id[1].toUpperCase();
            i = k + 1;
            mine.add(name);
            names.push(name);
            continue;
          }
        }
        i = saved;
        const body = parseExpr();
        skip();
        if (s[i] !== ')') throw new Error('函数括号不匹配');
        i++;
        const bound = names.slice();
        return (ctx) => ({ t: 'lambda', names: bound, body, closure: { ...(ctx.vars || {}) } });
      }
    } finally {
      scope.pop();
    }
  }
  function parsePrimary() {
    skip();
    if (s[i] === '(') {
      i++;
      const inner = parseExpr();
      skip();
      if (s[i] !== ')') throw new Error('括号不匹配');
      i++;
      return inner;
    }
    if (s[i] === '"') {
      i++;
      let text = '';
      while (i < s.length) {
        if (s[i] === '"') {
          if (s[i + 1] === '"') {
            text += '"';
            i += 2;
            continue;
          }
          i++;
          break;
        }
        text += s[i];
        i++;
      }
      return () => text;
    }
    if (s[i] === '{') return parseArray();
    if (s[i] === '#') {
      const err = /^(#NULL!|#DIV\/0!|#VALUE!|#REF!|#NAME\?|#NUM!|#N\/A|#GETTING_DATA|#SPILL!|#CALC!|#CYCLE!)/i.exec(s.slice(i));
      if (err) {
        i += err[0].length;
        const code = err[1].toUpperCase();
        return () => code;
      }
    }
    const ref = tryRef();
    if (ref) return () => ref;
    if (s[i] === '.' || (s[i] >= '0' && s[i] <= '9')) {
      const num = /^(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i));
      if (num) {
        i += num[0].length;
        const n = Number(num[0]);
        return () => n;
      }
    }
    const ident = /^([A-Za-z_\u4e00-\u9fff][A-Za-z0-9._\u4e00-\u9fff]*)/.exec(s.slice(i));
    if (ident) {
      const raw = ident[1];
      i += raw.length;
      skip();
      if (s[i] === '(') {
        i++;
        const upper = canonName(raw);
        if (upper === 'LET') return parseLet();
        if (upper === 'LAMBDA') return parseLambda();
        return compileCall(upper, parseArgList());
      }
      if (inScope(raw)) {
        const key = raw.toUpperCase();
        return (ctx) => (ctx.vars ? ctx.vars[key] : null);
      }
      const upper = raw.toUpperCase();
      if (upper === 'TRUE') return () => true;
      if (upper === 'FALSE') return () => false;
      return () => '#NAME?';
    }
    throw new Error('无法解析:' + s.slice(i, i + 12));
  }
  function parseArray() {
    i++;
    const rows = [];
    let row = [];
    for (;;) {
      skip();
      if (s[i] === '}') throw new Error('数组常量格式不正确');
      row.push(parseExpr());
      skip();
      if (s[i] === ',' || s[i] === '，') {
        i++;
        continue;
      }
      if (s[i] === ';') {
        i++;
        rows.push(row);
        row = [];
        continue;
      }
      if (s[i] === '}') {
        i++;
        rows.push(row);
        break;
      }
      throw new Error('数组常量格式不正确');
    }
    return (ctx) => {
      const grid = rows.map((line) => line.map((fn) => scalar(fn(ctx), ctx)));
      if (grid.length === 1 && grid[0].length === 1) return grid[0][0];
      return grid;
    };
  }
  function tryRef() {
    const saved = i;
    let sheetName = '';
    if (s[i] === "'") {
      const m = /^'((?:[^']|'')*)'!/.exec(s.slice(i));
      if (!m) return null;
      sheetName = m[1].replace(/''/g, "'");
      i += m[0].length;
    } else {
      const m = /^([A-Za-z_\u4e00-\u9fff][A-Za-z0-9._\u4e00-\u9fff]*)!/.exec(s.slice(i));
      if (m) {
        sheetName = m[1];
        i += m[0].length;
      }
    }
    const first = readEndpoint();
    if (!first) {
      i = saved;
      return null;
    }
    const after = i;
    skip();
    if (s[i] === ':') {
      i++;
      skip();
      const second = readEndpoint();
      if (!second || identContinues()) {
        i = saved;
        return null;
      }
      return makeRange(sheetName, first, second);
    }
    i = after;
    if (!first.row || !first.col || s[i] === '(' || identContinues()) {
      i = saved;
      return null;
    }
    return makeRange(sheetName, first, first);
  }
  function identContinues() {
    return /[A-Za-z_\u4e00-\u9fff]/.test(s[i] || '');
  }
  function readEndpoint() {
    const saved = i;
    let colAbs = false;
    if (s[i] === '$') {
      colAbs = true;
      i++;
    }
    const letters = /^([A-Za-z]{1,3})/.exec(s.slice(i));
    if (letters) {
      const col = colToIndex(letters[1]);
      if (col > 16384) {
        i = saved;
        return null;
      }
      i += letters[0].length;
      let rowAbs = false;
      if (s[i] === '$') {
        rowAbs = true;
        i++;
      }
      const digits = /^(\d{1,7})/.exec(s.slice(i));
      if (digits) {
        const row = Number(digits[1]);
        if (row < 1) {
          i = saved;
          return null;
        }
        i += digits[0].length;
        return { col, row, colAbs, rowAbs };
      }
      return { col, row: 0, colAbs, rowAbs: false };
    }
    const digits = /^(\d{1,7})/.exec(s.slice(i));
    if (digits) {
      i += digits[0].length;
      return { col: 0, row: Number(digits[1]), colAbs: false, rowAbs: colAbs };
    }
    i = saved;
    return null;
  }
  function makeRange(sheetName, a, b) {
    return {
      t: 'range',
      sheet: sheetName,
      r1: a.row,
      c1: a.col,
      r2: b.row || a.row,
      c2: b.col || a.col,
    };
  }
  function one(arg, ctx) {
    if (!arg) return null;
    return scalar(arg(ctx), ctx);
  }
  function compileCall(name, args) {
    if (name === 'IF') {
      return (ctx) => {
        const cond = one(args[0], ctx);
        if (isError(cond)) return cond;
        const yes = truthy(cond);
        if (isError(yes)) return yes;
        const branch = yes ? args[1] : args[2];
        if (!branch) return !!yes;
        const picked = branch(ctx);
        return picked == null ? 0 : picked;
      };
    }
    if (name === 'IFS') {
      return (ctx) => {
        for (let n = 0; n + 1 < args.length; n += 2) {
          const cond = one(args[n], ctx);
          if (isError(cond)) return cond;
          const yes = truthy(cond);
          if (isError(yes)) return yes;
        if (yes) return blankToZero(args[n + 1](ctx));
        }
        return '#N/A';
      };
    }
    if (name === 'IFERROR' || name === 'IFNA') {
      return (ctx) => {
        let value;
        try {
          value = args[0] ? args[0](ctx) : null;
          value = scalar(value, ctx);
        } catch (e) {
          value = '#VALUE!';
        }
        const hit = name === 'IFNA' ? value === '#N/A' : isError(value);
        if (!hit) return blankToZero(value);
        return args[1] ? blankToZero(args[1](ctx)) : 0;
      };
    }
    if (name === 'SWITCH') {
      return (ctx) => {
        const expr = one(args[0], ctx);
        if (isError(expr)) return expr;
        for (let n = 1; n + 1 < args.length; n += 2) {
          const sample = one(args[n], ctx);
          if (isError(sample)) return sample;
          if (looseEqual(expr, sample)) return blankToZero(args[n + 1](ctx));
        }
        if (args.length > 1 && (args.length - 1) % 2 === 1) return blankToZero(args[args.length - 1](ctx));
        return '#N/A';
      };
    }
    if (name === 'CHOOSE') {
      return (ctx) => {
        const n = toNum(one(args[0], ctx));
        if (isError(n)) return n;
        const idx = Math.trunc(n);
        if (idx < 1 || idx >= args.length) return '#VALUE!';
        return blankToZero(args[idx](ctx));
      };
    }
    if (name === 'SUM') {
      return (ctx) => {
        let total = 0;
        for (let n = 0; n < args.length; n++) {
          const part = walkSum(args[n](ctx), ctx, 'scalar');
          if (isError(part)) return part;
          total += part;
        }
        return total;
      };
    }
    if (name === 'AVERAGE') {
      return (ctx) => {
        const acc = { sum: 0, count: 0 };
        for (let n = 0; n < args.length; n++) {
          const fn = args[n];
          const raw = fn(ctx);
          if (raw == null && fn.blankArg) {
            acc.count++;
            continue;
          }
          const err = walkAvg(raw, ctx, acc, false);
          if (isError(err)) return err;
        }
        if (!acc.count) return '#DIV/0!';
        return acc.sum / acc.count;
      };
    }
    if (name === 'MOD') {
      return (ctx) => {
        const n = toNum(one(args[0], ctx));
        const d = toNum(args[1] ? one(args[1], ctx) : 0);
        if (isError(n)) return n;
        if (isError(d)) return d;
        if (d === 0) return '#DIV/0!';
        return n - d * Math.floor(n / d);
      };
    }
    if (name === 'ROUND' || name === 'ROUNDUP' || name === 'ROUNDDOWN') {
      return (ctx) => {
        const n = toNum(one(args[0], ctx));
        const d = toNum(args[1] ? one(args[1], ctx) : 0);
        if (isError(n)) return n;
        if (isError(d)) return d;
        const mode = name === 'ROUNDUP' ? 'up' : name === 'ROUNDDOWN' ? 'down' : 'half';
        return roundDigits(n, d, mode);
      };
    }
    if (name === 'ROW' || name === 'COLUMN' || name === 'ROWS' || name === 'COLUMNS') {
      return (ctx) => {
        if ((name === 'ROW' || name === 'COLUMN') && !args.length) return name === 'ROW' ? ctx.row : ctx.col;
        const raw = args[0] ? args[0](ctx) : null;
        const rg = raw && raw.t === 'range' ? raw : null;
        if (!rg) return '#VALUE!';
        if (wrongSheet(rg, ctx)) return '#REF!';
        const b = sheetBounds(rg, rangeHost(rg, ctx));
        if (!b) return '#REF!';
        if (name === 'ROW') return b.r1;
        if (name === 'COLUMN') return b.c1;
        if (name === 'ROWS') return b.r2 - b.r1 + 1;
        return b.c2 - b.c1 + 1;
      };
    }
    if (name === 'OFFSET') {
      return (ctx) => {
        const raw = args[0] ? args[0](ctx) : null;
        if (!raw || raw.t !== 'range') return '#VALUE!';
        if (wrongSheet(raw, ctx)) return '#REF!';
        const b = sheetBounds(raw, rangeHost(raw, ctx));
        if (!b) return '#REF!';
        const dr = toNum(args[1] ? one(args[1], ctx) : 0);
        const dc = toNum(args[2] ? one(args[2], ctx) : 0);
        if (isError(dr)) return dr;
        if (isError(dc)) return dc;
        const height = args[3] ? toNum(one(args[3], ctx)) : b.r2 - b.r1 + 1;
        const width = args[4] ? toNum(one(args[4], ctx)) : b.c2 - b.c1 + 1;
        if (isError(height)) return height;
        if (isError(width)) return width;
        const r1 = b.r1 + Math.trunc(dr);
        const c1 = b.c1 + Math.trunc(dc);
        const h = Math.trunc(height);
        const w = Math.trunc(width);
        if (r1 < 1 || c1 < 1 || h < 1 || w < 1) return '#REF!';
        return { t: 'range', sheet: raw.sheet, r1, c1, r2: r1 + h - 1, c2: c1 + w - 1 };
      };
    }
    if (name === 'INDIRECT') {
      return (ctx) => {
        const text = one(args[0], ctx);
        if (isError(text)) return text;
        const rg = addressToRange(textOf(text));
        return rg || '#REF!';
      };
    }
    if (name === 'MAP' || name === 'BYROW' || name === 'BYCOL') {
      return (ctx) => {
        const grid = asGrid(args[0] ? args[0](ctx) : null, ctx);
        if (isError(grid)) return grid;
        const fn = args[1] ? args[1](ctx) : null;
        if (!fn || fn.t !== 'lambda') return '#VALUE!';
        if (name === 'MAP') {
          return grid.map((row) => row.map((value) => callLambda(fn, [() => value], ctx)));
        }
        if (name === 'BYCOL') {
          const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
          const out = [];
          for (let c = 0; c < width; c++) {
            const col = grid.map((row) => row[c]);
            out.push(callLambda(fn, [() => col], ctx));
          }
          return [out];
        }
        return grid.map((row) => [callLambda(fn, [() => row], ctx)]);
      };
    }
    return (ctx) => {
      const vals = [];
      for (let n = 0; n < args.length; n++) vals.push(materialize(args[n](ctx), ctx));
      return callExcel(name, vals);
    };
  }

  const ast = parseExpr();
  skip();
  if (i < s.length) throw new Error('公式尾部无法识别');
  return ast;
}

function compiled(cell) {
  const text = cell.f;
  const hit = fnCache.get(text);
  if (hit) {
    fnCache.delete(text);
    fnCache.set(text, hit);
    return hit;
  }
  let ast;
  try {
    ast = { fn: compileFormula(text), bad: false };
  } catch (e) {
    ast = { fn: () => '#VALUE!', bad: true };
  }
  fnCache.set(text, ast);
  if (fnCache.size > FN_CACHE_MAX) fnCache.delete(fnCache.keys().next().value);
  return ast;
}

export function getAst(cell) {
  if (!cell || !cell.f) return null;
  return compiled(cell).fn;
}

function finish(v, ctx) {
  if (v && v.t === 'range') v = scalar(v, ctx);
  if (Array.isArray(v)) {
    if (v.length === 1 && Array.isArray(v[0]) && v[0].length === 1) v = v[0][0];
    else if (v.length === 1 && !Array.isArray(v[0])) v = v[0];
    else return '#SPILL!';
  }
  v = normalizeExcel(v);
  if (v == null) v = 0;
  if (typeof v === 'number' && Number.isFinite(v)) v = cleanNum(v);
  return v;
}

const VOLATILE_FNS = new Set(['INDIRECT', 'OFFSET', 'RAND', 'RANDBETWEEN', 'NOW', 'TODAY', 'RANDARRAY', 'CELL', 'INFO']);
const depCache = new WeakMap();
const calcEpoch = new WeakMap();
const calcTail = new WeakMap();

function readEndpointAt(text, start) {
  let i = start;
  if (text[i] === '$') i++;
  const letters = /^([A-Za-z]{1,3})/.exec(text.slice(i));
  if (letters) {
    const col = colToIndex(letters[1]);
    if (col > 16384) return null;
    i += letters[0].length;
    if (text[i] === '$') i++;
    const digits = /^(\d{1,7})/.exec(text.slice(i));
    if (digits) {
      const row = Number(digits[1]);
      if (row < 1) return null;
      return { col, row, next: i + digits[0].length };
    }
    return { col, row: 0, next: i };
  }
  const digits = /^(\d{1,7})/.exec(text.slice(i));
  if (!digits) return null;
  const row = Number(digits[1]);
  if (row < 1) return null;
  return { col: 0, row, next: i + digits[0].length };
}

function spanOf(a, b) {
  let r1 = a.row;
  let r2 = b.row;
  let c1 = a.col;
  let c2 = b.col;
  if (r1 && r2 && r1 > r2) {
    const t = r1;
    r1 = r2;
    r2 = t;
  }
  if (!r1 || !r2) {
    r1 = 0;
    r2 = 0;
  }
  if (c1 && c2 && c1 > c2) {
    const t = c1;
    c1 = c2;
    c2 = t;
  }
  if (!c1 || !c2) {
    c1 = 0;
    c2 = 0;
  }
  return { r1, c1, r2, c2 };
}

function readRefAt(text, start) {
  const first = readEndpointAt(text, start);
  if (!first) return null;
  let j = first.next;
  while (text[j] === ' ') j++;
  if (text[j] === ':') {
    j++;
    while (text[j] === ' ') j++;
    const second = readEndpointAt(text, j);
    if (!second) return null;
    const tail = text[second.next] || '';
    if (/[A-Za-z_\u4e00-\u9fff(]/.test(tail)) return null;
    return { next: second.next, range: spanOf(first, second) };
  }
  if (!first.row || !first.col) return null;
  const tail = text[first.next] || '';
  if (/[A-Za-z_\u4e00-\u9fff(]/.test(tail)) return null;
  return { next: first.next, range: spanOf(first, first) };
}

function collectDeps(formula, sheetName) {
  const text = normalizeFormulaText(String(formula || ''));
  const localName = String(sheetName || '').toLowerCase();
  const ranges = [];
  let volatile = false;
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '"') {
      i++;
      while (i < text.length) {
        if (text[i] === '"') {
          i++;
          if (text[i] === '"') {
            i++;
            continue;
          }
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === "'") {
      const quoted = /^'((?:[^']|'')*)'!/.exec(text.slice(i));
      if (quoted) {
        const name = quoted[1].replace(/''/g, "'");
        i += quoted[0].length;
        const ref = readRefAt(text, i);
        if (ref) {
          if (name.toLowerCase() === localName) ranges.push(ref.range);
          i = ref.next;
        }
        continue;
      }
    }
    if (/[A-Za-z_\u4e00-\u9fff]/.test(ch)) {
      const ident = /^[A-Za-z_\u4e00-\u9fff][A-Za-z0-9._\u4e00-\u9fff]*/.exec(text.slice(i));
      if (ident) {
        const name = ident[0];
        let j = i + name.length;
        while (text[j] === ' ') j++;
        if (text[j] === '(') {
          if (VOLATILE_FNS.has(canonName(name))) volatile = true;
          i += name.length;
          continue;
        }
        if (text[j] === '!') {
          const local = name.toLowerCase() === localName;
          i = j + 1;
          const ref = readRefAt(text, i);
          if (ref) {
            if (local) ranges.push(ref.range);
            i = ref.next;
          }
          continue;
        }
        const ref = readRefAt(text, i);
        if (ref) {
          ranges.push(ref.range);
          i = ref.next;
          continue;
        }
        i += name.length;
        continue;
      }
    }
    if (ch === '$' || (ch >= '0' && ch <= '9')) {
      const ref = readRefAt(text, i);
      if (ref) {
        ranges.push(ref.range);
        i = ref.next;
        continue;
      }
    }
    i++;
  }
  return { ranges, volatile };
}

function addCellDep(box, formulaKey, prec) {
  let list = box.cells.get(prec);
  if (!list) {
    list = [];
    box.cells.set(prec, list);
  }
  list.push(formulaKey);
}

function addRange(box, key, rg) {
  if (rg.r1 && rg.c1 && rg.r1 === rg.r2 && rg.c1 === rg.c2) {
    addCellDep(box, key, rg.r1 * 16384 + rg.c1);
    return;
  }
  box.rects.push(rg.r1, rg.c1, rg.r2, rg.c2, key);
}

function addFormulaDeps(box, key, formula, sheetName) {
  const info = collectDeps(formula, sheetName);
  for (let i = 0; i < info.ranges.length; i++) addRange(box, key, info.ranges[i]);
  if (info.volatile) box.volatile.push(key);
  box.formulas.add(key);
}

function removeFormulaDeps(box, key) {
  if (!box.formulas.has(key)) return;
  box.formulas.delete(key);
  box.cells.forEach((list) => {
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] === key) list.splice(i, 1);
    }
  });
  if (box.rects.length) {
    const next = [];
    for (let i = 0; i < box.rects.length; i += 5) {
      if (box.rects[i + 4] !== key) {
        next.push(box.rects[i], box.rects[i + 1], box.rects[i + 2], box.rects[i + 3], box.rects[i + 4]);
      }
    }
    box.rects = next;
  }
  const vol = box.volatile;
  for (let i = vol.length - 1; i >= 0; i--) {
    if (vol[i] === key) vol.splice(i, 1);
  }
}

function emptyDeps() {
  return { cells: new Map(), rects: [], volatile: [], formulas: new Set() };
}

async function buildDepIndex(sheet, token) {
  const box = emptyDeps();
  let seen = 0;
  for (const [k, cell] of sheet.cells) {
    if (cell && cell.f) addFormulaDeps(box, k, cell.f, sheet.name);
    if ((++seen & 4095) === 0) {
      if (calcEpoch.get(sheet) !== token) return null;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  return box;
}

function depIndexSync(sheet) {
  let box = depCache.get(sheet);
  if (!box) {
    box = emptyDeps();
    for (const [k, cell] of sheet.cells) {
      if (cell && cell.f) addFormulaDeps(box, k, cell.f, sheet.name);
    }
    depCache.set(sheet, box);
  }
  return box;
}

export function invalidateDeps(sheet) {
  if (!sheet) return;
  depCache.delete(sheet);
  calcEpoch.set(sheet, (calcEpoch.get(sheet) || 0) + 1);
}

function refreshFormulaDeps(box, key, cell, sheetName) {
  removeFormulaDeps(box, key);
  if (cell && cell.f) addFormulaDeps(box, key, cell.f, sheetName);
}

function dependentsAt(box, r, c, into) {
  const list = box.cells.get(r * 16384 + c);
  if (list) {
    for (let i = 0; i < list.length; i++) into.add(list[i]);
  }
  const rects = box.rects;
  for (let i = 0; i < rects.length; i += 5) {
    const r1 = rects[i];
    const c1 = rects[i + 1];
    const r2 = rects[i + 2];
    const c2 = rects[i + 3];
    if ((r1 === 0 || (r >= r1 && r <= r2)) && (c1 === 0 || (c >= c1 && c <= c2))) into.add(rects[i + 4]);
  }
}

function seedOf(seed) {
  if (typeof seed === 'number') {
    const pos = splitKey(seed);
    return { k: seed, r: pos.r, c: pos.c };
  }
  const r = seed.r;
  const c = seed.c;
  return { k: cellKey(r, c), r, c };
}

function runEval(sheet, dirty) {
  const memo = new Map();
  const stack = new Set();
  let count = 0;
  let cycles = 0;
  function evalCell(r, c) {
    const k = r * 16384 + c;
    if (memo.has(k)) return memo.get(k);
    const cell = sheet.cells.get(k);
    if (!cell || !cell.f || (dirty && !dirty.has(k))) {
      const out = cell && cell.v != null ? cell.v : null;
      memo.set(k, out);
      return out;
    }
    if (stack.has(k)) {
      cycles++;
      return '#CYCLE!';
    }
    stack.add(k);
    count++;
    const program = compiled(cell);
    let result;
    try {
      result = program.fn({
        cell: evalCell,
        row: r,
        col: c,
        sheet,
        vars: Object.create(null),
      });
      result = finish(result, { cell: evalCell, row: r, col: c, sheet, vars: {} });
    } catch (e) {
      result = '#VALUE!';
    }
    stack.delete(k);
    const keepCache = program.bad && cell.v != null && cell.v !== '' && !isError(cell.v);
    if (keepCache) result = cell.v;
    memo.set(k, result);
    cell.v = result;
    return result;
  }
  return { evalCell, get count() { return count; }, get cycles() { return cycles; } };
}

function yieldNow() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function runRecalc(sheet, seeds, token) {
  const alive = () => calcEpoch.get(sheet) === token;
  if (!alive()) return { count: 0, cycles: 0, aborted: true };
  if (!seeds || !seeds.length) {
    depCache.delete(sheet);
    const engine = runEval(sheet, null);
    let n = 0;
    for (const [k, cell] of sheet.cells) {
      if (!alive()) return { count: engine.count, cycles: engine.cycles, aborted: true };
      if (cell && cell.f) {
        const pos = splitKey(k);
        engine.evalCell(pos.r, pos.c);
        if ((++n % 300) === 0) await yieldNow();
      }
    }
    return { count: engine.count, cycles: engine.cycles, aborted: false };
  }

  const refreshAll = seeds.length > 40;
  if (refreshAll) depCache.delete(sheet);
  let box = depCache.get(sheet);
  if (!box) {
    const many = sheet.cells.size > 8000;
    box = many ? await buildDepIndex(sheet, token) : depIndexSync(sheet);
    if (!box || !alive()) return { count: 0, cycles: 0, aborted: true };
    depCache.set(sheet, box);
  }

  const dirty = new Set();
  const queued = new Set();
  const queue = [];
  function enqueue(k) {
    if (queued.has(k)) return;
    const cell = sheet.cells.get(k);
    if (!cell || !cell.f) return;
    queued.add(k);
    dirty.add(k);
    queue.push(k, cell.v);
  }

  const direct = new Set();
  for (let i = 0; i < seeds.length; i++) {
    const seed = seedOf(seeds[i]);
    if (!refreshAll) refreshFormulaDeps(box, seed.k, sheet.cells.get(seed.k), sheet.name);
    dependentsAt(box, seed.r, seed.c, direct);
    enqueue(seed.k);
  }
  direct.forEach((k) => enqueue(k));
  for (let i = 0; i < box.volatile.length; i++) enqueue(box.volatile[i]);

  const engine = runEval(sheet, dirty);
  let qi = 0;
  let steps = 0;
  while (qi < queue.length) {
    if (!alive()) return { count: engine.count, cycles: engine.cycles, aborted: true };
    const k = queue[qi++];
    const old = queue[qi++];
    const pos = splitKey(k);
    engine.evalCell(pos.r, pos.c);
    const cell = sheet.cells.get(k);
    if (cell && !Object.is(old, cell.v)) {
      const next = new Set();
      dependentsAt(box, pos.r, pos.c, next);
      next.forEach((dep) => enqueue(dep));
    }
    if ((++steps % 300) === 0) await yieldNow();
  }
  return { count: engine.count, cycles: engine.cycles, aborted: false };
}

export function whenSheetIdle(sheet) {
  const tail = calcTail.get(sheet);
  return tail || Promise.resolve();
}

export function recalcSheet(sheet, seeds) {
  if (!sheet || !sheet.cells) return Promise.resolve({ count: 0, cycles: 0, aborted: false });
  const token = (calcEpoch.get(sheet) || 0) + 1;
  calcEpoch.set(sheet, token);
  const prev = calcTail.get(sheet) || Promise.resolve();
  const run = prev.then(() => runRecalc(sheet, seeds, token));
  calcTail.set(sheet, run.then(() => {}, () => {}));
  return run;
}

export function formatCellValue(cell) {
  if (!cell) return '';
  const v = cell.v;
  if (v == null || v === '') return '';
  if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return '#NUM!';
    if (isDateNumFmt(cell.nf)) return formatDateText(serialToText(v));
    if (Math.abs(v - Math.round(v)) < 1e-9 * Math.max(1, Math.abs(v))) return String(Math.round(v));
    const rounded = Math.round(v * 1e6) / 1e6;
    if (rounded === 0 && v !== 0) return String(Number(v.toPrecision(6)));
    return String(rounded);
  }
  if (typeof v === 'string') {
    if (cell.nf && /y/i.test(cell.nf) && /^\d{4}-\d{2}-\d{2}/.test(v)) return formatDateText(v);
    return v;
  }
  return String(v);
}

export function formatDateText(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(String(iso || ''));
  if (!m) return iso;
  const date = `${Number(m[1])}/${Number(m[2])}/${Number(m[3])}`;
  if (m[4] == null) return date;
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = m[6] == null ? 0 : Number(m[6]);
  if (!hour && !minute && !second) return date;
  return `${date} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;
}

export function argbToCss(argb) {
  if (!argb) return '';
  const s = String(argb).replace('#', '');
  if (s.length === 8) {
    if (s.slice(0, 2).toUpperCase() === '00') return 'transparent';
    return '#' + s.slice(2);
  }
  if (s.length === 6) return '#' + s;
  return '';
}
