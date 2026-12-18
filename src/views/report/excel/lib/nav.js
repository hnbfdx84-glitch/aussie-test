import { ElMessage } from 'element-plus';
import { redirectToEdit, redirectToList } from '@/utils/page_helper.js';
import { canBrowseReport, canReportAction, canSeeReport } from '@/views/report/excel/lib/access.js';

export const EXCEL_LIST_TITLE = 'Excel报表';

export function excelTitles(name) {
  const base = name || '报表';
  return {
    design: base + ' 编辑',
    view: base + ' 预览',
    config: base + ' 区域配置',
    history: base + ' 历史',
    permission: base + ' 权限',
  };
}

export function openExcel(router, path, title) {
  redirectToEdit(router, path, title);
}

export function openReportSheet(router, row) {
  if (!row || !row.id) return '';
  const permissions = row.permissions;
  const name = row.name;
  if (
    canReportAction(permissions, 'report:excel:design')
    || canReportAction(permissions, 'report:excel:publish')
    || canReportAction(permissions, 'report:excel:update')
  ) {
    openExcel(router, '/report/excel/design/' + row.id, excelTitles(name).design);
    return 'design';
  }
  if (
    canReportAction(permissions, 'report:excel:query')
    || canReportAction(permissions, 'report:excel:history')
    || canReportAction(permissions, 'report:excel:rollback')
  ) {
    openExcel(router, '/report/excel/view/' + row.id, excelTitles(name).view);
    return 'view';
  }
  return '';
}

export function backToExcelList(router) {
  redirectToList(router, '/report/excel/list', EXCEL_LIST_TITLE);
}

export function closeExcelPopup() {
  window.close();
  if (window.closed) return;
  // 全屏窗口经过路由跳转后，浏览器会忽略单纯的 window.close()。
  const self = window.open('', '_self');
  if (self) self.close();
}

export function guardReport(router, meta, allowed, deniedText) {
  if (!meta) {
    ElMessage.error('报表不存在');
    backToExcelList(router);
    return false;
  }
  if (!canSeeReport(meta)) {
    ElMessage.error('当前账号不能查看这张报表');
    backToExcelList(router);
    return false;
  }
  if (!canBrowseReport(meta)) {
    ElMessage.warning('报表还未发布。发布后，有查看权限的用户才能打开');
    backToExcelList(router);
    return false;
  }
  if (allowed && !allowed(meta)) {
    ElMessage.warning(deniedText || '当前角色不能打开这张报表');
    backToExcelList(router);
    return false;
  }
  return true;
}
