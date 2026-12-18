import { dropBookCache, readBookCache, writeBookCache } from './bookCache.js';
import { parseExcelBuffer } from './sheetModel.js';
import { workbookToBlob } from './exportExcel.js';

const BASE = '/__report_excel';

function fileExt(name) {
  const matched = /\.(xls[xm]?)$/i.exec(name || '');
  return matched ? '.' + matched[1].toLowerCase() : '.xlsx';
}

async function request(path, options) {
  const init = options || {};
  let response;
  try {
    response = await fetch(BASE + path, init);
  } catch (error) {
    throw new Error('报表目录服务未启动，请重启本地开发服务后再试');
  }
  if (response.status === 404) return null;
  if (response.status === 405) {
    throw new Error('报表目录服务未接入，线上站点拒绝了保存');
  }
  if (!response.ok) {
    let message = '报表目录读写失败';
    try {
      const data = await response.json();
      if (data && data.message) message = data.message;
    } catch (error) { /* 响应不是 JSON */ }
    throw new Error(message);
  }
  const type = response.headers.get('content-type') || '';
  if (type.indexOf('application/json') >= 0) return response.json();
  return response.arrayBuffer();
}

function jsonInit(method, body) {
  return {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body || {}),
  };
}

export function newId(prefix) {
  return (prefix || 'rpt') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
}

export function currentUser() {
  return localStorage.getItem('userName') || '当前用户';
}

function currentDept() {
  const direct = ['deptname', 'deptName', 'department'];
  for (let i = 0; i < direct.length; i++) {
    const value = String(localStorage.getItem(direct[i]) || '').trim();
    if (value) return value;
  }
  try {
    const info = JSON.parse(localStorage.getItem('defaultInfo') || '{}');
    return String(info.deptname || info.deptName || info.department || '').trim();
  } catch (e) {
    return '';
  }
}

export async function listMeta() {
  const rows = await request('/metas');
  return Array.isArray(rows) ? rows : [];
}

export async function getMeta(id) {
  return request('/meta/' + id);
}

export async function saveMeta(meta) {
  const saved = await request('/meta/' + meta.id, jsonInit('PUT', meta));
  if (!saved) throw new Error('报表信息保存失败');
  return saved;
}

export async function saveOriginal(id, buffer, filename) {
  const stored = 'source' + fileExt(filename);
  const saved = await request('/file/' + id, {
    method: 'PUT',
    headers: { 'x-filename': encodeURIComponent(stored) },
    body: buffer,
  });
  if (!saved) throw new Error('源文件保存失败');
  await dropBookCache(id).catch(() => {});
  return stored;
}

async function fileStamp(id) {
  const row = await request('/file-stamp/' + id, { cache: 'no-store' });
  if (!row || row.size == null || row.mtime == null) return '';
  return row.size + ':' + row.mtime;
}

export async function hasSource(id) {
  return !!(await fileStamp(id));
}

export async function readSource(id) {
  return request('/file/' + id, { cache: 'no-store' });
}

export async function readHistorySource(reportId, historyId) {
  const row = await request('/history-row/' + historyId);
  if (!row || row.reportId !== reportId) return null;
  const buffer = await request('/history-file/' + reportId + '/' + historyId, { cache: 'no-store' });
  if (!buffer) return null;
  return { buffer, fileName: row.fileName || 'source.xlsx' };
}

export async function readAndParse(id) {
  const buffer = await request('/file/' + id, { cache: 'no-store' });
  if (!buffer) return null;
  return parseExcelBuffer(buffer);
}

export async function rememberBookCache(id, workbook, knownStamp) {
  try {
    if (!knownStamp || !workbook) return;
    const current = await fileStamp(id);
    if (current !== knownStamp) return;
    await writeBookCache(id, knownStamp, workbook);
  } catch (error) {
    await dropBookCache(id).catch(() => {});
  }
}

export async function readParseAndCache(id) {
  const stamp = await fileStamp(id);
  const parsed = await readAndParse(id);
  if (!parsed) return null;
  if (stamp) {
    const current = await fileStamp(id);
    if (current === stamp) await rememberBookCache(id, parsed.workbook, stamp);
  }
  return parsed;
}

export async function getBook(id) {
  const stamp = await fileStamp(id);
  if (stamp) {
    try {
      const cached = await readBookCache(id, stamp);
      if (cached) return cached;
    } catch (error) {
      await dropBookCache(id).catch(() => {});
    }
  }
  const parsed = await readParseAndCache(id);
  return parsed ? parsed.workbook : null;
}

export async function saveBook(id, workbook) {
  const blob = await workbookToBlob(workbook, 'Sheet1');
  await saveOriginal(id, await blob.arrayBuffer(), 'source.xlsx');
}

export async function deleteReport(id) {
  const result = await request('/report/' + id, { method: 'DELETE' });
  if (!result) throw new Error('删除失败');
  await dropBookCache(id).catch(() => {});
}

export async function rememberHistory(meta, remark) {
  return request('/history/' + meta.id, jsonInit('POST', {
    remark: remark || '保存',
    version: meta.version,
    user: currentUser(),
    dept: currentDept(),
  }));
}

export async function restoreHistory(reportId, historyId) {
  const result = await request('/restore/' + reportId + '/' + historyId, { method: 'POST' });
  if (!result) throw new Error('版本不存在');
  await dropBookCache(reportId).catch(() => {});
  return result;
}

export async function copySource(fromId, toId) {
  const buffer = await request('/file/' + fromId);
  if (!buffer) throw new Error('源文件不存在');
  const from = await getMeta(fromId);
  await saveOriginal(toId, buffer, (from && from.fileName) || 'source.xlsx');
}

export async function saveEdition(meta, workbook, remark, withHistory, options) {
  const keep = !!(options && options.keepSource);
  if (!keep) {
    const original = await readSource(meta.id);
    const blob = await workbookToBlob(workbook, meta.name || 'Sheet1', original);
    const storedName = blob.type.indexOf('ms-excel') >= 0 && blob.type.indexOf('sheet') < 0
      ? (meta.fileName || 'source.xls')
      : (meta.fileName && /\.xlsx$/i.test(meta.fileName) ? meta.fileName : 'source.xlsx');
    meta.fileName = await saveOriginal(meta.id, await blob.arrayBuffer(), storedName);
  }
  await saveMeta(meta);
  if (withHistory) await rememberHistory(meta, remark);
  return meta;
}

export async function listHistory(reportId) {
  const rows = await request('/history/' + reportId);
  return Array.isArray(rows) ? rows : [];
}

export async function getHistory(id) {
  const row = await request('/history-row/' + id);
  if (!row || !row.reportId) return null;
  const buffer = await request('/history-file/' + row.reportId + '/' + id);
  if (!buffer) return null;
  const parsed = await parseExcelBuffer(buffer);
  row.workbook = parsed.workbook;
  return row;
}

export async function addLog(action, reportName, detail, reportId) {
  await request('/journal', jsonInit('POST', {
    id: newId('log'),
    time: new Date().toISOString(),
    user: currentUser(),
    dept: currentDept(),
    action,
    reportName: reportName || '',
    reportId: reportId || '',
    detail: detail || '',
  }));
}

export async function listLogs() {
  const rows = await request('/journal');
  const list = Array.isArray(rows) ? rows : [];
  list.sort((a, b) => String(b.time).localeCompare(String(a.time)));
  return list.slice(0, 500);
}
