/** Excel 函数库。英文名与带点的名字（NORM.DIST）都走这里，中文名在调用前先转成英文。 */

import * as lib from '@formulajs/formulajs';

const byName = new Map();
Object.keys(lib).forEach((key) => {
  if (typeof lib[key] === 'function') byName.set(key.toUpperCase(), lib[key]);
});

const CN = {
  求和: 'SUM',
  条件求和: 'SUMIF',
  多条件求和: 'SUMIFS',
  乘积和: 'SUMPRODUCT',
  乘积: 'PRODUCT',
  四舍五入: 'ROUND',
  向上舍入: 'ROUNDUP',
  向下舍入: 'ROUNDDOWN',
  取整: 'INT',
  求余: 'MOD',
  幂: 'POWER',
  乘幂: 'POWER',
  平方根: 'SQRT',
  绝对值: 'ABS',
  符号: 'SIGN',
  自然对数: 'LN',
  对数: 'LOG',
  常用对数: 'LOG10',
  圆周率: 'PI',
  随机数: 'RAND',
  随机区间: 'RANDBETWEEN',
  平均值: 'AVERAGE',
  条件平均: 'AVERAGEIF',
  多条件平均: 'AVERAGEIFS',
  计数: 'COUNT',
  计数A: 'COUNTA',
  空白计数: 'COUNTBLANK',
  条件计数: 'COUNTIF',
  多条件计数: 'COUNTIFS',
  最大值: 'MAX',
  最小值: 'MIN',
  中位数: 'MEDIAN',
  众数: 'MODE',
  标准偏差: 'STDEV',
  总体标准偏差: 'STDEVP',
  方差: 'VAR',
  总体方差: 'VARP',
  大: 'LARGE',
  小: 'SMALL',
  排位: 'RANK',
  垂直查找: 'VLOOKUP',
  水平查找: 'HLOOKUP',
  查找: 'LOOKUP',
  索引: 'INDEX',
  匹配: 'MATCH',
  选择: 'CHOOSE',
  偏移: 'OFFSET',
  间接: 'INDIRECT',
  行: 'ROW',
  列: 'COLUMN',
  行数: 'ROWS',
  列数: 'COLUMNS',
  地址: 'ADDRESS',
  如果: 'IF',
  多条件判断: 'IFS',
  如果错误: 'IFERROR',
  如果NA: 'IFNA',
  与: 'AND',
  或: 'OR',
  非: 'NOT',
  真: 'TRUE',
  假: 'FALSE',
  切换: 'SWITCH',
  异或: 'XOR',
  左: 'LEFT',
  右: 'RIGHT',
  中间: 'MID',
  长度: 'LEN',
  去空格: 'TRIM',
  修剪: 'TRIM',
  大写: 'UPPER',
  小写: 'LOWER',
  首字母大写: 'PROPER',
  连接: 'CONCAT',
  串联: 'CONCATENATE',
  文本合并: 'TEXTJOIN',
  文本: 'TEXT',
  数值: 'VALUE',
  搜索: 'SEARCH',
  替换: 'SUBSTITUTE',
  重复: 'REPT',
  精确: 'EXACT',
  清除: 'CLEAN',
  代码: 'CODE',
  字符: 'CHAR',
  日期: 'DATE',
  日期值: 'DATEVALUE',
  日: 'DAY',
  月: 'MONTH',
  年: 'YEAR',
  今天: 'TODAY',
  现在: 'NOW',
  小时: 'HOUR',
  分钟: 'MINUTE',
  秒: 'SECOND',
  月末: 'EOMONTH',
  星期: 'WEEKDAY',
  周数: 'WEEKNUM',
  日期差: 'DATEDIF',
  天数: 'DAYS',
  工作日: 'NETWORKDAYS',
  是否空白: 'ISBLANK',
  是否数字: 'ISNUMBER',
  是否文本: 'ISTEXT',
  是否错误: 'ISERROR',
  是否逻辑: 'ISLOGICAL',
  类型: 'TYPE',
  付款: 'PMT',
  现值: 'PV',
  终值: 'FV',
  净现值: 'NPV',
  内部收益率: 'IRR',
  利率: 'RATE',
  赋值: 'LET',
};

const KEEP_ERROR = new Set([
  'ISERROR', 'ISERR', 'ISNA', 'ISBLANK', 'ISNUMBER', 'ISTEXT', 'ISLOGICAL',
  'ISNONTEXT', 'ISFORMULA', 'ERROR.TYPE', 'N', 'TYPE', 'IFNA',
]);

export function canonName(name) {
  let s = String(name || '').trim().toUpperCase();
  s = s.replace(/^_XLFN\./, '').replace(/^_XLUDF\./, '');
  return CN[s] || s;
}

export function normalizeExcel(v) {
  if (v instanceof Error) {
    const msg = v.message || '#VALUE!';
    return msg.charAt(0) === '#' ? msg : '#VALUE!';
  }
  if (v instanceof Date && !Number.isNaN(v.getTime())) {
    const mm = String(v.getMonth() + 1).padStart(2, '0');
    const dd = String(v.getDate()).padStart(2, '0');
    const date = `${v.getFullYear()}-${mm}-${dd}`;
    if (v.getHours() || v.getMinutes() || v.getSeconds()) {
      const hh = String(v.getHours()).padStart(2, '0');
      const mi = String(v.getMinutes()).padStart(2, '0');
      const ss = String(v.getSeconds()).padStart(2, '0');
      return `${date} ${hh}:${mi}:${ss}`;
    }
    return date;
  }
  if (typeof v === 'number' && !Number.isFinite(v)) return '#NUM!';
  if (v === undefined) return 0;
  return v;
}

function flat(v) {
  if (!Array.isArray(v)) return [v];
  const out = [];
  v.forEach((row) => {
    if (Array.isArray(row)) row.forEach((item) => out.push(item));
    else out.push(row);
  });
  return out;
}

function sameText(a, b) {
  if (typeof a === 'string' && typeof b === 'string') return a.toLowerCase() === b.toLowerCase();
  if ((a == null || a === '') && (b == null || b === '')) return true;
  return a === b;
}

function wildcard(pattern, value) {
  const text = String(value == null ? '' : value).toLowerCase();
  const src = String(pattern == null ? '' : pattern).toLowerCase();
  let re = '^';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '~' && (src[i + 1] === '*' || src[i + 1] === '?' || src[i + 1] === '~')) {
      re += '\\' + src[i + 1];
      i++;
    } else if (ch === '*') re += '.*';
    else if (ch === '?') re += '.';
    else re += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
  return new RegExp(re + '$').test(text);
}

function xfind(lookup, lookupArr, matchMode, searchMode) {
  const keys = flat(lookupArr);
  const mode = matchMode == null || matchMode === '' ? 0 : Number(matchMode);
  const dir = searchMode == null || searchMode === '' ? 1 : Number(searchMode);
  const order = [];
  for (let i = 0; i < keys.length; i++) order.push(i);
  if (dir < 0) order.reverse();
  if (mode === 0 || mode === 2) {
    for (let n = 0; n < order.length; n++) {
      const i = order[n];
      if (mode === 2 ? wildcard(lookup, keys[i]) : sameText(keys[i], lookup)) return i;
    }
    return -1;
  }
  let best = -1;
  for (let n = 0; n < order.length; n++) {
    const i = order[n];
    if (sameText(keys[i], lookup)) return i;
    if (typeof keys[i] !== 'number' || typeof lookup !== 'number') continue;
    if (mode === -1 && keys[i] < lookup && (best < 0 || keys[i] > keys[best])) best = i;
    if (mode === 1 && keys[i] > lookup && (best < 0 || keys[i] < keys[best])) best = i;
  }
  return best;
}

function XLOOKUP(lookup, lookupArr, returnArr, ifNotFound, matchMode, searchMode) {
  const found = xfind(lookup, lookupArr, matchMode, searchMode);
  if (found < 0) return ifNotFound === undefined ? '#N/A' : ifNotFound;
  const vals = flat(returnArr);
  return vals[found] == null ? 0 : vals[found];
}

function XMATCH(lookup, lookupArr, matchMode, searchMode) {
  const found = xfind(lookup, lookupArr, matchMode, searchMode);
  return found < 0 ? '#N/A' : found + 1;
}

function flagOn(v) {
  if (v === true) return true;
  if (v === false || v == null || v === '') return false;
  if (typeof v === 'number') return v !== 0;
  if (typeof v === 'string' && v.toUpperCase() === 'TRUE') return true;
  return false;
}

function FILTER(array, include, ifEmpty) {
  if (!Array.isArray(array)) return ifEmpty === undefined ? '#CALC!' : ifEmpty;
  const rows = Array.isArray(array[0]) || array.length === 0 ? array : array.map((v) => [v]);
  const flags = Array.isArray(include) ? include : [[include]];
  const out = [];
  for (let r = 0; r < rows.length; r++) {
    const raw = Array.isArray(flags[r]) ? flags[r][0] : flags[r];
    if (flagOn(raw)) out.push(rows[r]);
  }
  if (!out.length) return ifEmpty === undefined ? '#CALC!' : ifEmpty;
  if (out.length === 1 && out[0].length === 1) return out[0][0];
  return out;
}

function TEXTJOIN(delimiter, ignoreEmpty, ...rest) {
  const delim = delimiter == null ? '' : String(delimiter);
  const ignore = ignoreEmpty === true || ignoreEmpty === 1 || String(ignoreEmpty).toUpperCase() === 'TRUE';
  const parts = [];
  flat(rest).forEach((item) => {
    if (item == null || item === '') {
      if (!ignore) parts.push('');
      return;
    }
    if (typeof item === 'boolean') parts.push(item ? 'TRUE' : 'FALSE');
    else parts.push(String(item));
  });
  return parts.join(delim);
}

function coerceProduct(v) {
  if (Array.isArray(v)) return v.map(coerceProduct);
  if (typeof v === 'number') return Number.isFinite(v) ? v : '#NUM!';
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'string' && ERROR_CODES.has(v)) return v;
  return 0;
}

function asPlainNumber(v) {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}

function matchCriteria(value, criteria) {
  if (typeof criteria === 'boolean') return value === criteria;
  if (typeof criteria === 'number') return asPlainNumber(value) === criteria;
  if (criteria == null || criteria === '') return value == null || value === '';
  const text = String(criteria).trim()
    .replace(/≥/g, '>=')
    .replace(/≤/g, '<=')
    .replace(/≠/g, '<>')
    .replace(/＞/g, '>')
    .replace(/＜/g, '<')
    .replace(/＝/g, '=');
  const opm = /^(>=|<=|<>|>|<|=)/.exec(text);
  const op = opm ? opm[1] : '=';
  const rest = (opm ? text.slice(op.length) : text).trim();
  const blank = value == null || value === '';
  if ((op === '=' || op === '<>') && /[*?]/.test(rest)) {
    const hit = !blank && typeof value !== 'number' && typeof value !== 'boolean' && wildcard(rest, value);
    if (op === '<>') return !hit && !blank;
    return hit;
  }
  if (rest === '' && (op === '=' || op === '<>')) return op === '=' ? blank : !blank;
  const target = /^-?\d+(?:\.\d+)?$/.test(rest) ? Number(rest) : null;
  if (target != null && op !== '=' && op !== '<>') {
    const current = asPlainNumber(value);
    if (current == null) return false;
    if (op === '>') return current > target;
    if (op === '>=') return current >= target;
    if (op === '<') return current < target;
    return current <= target;
  }
  let same = false;
  if (target != null) {
    same = asPlainNumber(value) === target || (typeof value === 'string' && value.trim() === rest);
  } else if (typeof value === 'string') {
    same = value.toLowerCase() === rest.toLowerCase();
  } else if (!blank) {
    same = String(value).toLowerCase() === rest.toLowerCase();
  }
  if (op === '<>') return !same;
  if (op === '=') return same;
  if (typeof value !== 'string') return false;
  const left = value.toLowerCase();
  const right = rest.toLowerCase();
  if (op === '>') return left > right;
  if (op === '>=') return left >= right;
  if (op === '<') return left < right;
  return left <= right;
}

function COUNTIF(range, criteria) {
  return flat(range).reduce((count, value) => count + (matchCriteria(value, criteria) ? 1 : 0), 0);
}

function SUMIF(range, criteria, sumRange) {
  const keys = flat(range);
  const vals = flat(sumRange == null ? range : sumRange);
  let total = 0;
  for (let i = 0; i < keys.length; i++) {
    if (!matchCriteria(keys[i], criteria)) continue;
    if (typeof vals[i] === 'number' && Number.isFinite(vals[i])) total += vals[i];
  }
  return total;
}

function AVERAGEIF(range, criteria, avgRange) {
  const keys = flat(range);
  const vals = flat(avgRange == null ? range : avgRange);
  let total = 0;
  let count = 0;
  for (let i = 0; i < keys.length; i++) {
    if (!matchCriteria(keys[i], criteria) || typeof vals[i] !== 'number' || !Number.isFinite(vals[i])) continue;
    total += vals[i];
    count++;
  }
  return count ? total / count : '#DIV/0!';
}

function rowsMatch(args, start) {
  const width = flat(args[start] || []).length;
  const hits = [];
  for (let r = 0; r < width; r++) {
    let ok = true;
    for (let i = start; i < args.length; i += 2) {
      const keys = flat(args[i]);
      if (!matchCriteria(keys[r], args[i + 1])) {
        ok = false;
        break;
      }
    }
    hits.push(ok);
  }
  return hits;
}

function aligned(ranges) {
  if (!ranges.length) return true;
  const width = flat(ranges[0]).length;
  for (let i = 1; i < ranges.length; i++) {
    if (flat(ranges[i]).length !== width) return false;
  }
  return true;
}

function SUMIFS(sumRange, ...rest) {
  const ranges = [sumRange];
  for (let i = 0; i < rest.length; i += 2) ranges.push(rest[i]);
  if (!aligned(ranges)) return '#VALUE!';
  const vals = flat(sumRange);
  const flags = rowsMatch(rest, 0);
  let total = 0;
  for (let i = 0; i < vals.length; i++) {
    if (flags[i] && typeof vals[i] === 'number' && Number.isFinite(vals[i])) total += vals[i];
  }
  return total;
}

function COUNTIFS(...args) {
  const ranges = [];
  for (let i = 0; i < args.length; i += 2) ranges.push(args[i]);
  if (!aligned(ranges)) return '#VALUE!';
  return rowsMatch(args, 0).reduce((count, hit) => count + (hit ? 1 : 0), 0);
}

function AVERAGEIFS(avgRange, ...rest) {
  const ranges = [avgRange];
  for (let i = 0; i < rest.length; i += 2) ranges.push(rest[i]);
  if (!aligned(ranges)) return '#VALUE!';
  const vals = flat(avgRange);
  const flags = rowsMatch(rest, 0);
  let total = 0;
  let count = 0;
  for (let i = 0; i < vals.length; i++) {
    if (!flags[i] || typeof vals[i] !== 'number' || !Number.isFinite(vals[i])) continue;
    total += vals[i];
    count++;
  }
  return count ? total / count : '#DIV/0!';
}

function LEFT(text, numChars) {
  const n = numChars == null ? 1 : Number(numChars);
  if (text instanceof Error) return normalizeExcel(text);
  if (!Number.isFinite(n) || n < 0) return '#VALUE!';
  return byName.get('LEFT')(text == null ? '' : text, n);
}

function RIGHT(text, numChars) {
  const n = numChars == null ? 1 : Number(numChars);
  if (text instanceof Error) return normalizeExcel(text);
  if (!Number.isFinite(n) || n < 0) return '#VALUE!';
  return byName.get('RIGHT')(text == null ? '' : text, n);
}

function MID(text, start, len) {
  const s = Number(start);
  const n = Number(len);
  if (text instanceof Error) return normalizeExcel(text);
  if (!Number.isFinite(s) || !Number.isFinite(n) || s < 1 || n < 0) return '#VALUE!';
  return byName.get('MID')(text == null ? '' : text, s, n);
}
function SUMPRODUCT(...args) {
  return byName.get('SUMPRODUCT')(...args.map(coerceProduct));
}

const EXTRA = {
  XLOOKUP,
  XMATCH,
  FILTER,
  TEXTJOIN,
  SUMPRODUCT,
  COUNTIF,
  SUMIF,
  AVERAGEIF,
  COUNTIFS,
  SUMIFS,
  AVERAGEIFS,
  LEFT,
  RIGHT,
  MID,
};

const ERROR_CODES = new Set([
  '#NULL!', '#DIV/0!', '#VALUE!', '#REF!', '#NAME?', '#NUM!', '#N/A',
  '#GETTING_DATA', '#SPILL!', '#CALC!', '#CYCLE!', '#BUSY!', '#ERROR!',
]);

function firstError(v, depth) {
  if (v == null || depth > 4) return '';
  if (typeof v === 'string' && ERROR_CODES.has(v)) return v;
  if (v instanceof Error) return normalizeExcel(v);
  if (Array.isArray(v)) {
    for (let i = 0; i < v.length; i++) {
      const hit = firstError(v[i], depth + 1);
      if (hit) return hit;
    }
  }
  return '';
}

function prepareIndex(args) {
  const arr = args[0];
  if (!Array.isArray(arr) || !arr.length || !Array.isArray(arr[0])) return args;
  if (arr.length === 1) args[0] = arr[0];
  else if (arr[0].length === 1) args[0] = arr.map((row) => row[0]);
  return args;
}

export function callExcel(name, args) {
  const dotted = canonName(name);
  const key = dotted.replace(/\./g, '');
  let useArgs = args;
  if (key === 'MIN' || key === 'MAX' || key === 'MINA' || key === 'MAXA') {
    useArgs = args.map((item) => (item == null ? 0 : item));
  }
  if (!KEEP_ERROR.has(dotted) && !KEEP_ERROR.has(key)) {
    for (let i = 0; i < useArgs.length; i++) {
      const hit = firstError(useArgs[i], 0);
      if (hit) return hit;
    }
  }
  if (key === 'AND' || key === 'OR' || key === 'XOR') {
    for (let i = 0; i < useArgs.length; i++) {
      const item = useArgs[i];
      if (typeof item !== 'string' || ERROR_CODES.has(item)) continue;
      if (item.trim().toUpperCase() === 'TRUE' || item.trim().toUpperCase() === 'FALSE') continue;
      return '#VALUE!';
    }
  }
  const fn = EXTRA[key] || byName.get(key) || byName.get(dotted);
  if (!fn) return '#NAME?';
  const use = key === 'INDEX' ? prepareIndex(useArgs.slice()) : useArgs;
  try {
    const result = normalizeExcel(fn(...use));
    if (result == null && (key === 'VLOOKUP' || key === 'HLOOKUP' || key === 'LOOKUP' || key === 'INDEX')) return 0;
    return result;
  } catch (e) {
    return '#VALUE!';
  }
}
