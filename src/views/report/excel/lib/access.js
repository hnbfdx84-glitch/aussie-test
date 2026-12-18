import store from '@/store/index';

export const REPORT_PERMS = [
  { code: 'report:excel:add', label: '新增' },
  { code: 'report:excel:delete', label: '删除' },
  { code: 'report:excel:update', label: '修改' },
  { code: 'report:excel:query', label: '查询' },
  { code: 'report:excel:import', label: '导入' },
  { code: 'report:excel:export', label: '导出' },
  { code: 'report:excel:download', label: '下载' },
  { code: 'report:excel:upload', label: '上传' },
  { code: 'report:excel:formula', label: '公式编辑' },
  { code: 'report:excel:style', label: '样式编辑' },
  { code: 'report:excel:publish', label: '发布' },
  { code: 'report:excel:rollback', label: '回滚' },
  { code: 'report:excel:history', label: '历史' },
  { code: 'report:excel:permission', label: '权限' },
  { code: 'report:excel:design', label: '在线编辑' },
  { code: 'report:excel:config', label: '报表配置' },
];

const ROLE_CODES = {
  admin: REPORT_PERMS.map((item) => item.code),
  editor: [
    'report:excel:query', 'report:excel:update', 'report:excel:import', 'report:excel:export',
    'report:excel:download', 'report:excel:upload', 'report:excel:formula', 'report:excel:style',
    'report:excel:design',
  ],
  viewer: ['report:excel:query', 'report:excel:download'],
};

export const ROLE_OPTIONS = [
  { value: 'admin', label: '报表管理员' },
  { value: 'editor', label: '报表编辑员' },
  { value: 'viewer', label: '报表查看员' },
];

export function currentRole() {
  return 'admin';
}

export function setCurrentRole() {}

export function currentDept() {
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

export function codesForRole(permissions, role) {
  const name = ROLE_CODES[role] ? role : 'admin';
  const saved = permissions && Array.isArray(permissions.roles)
    ? permissions.roles.find((item) => item && item.role === name)
    : null;
  if (saved && Array.isArray(saved.codes)) return saved.codes;
  return ROLE_CODES[name];
}

export function canReportAction(permissions, code) {
  if (systemHasReportPerms()) return canReport(code);
  return codesForRole(permissions, currentRole()).indexOf(code) >= 0;
}

export function reportVisible(permissions, role, deptName, backendMode) {
  const scope = permissions && permissions.dataScope;
  if (!scope || scope === 'all') return true;
  if (!backendMode && role === 'admin') return true;
  if (scope === 'role') {
    if (backendMode) return true;
    const roles = permissions.visibleRoles;
    if (!Array.isArray(roles)) return true;
    return roles.indexOf(role) >= 0;
  }
  if (scope === 'dept') {
    const dept = String((permissions && permissions.dept) || '').trim();
    if (!dept) return true;
    const mine = String(deptName || '').trim();
    if (!mine) return false;
    return mine === dept;
  }
  return true;
}

export function canSeeReport(row) {
  return reportVisible(row && row.permissions, currentRole(), currentDept(), systemHasReportPerms());
}

const DRAFT_CODES = [
  'report:excel:update', 'report:excel:design', 'report:excel:publish', 'report:excel:upload',
  'report:excel:import', 'report:excel:add', 'report:excel:permission', 'report:excel:config',
];

export function canBrowseReport(row) {
  if (!canSeeReport(row)) return false;
  if (row && row.status === 'published') return true;
  return DRAFT_CODES.some((code) => canReportAction(row && row.permissions, code));
}

function permissionSet() {
  return store.state.permissionStore && store.state.permissionStore.permission;
}

function internalCode(code) {
  const text = String(code || '');
  if (text === 'erp:report:excel:UploadSheet') return 'report:excel:upload';
  if (text.indexOf('erp:report:excel:') === 0) return text.slice(4);
  return text;
}

export function menuPerm(code) {
  const internal = internalCode(code);
  const permissions = permissionSet();
  const prefixed = internal.indexOf('report:excel:') === 0 ? 'erp:' + internal : internal;
  if (permissions && permissions.has(prefixed)) return prefixed;
  if (permissions && permissions.has(internal)) return internal;
  if (internal === 'report:excel:upload' && permissions && permissions.has('erp:report:excel:UploadSheet')) {
    return 'erp:report:excel:UploadSheet';
  }
  return prefixed;
}

export function hasMenuCode(code) {
  const permissions = permissionSet();
  if (!permissions || !permissions.size) return false;
  const internal = internalCode(code);
  if (permissions.has(internal) || permissions.has('erp:' + internal)) return true;
  if (internal === 'report:excel:upload' && permissions.has('erp:report:excel:UploadSheet')) return true;
  if (internal === 'report:excel:ReportTemplate' && permissions.has('erp:report:excel:ReportTemplate')) return true;
  return false;
}

function systemHasReportPerms() {
  const permissions = permissionSet();
  if (!permissions || !permissions.size) return false;
  for (const item of permissions) {
    if (String(item).indexOf('report:excel') >= 0) return true;
  }
  return false;
}

export function reportPermsFromBackend() {
  return systemHasReportPerms();
}

export function canReport(code) {
  const internal = internalCode(code);
  if (systemHasReportPerms()) return hasMenuCode(internal);
  const codes = ROLE_CODES[currentRole()] || ROLE_CODES.admin;
  return codes.indexOf(internal) >= 0;
}

function regionSheet(item) {
  return String(item && item.sheet || '').trim().toLowerCase();
}

export function canEditCell(regions, sheetName, r, c) {
  if (!regions || !regions.length) return true;
  const name = String(sheetName || '').trim().toLowerCase();
  const list = regions.filter((item) => item && regionSheet(item) === name);
  if (!list.length) return true;
  const bounds = (item) => {
    let r1 = Number(item.r1);
    let r2 = Number(item.r2);
    let c1 = Number(item.c1);
    let c2 = Number(item.c2);
    if (![r1, r2, c1, c2].every(Number.isFinite)) return null;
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
    return { r1, r2, c1, c2 };
  };
  const inside = (item) => {
    const box = bounds(item);
    return !!box && r >= box.r1 && r <= box.r2 && c >= box.c1 && c <= box.c2;
  };
  if (list.some((item) => item.access === 'readonly' && inside(item))) return false;
  const edits = list.filter((item) => item.access === 'edit' && bounds(item));
  if (edits.length) return edits.some(inside);
  return true;
}

export function lineHasLockedCell(regions, sheetName, axis, at, limit) {
  const name = String(sheetName || '').trim().toLowerCase();
  const list = (regions || []).filter((item) => item && regionSheet(item) === name);
  if (!list.length) return false;
  const end = Math.max(1, Number(limit) || 1);
  const boxes = [];
  list.forEach((item) => {
    let r1 = Number(item.r1);
    let r2 = Number(item.r2);
    let c1 = Number(item.c1);
    let c2 = Number(item.c2);
    if (![r1, r2, c1, c2].every(Number.isFinite)) return;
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
    boxes.push({ access: item.access, r1, r2, c1, c2 });
  });
  const crosses = (box) => (axis === 'row'
    ? at >= box.r1 && at <= box.r2 && box.c2 >= 1 && box.c1 <= end
    : at >= box.c1 && at <= box.c2 && box.r2 >= 1 && box.r1 <= end);
  if (boxes.some((box) => box.access === 'readonly' && crosses(box))) return true;
  const anyEdit = boxes.some((box) => box.access === 'edit');
  if (!anyEdit) return false;
  const spans = [];
  boxes.forEach((box) => {
    if (box.access !== 'edit' || !crosses(box)) return;
    spans.push(axis === 'row'
      ? [Math.max(1, box.c1), Math.min(end, box.c2)]
      : [Math.max(1, box.r1), Math.min(end, box.r2)]);
  });
  spans.sort((a, b) => a[0] - b[0]);
  let covered = 1;
  for (let i = 0; i < spans.length; i++) {
    if (spans[i][0] > covered) return true;
    if (spans[i][1] + 1 > covered) covered = spans[i][1] + 1;
    if (covered > end) return false;
  }
  return covered <= end;
}

export function shiftRegions(regions, sheetName, axis, at, count, removing) {
  const name = String(sheetName || '').trim().toLowerCase();
  const n = count || 1;
  return (regions || []).map((item) => {
    if (!item || regionSheet(item) !== name) return item;
    const next = { ...item };
    const key1 = axis === 'row' ? 'r1' : 'c1';
    const key2 = axis === 'row' ? 'r2' : 'c2';
    const span = shiftSpan(Number(item[key1]), Number(item[key2]), at, n, removing);
    if (!span) return null;
    next[key1] = span[0];
    next[key2] = span[1];
    return next;
  }).filter(Boolean);
}

function shiftSpan(start, stop, at, count, removing) {
  let a = start;
  let b = stop;
  if (![a, b].every(Number.isFinite)) return [start, stop];
  if (a > b) {
    const t = a;
    a = b;
    b = t;
  }
  if (!removing) {
    if (b < at) return [a, b];
    if (a > at) return [a + count, b + count];
    return [a, b + count];
  }
  const end = at + count - 1;
  if (b < at) return [a, b];
  if (a > end) return [a - count, b - count];
  const keptBefore = a < at ? at - a : 0;
  const keptAfter = b > end ? b - end : 0;
  if (!keptBefore && !keptAfter) return null;
  const nextStart = a < at ? a : at;
  return [nextStart, nextStart + keptBefore + keptAfter - 1];
}

export function defaultRoleMatrix() {
  return ROLE_OPTIONS.map((role) => ({
    role: role.value,
    label: role.label,
    codes: ROLE_CODES[role.value].slice(),
  }));
}
