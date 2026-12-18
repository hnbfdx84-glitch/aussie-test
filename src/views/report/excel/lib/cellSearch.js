import { colToIndex, formatCellValue } from './formula.js';

const MAX_KEEP = 4000;
const IDENTITY_COL_END = colToIndex('DF');

function byPos(a, b) {
  return a.r - b.r || a.c - b.c;
}

function formatNumber(value) {
  if (!Number.isFinite(value)) return '#NUM!';
  if (Math.abs(value - Math.round(value)) < 1e-9) return String(Math.round(value));
  return String(Math.round(value * 1e6) / 1e6);
}

const FOLD_RE = /[\s\-_\u00AD\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE58\uFE63\uFF0D]/g;

export function foldSearchText(text) {
  return String(text || '').replace(FOLD_RE, '');
}

export function parseTokens(keyword) {
  return String(keyword || '').trim().toLowerCase().split(/\s+/).filter(Boolean).map((raw) => ({
    raw,
    folded: foldSearchText(raw),
    numeric: /^-?\d+(?:\.\d+)?$/.test(raw),
  }));
}

function searchBlob(cell) {
  const shown = formatCellValue(cell);
  let text = shown;
  if (!cell.f && typeof cell.v === 'string' && cell.v !== shown) text = shown ? shown + ' ' + cell.v : cell.v;
  if (cell.f) return text ? text + ' ' + cell.f : cell.f;
  return text;
}

function textEntry(cell, id, r, c) {
  const raw = searchBlob(cell);
  if (!raw) return null;
  const lower = raw.toLowerCase();
  return {
    id,
    r,
    c,
    lower,
    compact: foldSearchText(lower),
  };
}

export function buildTextIndex(sheet, headerRow) {
  const header = headerRow || 0;
  const text = [];
  if (!sheet || !sheet.cells) return text;
  sheet.cells.forEach((cell, id) => {
    const key = typeof id === 'number' ? id : Number(id);
    if (!Number.isFinite(key) || !cell) return;
    const r = Math.floor(key / 16384);
    if (r <= header) return;
    if (!(cell.f || typeof cell.v === 'string' || typeof cell.v === 'boolean')) return;
    const entry = textEntry(cell, key, r, key % 16384);
    if (entry) text.push(entry);
  });
  text.sort(byPos);
  return text;
}

export function buildNumIndex(sheet, headerRow) {
  const header = headerRow || 0;
  const nums = [];
  if (!sheet || !sheet.cells) return nums;
  sheet.cells.forEach((cell, id) => {
    const key = typeof id === 'number' ? id : Number(id);
    if (!Number.isFinite(key) || !cell || cell.f || typeof cell.v !== 'number' || !Number.isFinite(cell.v)) return;
    const r = Math.floor(key / 16384);
    if (r <= header) return;
    nums.push({ id: key, r, c: key % 16384, value: cell.v, text: '' });
  });
  nums.sort(byPos);
  return nums;
}

function buildCachedIndexes(sheet) {
  const text = [];
  const identity = [];
  if (!sheet || !sheet.cells) return { text, identity };
  sheet.cells.forEach((cell, id) => {
    const key = typeof id === 'number' ? id : Number(id);
    if (!Number.isFinite(key) || !cell) return;
    const r = Math.floor(key / 16384);
    const c = key % 16384;
    if (r < 1) return;
    const textual = !!(cell.f || typeof cell.v === 'string' || typeof cell.v === 'boolean');
    const inIdentity = c >= 1 && c <= IDENTITY_COL_END;
    if (!textual && !inIdentity) return;
    const entry = textEntry(cell, key, r, c);
    if (!entry) return;
    if (textual) text.push(entry);
    if (inIdentity) identity.push(entry);
  });
  text.sort(byPos);
  identity.sort(byPos);
  return { text, identity };
}

function exactOrdered(text, tokens) {
  let from = 0;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i].raw;
    if (!token) continue;
    const at = text.indexOf(token, from);
    if (at < 0) return false;
    from = at + token.length;
  }
  return true;
}

function rowHits(row, tokens, numeric) {
  if (numeric) {
    if (!row.text) row.text = formatNumber(row.value);
    for (let i = 0; i < tokens.length; i++) {
      if (!tokens[i].numeric || row.text.indexOf(tokens[i].raw) < 0) return false;
    }
    return true;
  }
  const count = tokens.length;
  for (let i = 0; i < count; i++) {
    const token = tokens[i];
    if (row.lower.indexOf(token.raw) >= 0) continue;
    if (row.compact !== row.lower && token.folded && row.compact.indexOf(token.folded) >= 0) continue;
    return false;
  }
  return true;
}

function nextHit(rows, tokens, numeric, start, minRow) {
  for (let i = start; i < rows.length; i++) {
    if (minRow && rows[i].r <= minRow) continue;
    if (rowHits(rows[i], tokens, numeric)) return i;
  }
  return -1;
}

function firstRowAfter(rows, minRow) {
  if (!minRow || !rows.length) return 0;
  let lo = 0;
  let hi = rows.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (rows[mid].r <= minRow) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

const indexCache = new WeakMap();
const identityCache = new WeakMap();

function indexStamp(sheet) {
  const size = sheet && sheet.cells ? sheet.cells.size : 0;
  const rev = sheet && sheet.searchRev ? sheet.searchRev : 0;
  return size + ':' + rev;
}

function shownSearchText(cell) {
  if (!cell) return '';
  if (!cell.f && typeof cell.v === 'number' && Number.isFinite(cell.v)) return formatNumber(cell.v);
  if (cell.f || cell.v != null) return searchBlob(cell);
  return '';
}

function identityEntry(cell, key, r, c) {
  const raw = shownSearchText(cell);
  if (!raw) return null;
  const lower = String(raw).toLowerCase();
  const compact = foldSearchText(lower);
  return { id: key, r, c, lower, compact: compact === lower ? lower : compact };
}

function pushIdentity(identity, id, cell, colEnd) {
  const key = typeof id === 'number' ? id : Number(id);
  if (!Number.isFinite(key) || !cell) return;
  const c = key % 16384;
  if (c < 1 || c > colEnd) return;
  const r = Math.floor(key / 16384);
  if (r < 1) return;
  const entry = identityEntry(cell, key, r, c);
  if (entry) identity.push(entry);
}

function buildIdentityIndex(sheet, colEnd) {
  const end = colEnd || IDENTITY_COL_END;
  const identity = [];
  if (!sheet || !sheet.cells) return identity;
  sheet.cells.forEach((cell, id) => pushIdentity(identity, id, cell, end));
  identity.sort(byPos);
  return identity;
}

const wideCache = new WeakMap();
const warmGen = new WeakMap();

function scheduleIdle(fn) {
  if (typeof window !== 'undefined' && window.requestIdleCallback) window.requestIdleCallback(fn, { timeout: 120 });
  else setTimeout(() => fn(null), 1);
}

function clockNow() {
  return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
}

export function warmIdentity(sheet) {
  if (!sheet || !sheet.cells || typeof sheet.cells.entries !== 'function') return;
  const stamp = indexStamp(sheet);
  const cached = identityCache.get(sheet);
  if (cached && cached.stamp === stamp) return;
  const gen = (warmGen.get(sheet) || 0) + 1;
  warmGen.set(sheet, gen);
  const iter = sheet.cells.entries();
  const identity = [];
  const pump = (deadline) => {
    if (warmGen.get(sheet) !== gen || indexStamp(sheet) !== stamp) return;
    const start = clockNow();
    let next;
    let steps = 0;
    do {
      next = iter.next();
      steps += 1;
      if (next.done) break;
      pushIdentity(identity, next.value[0], next.value[1], IDENTITY_COL_END);
    } while (steps < 6000 || (steps < 20000 && clockNow() - start < 12));
    if (next && next.done) {
      if (warmGen.get(sheet) !== gen || indexStamp(sheet) !== stamp) return;
      identity.sort(byPos);
      identityCache.set(sheet, { stamp, identity, query: null });
      return;
    }
    scheduleIdle(pump);
  };
  scheduleIdle(pump);
}

export function ensureIdentity(sheet, colEnd) {
  const wide = colEnd && colEnd > IDENTITY_COL_END;
  const stamp = indexStamp(sheet) + (wide ? ':' + colEnd : '');
  const cache = wide ? wideCache : identityCache;
  let box = cache.get(sheet);
  if (!box || box.stamp !== stamp) {
    if (!wide) warmGen.set(sheet, (warmGen.get(sheet) || 0) + 1);
    box = { stamp, identity: buildIdentityIndex(sheet, wide ? colEnd : IDENTITY_COL_END), query: null };
    cache.set(sheet, box);
  }
  return box;
}

export function ensureIndex(sheet) {
  const stamp = indexStamp(sheet);
  let box = indexCache.get(sheet);
  if (!box || box.stamp !== stamp) {
    const built = buildCachedIndexes(sheet);
    box = { stamp, text: built.text, identity: built.identity, nums: null };
    indexCache.set(sheet, box);
  }
  return box;
}

export function ensureNums(sheet) {
  const box = ensureIndex(sheet);
  if (!box.nums) box.nums = buildNumIndex(sheet, 0);
  return box.nums;
}

export function querySearchIndex(textRows, numRows, keyword, previous, minRow) {
  const tokens = parseTokens(keyword);
  const word = String(keyword || '').trim().toLowerCase();
  const needNum = tokens.some((token) => token.numeric);
  const floor = minRow || 0;
  let sourceText = textRows || [];
  let sourceNum = needNum && numRows ? numRows : [];
  const narrowing = !!(previous && previous.word && previous.text && word.startsWith(previous.word) && word.length > previous.word.length);
  if (narrowing) {
    sourceText = previous.text;
    sourceNum = needNum && previous.nums ? previous.nums : [];
  }
  const text = [];
  const nums = [];
  const textStart = narrowing ? 0 : firstRowAfter(sourceText, floor);
  const numStart = narrowing ? 0 : firstRowAfter(sourceNum, floor);
  let ti = nextHit(sourceText, tokens, false, textStart, floor);
  let ni = sourceNum.length ? nextHit(sourceNum, tokens, true, numStart, floor) : -1;
  let first = null;
  let count = 0;
  let overflow = false;
  while (ti >= 0 || ni >= 0) {
    const textRow = ti >= 0 ? sourceText[ti] : null;
    const numRow = ni >= 0 ? sourceNum[ni] : null;
    const useText = !!textRow && (!numRow || textRow.r < numRow.r || (textRow.r === numRow.r && textRow.c <= numRow.c));
    const row = useText ? textRow : numRow;
    if (!first) first = { r: row.r, c: row.c };
    count += 1;
    if (count > MAX_KEEP) {
      overflow = true;
      break;
    }
    if (useText) {
      text.push(row);
      ti = nextHit(sourceText, tokens, false, ti + 1, floor);
    } else {
      nums.push(row);
      ni = nextHit(sourceNum, tokens, true, ni + 1, floor);
    }
  }
  return { first, text, nums, overflow, tokens, word };
}

export function mergeSearchRows(text, nums, limit) {
  const out = [];
  const max = limit || text.length + nums.length;
  let i = 0;
  let j = 0;
  while (out.length < max && (i < text.length || j < nums.length)) {
    const a = text[i];
    const b = nums[j];
    if (a && (!b || a.r < b.r || (a.r === b.r && a.c <= b.c))) {
      out.push(a);
      i += 1;
    } else {
      out.push(b);
      j += 1;
    }
  }
  return out;
}

export function cellMatches(cell, tokens) {
  if (!cell || !tokens || !tokens.length) return false;
  if ((cell.v == null || cell.v === '') && !cell.f) return false;
  if (typeof cell.v === 'number' && !cell.f) {
    for (let i = 0; i < tokens.length; i++) if (!tokens[i].numeric) return false;
    const text = formatNumber(cell.v);
    for (let i = 0; i < tokens.length; i++) if (text.indexOf(tokens[i].raw) < 0) return false;
    return true;
  }
  const lower = searchBlob(cell).toLowerCase();
  if (!lower) return false;
  const compact = foldSearchText(lower);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (lower.indexOf(token.raw) >= 0) continue;
    if (token.folded && compact.indexOf(token.folded) >= 0) continue;
    return false;
  }
  return true;
}

export function matchCell(cell, keyword, mode) {
  const word = String(keyword || '').trim().toLowerCase();
  if (!word || !cell) return false;
  const shown = String(shownSearchText(cell) || '').toLowerCase();
  if (!shown) return false;
  const tokens = parseTokens(word);
  if (mode === 'fuzzy') return cellMatches(cell, tokens);
  return exactOrdered(shown, tokens);
}

export function hitIds(found) {
  const keys = new Set();
  const text = found.text || [];
  const nums = found.nums || [];
  for (let i = 0; i < text.length; i++) keys.add(text[i].id);
  for (let i = 0; i < nums.length; i++) keys.add(nums[i].id);
  return keys;
}

function scanEntries(source, start, left, right, checkCol, accept) {
  const entries = [];
  for (let i = start; i < source.length; i++) {
    const row = source[i];
    if (checkCol && (row.c < left || row.c > right)) continue;
    if (!accept(row)) continue;
    entries.push(row);
  }
  return entries;
}

export function collectSheetHits(sheet, keyword, minRow, c1, c2, wide, forceFuzzy) {
  const tokens = parseTokens(keyword);
  const floor = minRow || 0;
  const left = c1 || 1;
  const cap = wide ? Math.max(c2 || left, left) : IDENTITY_COL_END;
  const right = Math.min(c2 || left, cap);
  const keys = new Set();
  const empty = { keys, rows: keys, first: null, tokens, list: [], mode: 'exact' };
  if (!tokens.length || !sheet || !sheet.cells) return empty;
  const useWide = !!(wide && right > IDENTITY_COL_END);
  const box = ensureIdentity(sheet, useWide ? right : 0);
  const word = String(keyword || '').trim().toLowerCase();
  const prev = box.query;
  const sameRange = !!(prev && prev.entries && prev.floor === floor && prev.left === left && prev.right === right && prev.word && word.length > prev.word.length && word.startsWith(prev.word));
  const narrowing = !!(sameRange && !forceFuzzy);
  const indexedEnd = useWide ? right : IDENTITY_COL_END;
  const source = narrowing ? prev.entries : box.identity;
  const checkCol = !narrowing && (left > 1 || right < indexedEnd);
  const start = narrowing ? 0 : firstRowAfter(source, floor);
  const entries = scanEntries(source, start, left, right, checkCol, (row) => rowHits(row, tokens, false));
  let mode = 'exact';
  for (let i = 0; i < entries.length; i++) {
    if (!exactOrdered(entries[i].lower, tokens)) {
      mode = 'fuzzy';
      break;
    }
  }
  if (!entries.length) mode = 'fuzzy';
  for (let i = 0; i < entries.length; i++) keys.add(entries[i].id);
  if (!forceFuzzy) box.query = { word, floor, left, right, entries, mode };
  return { keys, rows: keys, first: entries[0] || null, tokens, list: entries, mode };
}

export function collectColumnHits(textRows, numRows, keyword, minRow, c1, c2) {
  const tokens = parseTokens(keyword);
  const floor = minRow || 0;
  const left = c1 || 1;
  const right = c2 || left;
  const keys = new Set();
  const rows = new Set();
  let first = null;
  const take = (row) => {
    keys.add(row.id);
    rows.add(row.r);
    if (!first || row.r < first.r || (row.r === first.r && row.c < first.c)) first = { r: row.r, c: row.c };
  };
  const texts = textRows || [];
  for (let i = 0; i < texts.length; i++) {
    const row = texts[i];
    if (row.r <= floor || row.c < left || row.c > right) continue;
    if (rowHits(row, tokens, false)) take(row);
  }
  if (tokens.some((token) => token.numeric) && numRows) {
    for (let i = 0; i < numRows.length; i++) {
      const row = numRows[i];
      if (row.r <= floor || row.c < left || row.c > right) continue;
      if (rowHits(row, tokens, true)) take(row);
    }
  }
  return { keys, rows, first, tokens };
}
