<template>
  <div class="main-sty excel-page" v-if="meta">
    <el-form class="excel-form" label-width="120px" style="max-width: 920px">
      <el-form-item label="数据范围">
        <el-select v-model="form.dataScope" @change="onScope">
          <el-option label="全部可见" value="all" />
          <el-option label="按部门" value="dept" />
          <el-option label="按角色" value="role" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="form.dataScope === 'dept'" label="部门">
        <el-input v-model="form.dept" placeholder="部门名称，需与登录账号的部门一致" />
        <p class="scope-tip">部门名称要和登录账号的部门一致才能看到。还没分配菜单权限时，报表管理员始终可见。菜单权限生效后按登录部门判断。</p>
      </el-form-item>
      <el-form-item v-if="form.dataScope === 'role'" label="可见角色">
        <el-checkbox-group v-model="form.visibleRoles" class="excel-checks">
          <el-checkbox v-for="item in roleOptions" :key="item.value" :label="item.value" :disabled="item.value === 'admin'">{{ item.label }}</el-checkbox>
        </el-checkbox-group>
        <p class="scope-tip">未勾选的角色在列表里看不到这张报表。报表管理员始终可见。菜单权限生效后，这里不再隐藏报表。</p>
        <p v-if="backendPerms" class="scope-tip">后台权限已生效，这里的可见角色不会隐藏报表。</p>
      </el-form-item>
      <el-form-item label="按钮权限">
        <div v-for="role in form.roles" :key="role.role" class="role-card">
          <div class="role-name">{{ role.label }}</div>
          <el-checkbox-group v-model="role.codes" class="excel-checks" @change="(codes) => onRoleCodes(role, codes)">
            <el-checkbox v-for="item in perms" :key="item.code" :label="item.code" :disabled="checkboxDisabled(role, item.code)">{{ item.label }}</el-checkbox>
          </el-checkbox-group>
        </div>
      </el-form-item>
      <el-form-item>
        <div class="excel-actions">
          <el-button type="primary" @click="save">保存</el-button>
          <el-button @click="back">返回</el-button>
        </div>
      </el-form-item>
    </el-form>
    <p class="excel-note">列表上的角色切换已去掉，当前账号在未分配菜单权限时按报表管理员这组勾选显示。菜单里一旦有报表权限，按钮改按菜单标识控制，标识写成 erp:report:excel:动作，例如 erp:report:excel:update。公式编辑、样式编辑在打开在线编辑后生效。</p>
  </div>
</template>

<script>
export default { name: 'ReportExcelPermission' };
</script>
<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { onBeforeRouteLeave, useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { excelReportApi } from '@/api/report/excelApi.js';
import { REPORT_PERMS, ROLE_OPTIONS, currentDept, defaultRoleMatrix } from '@/views/report/excel/lib/access.js';
import { backToExcelList, guardReport } from '@/views/report/excel/lib/nav.js';

const route = useRoute();
const router = useRouter();
const meta = ref(null);
const perms = REPORT_PERMS;
const roleOptions = ROLE_OPTIONS;
const backendPerms = computed(() => excelReportApi.permsFromBackend());
const ready = ref(false);
const dirty = ref(false);
const form = reactive({ dataScope: 'all', dept: '', visibleRoles: ['admin', 'editor', 'viewer'], roles: defaultRoleMatrix() });

watch(form, () => {
  if (ready.value) dirty.value = true;
}, { deep: true });

onMounted(load);
watch(() => route.params.id, (id, prev) => {
  if (prev && id && id !== prev) load();
});
function applyPermissions(saved) {
  if (!saved) {
    form.dataScope = 'all';
    form.dept = '';
    form.visibleRoles = ['admin', 'editor', 'viewer'];
    form.roles = defaultRoleMatrix();
    return;
  }
  form.dataScope = saved.dataScope || 'all';
  form.dept = saved.dept || '';
  form.visibleRoles = normalizeVisible(saved.visibleRoles);
  form.roles = normalizeRoles(saved.roles);
}
async function load() {
  ready.value = false;
  try {
    const info = await excelReportApi.getMeta(route.params.id);
    if (!guardReport(router, info, (row) => excelReportApi.canOn(row.permissions, 'report:excel:permission'), '当前角色不能修改权限')) return;
    meta.value = info;
    applyPermissions(info.permissions);
  } catch (error) {
    ElMessage.error(error.message || '权限打开失败');
    backToExcelList(router);
    return;
  }
  await nextTick();
  dirty.value = false;
  ready.value = true;
}
function normalizeVisible(list) {
  const allowed = { admin: true, editor: true, viewer: true };
  const next = (Array.isArray(list) ? list : ['admin', 'editor', 'viewer']).filter((item) => allowed[item]);
  if (next.indexOf('admin') < 0) next.unshift('admin');
  return next;
}
function normalizeRoles(saved) {
  const byRole = {};
  (saved || []).forEach((item) => {
    if (item && item.role) byRole[item.role] = item;
  });
  return defaultRoleMatrix().map((item) => {
    const found = byRole[item.role];
    const codes = found && Array.isArray(found.codes) ? found.codes.slice() : item.codes.slice();
    if (item.role === 'admin' && codes.indexOf('report:excel:permission') < 0) codes.push('report:excel:permission');
    if (codes.indexOf('report:excel:design') < 0) {
      const drop = { 'report:excel:formula': true, 'report:excel:style': true };
      return { role: item.role, label: item.label, codes: codes.filter((code) => !drop[code]) };
    }
    return { role: item.role, label: item.label, codes };
  });
}
function onScope(value) {
  if (value === 'role') form.visibleRoles = normalizeVisible(form.visibleRoles);
}
function checkboxDisabled(role, code) {
  if (role.role === 'admin' && code === 'report:excel:permission') return true;
  if ((code === 'report:excel:formula' || code === 'report:excel:style') && role.codes.indexOf('report:excel:design') < 0) return true;
  return false;
}
function onRoleCodes(role, codes) {
  const next = Array.isArray(codes) ? codes.slice() : role.codes.slice();
  if (role.role === 'admin' && next.indexOf('report:excel:permission') < 0) next.push('report:excel:permission');
  const kept = next.indexOf('report:excel:design') < 0
    ? next.filter((code) => code !== 'report:excel:formula' && code !== 'report:excel:style')
    : next;
  if (kept.length !== role.codes.length || kept.some((code, index) => code !== role.codes[index])) role.codes = kept;
}
onBeforeRouteLeave(async () => {
  if (!dirty.value) return true;
  try {
    await ElMessageBox.confirm('权限还没保存，离开后这次修改会丢掉。', '离开页面');
    return true;
  } catch {
    return false;
  }
});
function back() {
  backToExcelList(router);
}
async function save() {
  if (!meta.value) return;
  const dept = String(form.dept || '').trim();
  if (form.dataScope === 'dept' && !dept) {
    ElMessage.warning('按部门可见时，请填写部门名称');
    return;
  }
  const visibleRoles = normalizeVisible(form.visibleRoles);
  const roles = normalizeRoles(form.roles);
  if (!excelReportApi.permsFromBackend()) {
    const mine = excelReportApi.currentRole();
    const roleRow = roles.find((item) => item.role === mine);
    if (roleRow && roleRow.codes.indexOf('report:excel:permission') < 0) {
      ElMessage.warning('不能取消报表管理员的“权限”，否则打不开本页');
      return;
    }
    if (form.dataScope === 'role' && visibleRoles.indexOf(mine) < 0) {
      ElMessage.warning('不能把报表管理员从可见角色里去掉，否则会看不到这张报表');
      return;
    }
  }
  if (form.dataScope === 'dept') {
    const previewAdmin = !excelReportApi.permsFromBackend() && excelReportApi.currentRole() === 'admin';
    const mineDept = currentDept();
    if (!previewAdmin && mineDept !== dept) {
      try {
        await ElMessageBox.confirm(
          mineDept
            ? '当前登录部门是“' + mineDept + '”，和填写的部门不一致。保存后，当前账号会看不到这张报表。'
            : '当前账号没有读到登录部门。保存后，当前账号会看不到这张报表。',
          '按部门可见',
        );
      } catch {
        return;
      }
    }
  }
  const permissions = {
    dataScope: form.dataScope || 'all',
    dept: form.dataScope === 'dept' ? dept : '',
    visibleRoles: form.dataScope === 'role' ? visibleRoles : ['admin', 'editor', 'viewer'],
    roles,
  };
  try {
    const saved = await excelReportApi.saveInfo({
      id: route.params.id,
      permissions,
    }, ['permissions']);
    meta.value = saved;
    ready.value = false;
    form.dept = saved.permissions.dept;
    form.visibleRoles = visibleRoles;
    form.roles = roles;
    dirty.value = false;
    await nextTick();
    ready.value = true;
    ElMessage.success('权限已保存');
  } catch (error) {
    ElMessage.error(error.message || '保存失败');
  }
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.scope-tip { margin: 6px 0 0; color: #909399; font-size: 12px; line-height: 1.5; }
</style>
