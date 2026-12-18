import { canBrowseReport, canReport, canReportAction, currentDept, currentRole, reportPermsFromBackend, setCurrentRole } from '@/views/report/excel/lib/access.js';
import { downloadBlob, downloadName, preserveSourceBlob, workbookToBlob } from '@/views/report/excel/lib/exportExcel.js';
import { createEmptyWorkbook } from '@/views/report/excel/lib/sheetModel.js';
import {
  addLog, copySource, currentUser, deleteReport, getBook, getHistory, getMeta, hasSource, listHistory,
  listLogs, listMeta, newId, readHistorySource, readParseAndCache, readSource, rememberHistory, restoreHistory, saveBook, saveEdition, saveMeta, saveOriginal,
} from '@/views/report/excel/lib/store.js';

function now() {
  return new Date().toISOString();
}

export function formatUpdatedAt(value) {
  if (value == null || value === '') return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value).replace('T', ' ').replace(/\.\d+(Z|[+-]\d{2}:?\d{2})?$/, '').replace(/Z$/, '').slice(0, 19);
  }
  const pad = (n) => String(n).padStart(2, '0');
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
    + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes()) + ':' + pad(date.getSeconds());
}

function localDay(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}

function cleanText(value) {
  return String(value || '').trim();
}

async function assertCodeFree(code, selfId) {
  const wanted = cleanText(code).toLowerCase();
  if (!wanted) return;
  const rows = await listMeta();
  const taken = (rows || []).some((row) => row && row.id !== selfId && cleanText(row.code).toLowerCase() === wanted);
  if (taken) throw new Error('编码已存在，请换一个');
}

async function roleMay(code) {
  if (reportPermsFromBackend()) return canReport(code);
  const rows = await listMeta();
  const visible = (rows || []).filter((row) => row && !row.template && canBrowseReport(row));
  if (!visible.length) return canReport(code);
  return visible.some((row) => canReportAction(row.permissions, code));
}

function assertCanExport(meta) {
  const permissions = meta && meta.permissions;
  if (!canReportAction(permissions, 'report:excel:export') && !canReportAction(permissions, 'report:excel:download')) {
    throw new Error('当前角色不能导出这张报表');
  }
}

async function deliverSource(meta, buffer, storedName) {
  assertCanExport(meta);
  const name = (meta && meta.name) || 'Sheet1';
  const blob = await preserveSourceBlob(buffer);
  downloadBlob(blob, downloadName(meta, storedName, buffer));
  await addLog('下载', name, '导出 Sheet1', meta && meta.id);
}

function blankMeta(extra) {
  const time = now();
  return {
    id: newId('rpt'),
    name: '',
    code: '',
    sourceName: '空白 / Sheet1',
    status: 'draft',
    version: 1,
    creator: currentUser(),
    createdAt: time,
    updatedAt: time,
    template: false,
    remark: '',
    regions: [],
    permissions: null,
    ...extra,
  };
}

export const excelReportApi = {
  can: canReport,
  canOn: canReportAction,
  may: roleMay,
  currentRole,
  setRole: setCurrentRole,
  permsFromBackend: reportPermsFromBackend,
  async page(query) {
    const rows = await listMeta();
    const name = (query.name || '').trim().toLowerCase();
    const code = (query.code || '').trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (!canBrowseReport(row)) return false;
      if (query.template == null && row.template) return false;
      if (query.template != null && !!row.template !== !!query.template) return false;
      if (name && String(row.name || '').toLowerCase().indexOf(name) < 0) return false;
      if (code && String(row.code || '').toLowerCase().indexOf(code) < 0) return false;
      if (query.status && query.status !== 'all') {
        const status = row.status === 'published' || row.status === 'disabled' ? row.status : 'draft';
        if (status !== query.status) return false;
      }
      const day = localDay(row.updatedAt);
      if (query.begin && day && day < query.begin) return false;
      if (query.end && day && day > query.end) return false;
      return true;
    });
    if (query.sortProp && query.sortOrder) {
      const prop = query.sortProp;
      const dir = query.sortOrder === 'ascending' ? 1 : -1;
      filtered.sort((a, b) => {
        if (prop === 'version') return dir * ((Number(a.version) || 0) - (Number(b.version) || 0));
        return dir * String(a[prop] || '').localeCompare(String(b[prop] || ''));
      });
    }
    const start = ((query.page || 1) - 1) * (query.limit || 20);
    return { total: filtered.length, records: filtered.slice(start, start + (query.limit || 20)) };
  },
  getMeta,
  getBook,
  async saveInfo(meta, fields) {
    const prev = meta && meta.id ? await getMeta(meta.id) : null;
    if (!prev) throw new Error('报表不存在');
    const allow = Array.isArray(fields) && fields.length ? fields : null;
    const pick = (key) => !allow || allow.indexOf(key) >= 0;
    const next = { ...prev };
    if (pick('name')) next.name = meta.name;
    if (pick('code')) next.code = meta.code;
    if (pick('sourceName')) next.sourceName = meta.sourceName;
    if (pick('status')) next.status = meta.status;
    if (pick('remark')) next.remark = meta.remark;
    if (pick('template')) next.template = !!meta.template;
    if (pick('regions')) next.regions = meta.regions;
    if (pick('permissions')) next.permissions = meta.permissions;
    next.name = cleanText(next.name);
    next.code = cleanText(next.code);
    next.id = prev.id;
    if (!next.name) throw new Error('请填写报表名称');
    if (!next.code) throw new Error('请填写编码');
    const publishing = next.status === 'published' && prev.status !== 'published';
    const infoChanged = prev.name !== next.name
      || prev.code !== next.code
      || String(prev.remark || '') !== String(next.remark || '')
      || String(prev.sourceName || '') !== String(next.sourceName || '')
      || !!prev.template !== !!next.template
      || ((prev.status || 'draft') !== (next.status || 'draft') && !publishing);
    if (infoChanged && !canReportAction(prev.permissions, 'report:excel:update')) throw new Error('当前角色不能修改这张报表');
    if (next.status === 'published' && prev.status !== 'published' && !canReportAction(prev.permissions, 'report:excel:publish')) {
      throw new Error('当前角色不能发布这张报表');
    }
    const regionsChanged = JSON.stringify(prev.regions || []) !== JSON.stringify(next.regions || []);
    const canTouchRegions = canReportAction(prev.permissions, 'report:excel:config')
      || canReportAction(prev.permissions, 'report:excel:design')
      || canReportAction(prev.permissions, 'report:excel:update');
    if (regionsChanged && !canTouchRegions) throw new Error('当前角色不能修改区域');
    const permsChanged = JSON.stringify(prev.permissions || null) !== JSON.stringify(next.permissions || null);
    if (permsChanged && !canReportAction(prev.permissions, 'report:excel:permission')) throw new Error('当前角色不能修改权限');
    if (next.code !== prev.code) await assertCodeFree(next.code, prev.id);
    if (publishing && !(await hasSource(prev.id))) throw new Error('还没有表格文件，不能发布');
    next.version = publishing ? Number(prev.version || 1) + 1 : prev.version;
    next.updatedAt = now();
    await saveMeta(next);
    let historyMissed = false;
    if (publishing) {
      try {
        historyMissed = !(await rememberHistory(next, '发布'));
      } catch (error) {
        historyMissed = true;
      }
    }
    const detail = publishing ? ('v' + next.version + (historyMissed ? '，历史未写入' : '')) : next.code;
    await addLog(publishing ? '发布' : '修改', next.name, detail, next.id);
    return next;
  },
  async createEmpty(meta) {
    if (!(await roleMay('report:excel:add'))) throw new Error('当前角色不能新增报表');
    const row = blankMeta(meta);
    row.name = cleanText(row.name);
    row.code = cleanText(row.code);
    if (!row.name) throw new Error('请填写报表名称');
    if (!row.code) row.code = 'RPT' + Date.now();
    await assertCodeFree(row.code, row.id);
    if (row.status === 'published' && !canReportAction(row.permissions, 'report:excel:publish')) {
      throw new Error('当前角色不能发布这张报表');
    }
    row.fileName = 'source.xlsx';
    await saveMeta(row);
    try {
      await saveBook(row.id, createEmptyWorkbook());
    } catch (error) {
      await deleteReport(row.id).catch(() => {});
      throw error;
    }
    if (row.status === 'published') await rememberHistory(row, '发布').catch(() => {});
    await addLog('新增', row.name, '空白 Sheet1', row.id);
    if (row.status === 'published') await addLog('发布', row.name, 'v' + row.version, row.id);
    return row;
  },
  async importFile(file, meta) {
    if (!(await roleMay('report:excel:upload')) && !(await roleMay('report:excel:import'))) throw new Error('当前角色不能上传');
    const filename = file.name || '导入.xlsx';
    if (file.size > 90 * 1024 * 1024) throw new Error('文件超过 90MB');
    if (!/\.xls[xm]?$/i.test(filename)) throw new Error('只支持 Excel 格式（.xls、.xlsx）');
    const buffer = await file.arrayBuffer();
    const row = blankMeta({
      ...meta,
      name: cleanText(meta && meta.name) || filename.replace(/\.xls[xm]?$/i, ''),
      sourceName: filename + ' / Sheet1',
    });
    row.name = cleanText(row.name);
    row.code = cleanText(row.code);
    if (!row.code) row.code = 'RPT' + Date.now();
    await assertCodeFree(row.code, row.id);
    row.fileName = await saveOriginal(row.id, buffer, filename);
    let parsed = null;
    try {
      parsed = await readParseAndCache(row.id);
      if (!parsed) throw new Error('源文件保存后无法读取');
      await saveMeta(row);
    } catch (error) {
      await deleteReport(row.id).catch(() => {});
      throw error;
    }
    await rememberHistory(row, '上传 Sheet1');
    await addLog('上传', row.name, filename + '，仅 Sheet1', row.id);
    return { row, errors: parsed.errors || [] };
  },
  async importInto(id, file) {
    const meta = await getMeta(id);
    if (!meta) throw new Error('报表不存在');
    if (meta.status === 'disabled') throw new Error('报表已停用，不能导入');
    if (!canReportAction(meta.permissions, 'report:excel:import') && !canReportAction(meta.permissions, 'report:excel:upload')) {
      throw new Error('当前角色不能导入这张报表');
    }
    const filename = file.name || '导入.xlsx';
    if (file.size > 90 * 1024 * 1024) throw new Error('文件超过 90MB');
    if (!/\.xls[xm]?$/i.test(filename)) throw new Error('只支持 Excel 格式（.xls、.xlsx）');
    const buffer = await file.arrayBuffer();
    const backup = await rememberHistory(meta, '导入前自动保留');
    let parsed = null;
    try {
      meta.fileName = await saveOriginal(id, buffer, filename);
      parsed = await readParseAndCache(id);
      if (!parsed) throw new Error('源文件保存后无法读取');
      meta.sourceName = filename;
      meta.updatedAt = now();
      meta.version = Number(meta.version || 1) + 1;
      await saveMeta(meta);
    } catch (error) {
      if (backup && backup.id) await restoreHistory(id, backup.id);
      throw error;
    }
    await rememberHistory(meta, '导入工作表');
    await addLog('上传', meta.name, filename + '，替换工作表', meta.id);
    return { row: meta, errors: parsed.errors || [] };
  },
  async saveWorkbook(id, workbook, options) {
    const meta = await getMeta(id);
    if (!meta) throw new Error('报表不存在');
    if (meta.status === 'disabled') throw new Error('报表已停用，不能保存表格');
    const opts = { ...(options || {}) };
    const canDesign = canReportAction(meta.permissions, 'report:excel:design');
    const canUpdate = canReportAction(meta.permissions, 'report:excel:update');
    const canPublish = canReportAction(meta.permissions, 'report:excel:publish');
    if (opts.status === 'draft' && meta.status === 'published' && !canUpdate) delete opts.status;
    const publishing = opts.status === 'published' && meta.status !== 'published';
    if (publishing && !canPublish) throw new Error('当前角色不能发布这张报表');
    if (!canDesign && !canUpdate && !publishing) throw new Error('当前角色不能保存这张报表');
    if (Array.isArray(opts.regions) && !canDesign && !canReportAction(meta.permissions, 'report:excel:config')) {
      throw new Error('当前角色不能修改区域');
    }
    meta.updatedAt = now();
    meta.version = Number(meta.version || 1) + 1;
    if (opts.status) meta.status = opts.status;
    if (Array.isArray(opts.regions)) meta.regions = opts.regions;
    await saveEdition(meta, workbook, opts.remark || '保存', opts.history !== false, {
      keepSource: !!opts.keepSource,
    });
    await addLog(meta.status === 'published' ? '发布' : '保存', meta.name, 'v' + meta.version, meta.id);
    return meta;
  },
  async remove(id) {
    const meta = await getMeta(id);
    if (meta && !canReportAction(meta.permissions, 'report:excel:delete')) throw new Error('当前角色不能删除这张报表');
    await deleteReport(id);
    await addLog('删除', meta ? meta.name : id, '', id);
  },
  async copy(id, extra) {
    const meta = await getMeta(id);
    if (!meta || !(await hasSource(id))) throw new Error('报表不存在');
    if (!canReportAction(meta.permissions, 'report:excel:add')) throw new Error('当前角色不能复制这张报表');
    const patch = extra && typeof extra === 'object' ? extra : {};
    const row = blankMeta({
      ...meta,
      ...patch,
      id: newId('rpt'),
      name: cleanText(patch.name) || (meta.name + ' 副本'),
      code: cleanText(patch.code) || (meta.code + '_COPY' + Date.now().toString(36).slice(-4)),
      status: 'draft',
      version: 1,
      template: false,
      creator: currentUser(),
      createdAt: now(),
      updatedAt: now(),
    });
    row.fileName = meta.fileName || 'source.xlsx';
    await assertCodeFree(row.code, row.id);
    try {
      await copySource(id, row.id);
      await saveMeta(row);
    } catch (error) {
      await deleteReport(row.id).catch(() => {});
      throw error;
    }
    await addLog('复制', row.name, meta.code, row.id);
    return row;
  },
  async exportReport(id) {
    const meta = await getMeta(id);
    const buffer = await readSource(id);
    if (!meta || !buffer) throw new Error('报表不存在');
    await deliverSource(meta, buffer, meta.fileName);
  },
  async exportHistory(reportId, historyId) {
    const meta = await getMeta(reportId);
    const source = await readHistorySource(reportId, historyId);
    if (!meta || !source) throw new Error('历史版本不存在');
    await deliverSource(meta, source.buffer, source.fileName);
  },
  async exportWorkbook(meta, workbook) {
    if (!workbook) throw new Error('没有可导出的表格');
    assertCanExport(meta);
    const name = (meta && meta.name) || 'Sheet1';
    const buffer = meta && meta.id ? await readSource(meta.id) : null;
    const blob = await workbookToBlob(workbook, name, buffer);
    downloadBlob(blob, downloadName(meta, 'source.xlsx'));
    await addLog('下载', name, '导出 Sheet1', meta && meta.id);
  },
  history: listHistory,
  historyRow: getHistory,
  async rollback(reportId, historyId) {
    const row = await getHistory(historyId);
    const meta = await getMeta(reportId);
    if (!row || !meta || !row.workbook) throw new Error('版本不存在');
    if (row.reportId !== reportId) throw new Error('版本不属于这张报表');
    if (meta.status === 'disabled') throw new Error('报表已停用，不能恢复');
    if (!canReportAction(meta.permissions, 'report:excel:rollback')) throw new Error('当前角色不能恢复历史版本');
    meta.updatedAt = now();
    meta.status = 'draft';
    let version = Number(meta.version || 1);
    const backup = await rememberHistory({ ...meta, version: version + 1 }, '恢复前自动保留');
    if (backup) version += 1;
    version += 1;
    meta.version = version;
    const restored = await restoreHistory(reportId, historyId);
    if (restored && restored.fileName) meta.fileName = restored.fileName;
    await saveMeta(meta);
    await rememberHistory(meta, '恢复到 v' + row.version);
    const who = [row.user, row.dept].filter(Boolean).join(' / ');
    await addLog('恢复', meta.name, '恢复到 v' + row.version + (who ? '，原编辑 ' + who : ''), meta.id);
    return meta;
  },
  async logs() {
    const [list, metas] = await Promise.all([listLogs(), listMeta()]);
    const visible = new Set();
    const existing = new Set();
    (metas || []).forEach((row) => {
      existing.add(row.id);
      if (canBrowseReport(row)) visible.add(row.id);
    });
    const backend = reportPermsFromBackend();
    const dept = currentDept();
    const me = currentUser();
    const namedUser = me && me !== '当前用户';
    return (Array.isArray(list) ? list : []).filter((item) => {
      if (!item) return false;
      if (namedUser && item.user && item.user === me) return true;
      if (!item.reportId) return !backend;
      if (visible.has(item.reportId)) return true;
      if (existing.has(item.reportId)) return false;
      if (!backend) return true;
      return !!(dept && item.dept && item.dept === dept);
    });
  },
};
