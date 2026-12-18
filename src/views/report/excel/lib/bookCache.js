import { prepareWorkbook } from './sheetModel.js';

const DB_NAME = 'erp_report_excel_cache';
const CACHE_REV = 'style2';
const STORE = 'books';
const NUM = 1;
const STR = 2;
const FML = 4;
const SI = 8;
const NF = 16;
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function yieldNow() {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

class BinWriter {
  constructor() {
    this.buf = new Uint8Array(1024 * 1024);
    this.view = new DataView(this.buf.buffer);
    this.n = 0;
  }

  ensure(extra) {
    if (this.n + extra <= this.buf.length) return;
    let size = this.buf.length;
    while (size < this.n + extra) size *= 2;
    const next = new Uint8Array(size);
    next.set(this.buf.subarray(0, this.n));
    this.buf = next;
    this.view = new DataView(next.buffer);
  }

  u8(value) {
    this.ensure(1);
    this.buf[this.n++] = value & 255;
  }

  u16(value) {
    this.ensure(2);
    this.view.setUint16(this.n, value);
    this.n += 2;
  }

  u32(value) {
    this.ensure(4);
    this.view.setUint32(this.n, value);
    this.n += 4;
  }

  f64(value) {
    this.ensure(8);
    this.view.setFloat64(this.n, value);
    this.n += 8;
  }

  str(value) {
    const bytes = encoder.encode(String(value));
    this.u32(bytes.length);
    this.ensure(bytes.length);
    this.buf.set(bytes, this.n);
    this.n += bytes.length;
  }

  finish() {
    return this.buf.buffer.slice(0, this.n);
  }
}

function sheetMeta(sheet) {
  return {
    name: sheet.name || 'Sheet1',
    hidden: !!sheet.hidden,
    freeze: {
      rows: sheet.freeze && sheet.freeze.rows ? Number(sheet.freeze.rows) : 0,
      cols: sheet.freeze && sheet.freeze.cols ? Number(sheet.freeze.cols) : 0,
    },
    rowCount: sheet.rowCount || 1,
    colCount: sheet.colCount || 1,
    rowHeights: { ...(sheet.rowHeights || {}) },
    colWidths: { ...(sheet.colWidths || {}) },
    hiddenCols: { ...(sheet.hiddenCols || {}) },
    hiddenRows: { ...(sheet.hiddenRows || {}) },
    defaultRowHeight: sheet.defaultRowHeight,
    defaultColWidth: sheet.defaultColWidth,
    merges: (sheet.merges || []).map((item) => ({
      r1: item.r1, c1: item.c1, r2: item.r2, c2: item.c2,
    })),
    comments: { ...(sheet.comments || {}) },
    autoFilter: sheet.autoFilter || '',
    cfRules: sheet.cfRules || [],
    styles: sheet.styles || [],
  };
}

function gridBytes(grid) {
  if (!grid || !grid.length) return null;
  return new Uint8Array(grid.buffer, grid.byteOffset, grid.byteLength).slice();
}

function gridFromBytes(bytes) {
  if (!bytes || !bytes.byteLength) return null;
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return new Uint16Array(copy.buffer);
}

function b64ToGrid(b64) {
  if (!b64) return null;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Uint16Array(bytes.buffer);
}

function writeCell(writer, key, cell) {
  let flags = 0;
  const value = cell.v;
  const numeric = typeof value === 'number' && Number.isFinite(value);
  if (numeric) flags |= NUM;
  else if (value != null && value !== '') flags |= STR;
  if (cell.f) flags |= FML;
  if (cell.si) {
    if (cell.si > 65535) throw new Error('样式过多，无法写入快照');
    flags |= SI;
  }
  if (cell.nf) flags |= NF;
  if (!flags) return false;
  writer.u32(key);
  writer.u8(flags);
  if (flags & NUM) writer.f64(value);
  if (flags & STR) writer.str(value);
  if (flags & FML) writer.str(cell.f);
  if (flags & SI) writer.u16(cell.si);
  if (flags & NF) writer.str(cell.nf);
  return true;
}

export async function packWorkbook(workbook) {
  const sheets = [];
  const list = (workbook && workbook.sheets) || [];
  for (let s = 0; s < list.length; s++) {
    const sheet = list[s];
    const writer = new BinWriter();
    writer.u32(0);
    let count = 0;
    let seen = 0;
    const cells = sheet.cells;
    if (cells && cells.forEach) {
      const jobs = [];
      cells.forEach((cell, key) => jobs.push([key, cell]));
      for (let i = 0; i < jobs.length; i++) {
        if (writeCell(writer, jobs[i][0], jobs[i][1] || {})) count += 1;
        if ((++seen % 30000) === 0) await yieldNow();
      }
    }
    const bytes = writer.finish();
    new DataView(bytes).setUint32(0, count);
    sheets.push({
      meta: JSON.parse(JSON.stringify(sheetMeta(sheet))),
      cells: bytes,
      styleGrid: gridBytes(sheet.styleGrid),
    });
  }
  return sheets;
}

function readStr(view, bytes, offset) {
  const length = view.getUint32(offset);
  const start = offset + 4;
  const end = start + length;
  if (end > bytes.length) throw new Error('报表快照已损坏');
  return { text: decoder.decode(bytes.subarray(start, end)), offset: end };
}

export async function unpackWorkbook(packed) {
  const sheets = [];
  const list = packed || [];
  for (let s = 0; s < list.length; s++) {
    const item = list[s];
    const bytes = new Uint8Array(item.cells);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (bytes.length < 4) throw new Error('报表快照已损坏');
    const count = view.getUint32(0);
    const cells = new Map();
    let offset = 4;
    for (let i = 0; i < count; i++) {
      if (i > 0 && i % 30000 === 0) await yieldNow();
      if (offset + 5 > bytes.length) throw new Error('报表快照已损坏');
      const key = view.getUint32(offset);
      const flags = bytes[offset + 4];
      offset += 5;
      const cell = {};
      if (flags & NUM) {
        if (offset + 8 > bytes.length) throw new Error('报表快照已损坏');
        cell.v = view.getFloat64(offset);
        offset += 8;
      }
      if (flags & STR) {
        const text = readStr(view, bytes, offset);
        cell.v = text.text;
        offset = text.offset;
      }
      if (flags & FML) {
        const text = readStr(view, bytes, offset);
        cell.f = text.text;
        offset = text.offset;
      }
      if (flags & SI) {
        if (offset + 2 > bytes.length) throw new Error('报表快照已损坏');
        cell.si = view.getUint16(offset);
        offset += 2;
      }
      if (flags & NF) {
        const text = readStr(view, bytes, offset);
        cell.nf = text.text;
        offset = text.offset;
      }
      cells.set(key, cell);
    }
    if (offset !== bytes.length) throw new Error('报表快照已损坏');
    const meta = { ...item.meta };
    const styleGrid = gridFromBytes(item.styleGrid) || b64ToGrid(meta.styleGridB64);
    delete meta.styleGridB64;
    sheets.push({ ...meta, cells, styleGrid });
  }
  return prepareWorkbook({ sheets });
}

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('当前浏览器不能保存报表快照'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('报表快照库打开失败'));
  });
}

function finishDb(db, ok, value, resolve, reject, settled) {
  if (settled.done) return;
  settled.done = true;
  try { db.close(); } catch (error) { /* 连接已关闭 */ }
  if (ok) resolve(value);
  else reject(value instanceof Error ? value : new Error('报表快照读写失败'));
}

function readRecord(id) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const settled = { done: false };
    let row = null;
    const tx = db.transaction(STORE, 'readonly');
    const request = tx.objectStore(STORE).get(id);
    request.onsuccess = () => { row = request.result || null; };
    tx.oncomplete = () => finishDb(db, true, row, resolve, reject, settled);
    tx.onerror = () => finishDb(db, false, tx.error, resolve, reject, settled);
    tx.onabort = () => finishDb(db, false, tx.error, resolve, reject, settled);
  }));
}

function writeRecord(record) {
  return openDb().then((db) => new Promise((resolve, reject) => {
    const settled = { done: false };
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(record);
    tx.oncomplete = () => finishDb(db, true, null, resolve, reject, settled);
    tx.onerror = () => finishDb(db, false, tx.error, resolve, reject, settled);
    tx.onabort = () => finishDb(db, false, tx.error, resolve, reject, settled);
  }));
}

export async function readBookCache(id, stamp) {
  const record = await readRecord(id);
  if (!record) return null;
  if (record.stamp !== CACHE_REV + ':' + stamp) {
    await dropBookCache(id);
    return null;
  }
  return await unpackWorkbook(record.sheets);
}

export async function writeBookCache(id, stamp, workbook) {
  const sheets = await packWorkbook(workbook);
  await writeRecord({ id, stamp: CACHE_REV + ':' + stamp, sheets });
}

export async function dropBookCache(id) {
  if (typeof indexedDB === 'undefined') return;
  await openDb().then((db) => new Promise((resolve, reject) => {
    const settled = { done: false };
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => finishDb(db, true, null, resolve, reject, settled);
    tx.onerror = () => finishDb(db, false, tx.error, resolve, reject, settled);
    tx.onabort = () => finishDb(db, false, tx.error, resolve, reject, settled);
  }));
}
