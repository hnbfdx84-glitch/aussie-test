<template>
  <div class="main-sty excel-page">
    <el-form class="excel-query" :inline="true" :model="query" @submit.prevent="search">
      <el-form-item>
        <el-input v-model="query.user" clearable placeholder="编辑人" style="width: 140px" />
      </el-form-item>
      <el-form-item>
        <el-input v-model="query.dept" clearable placeholder="部门" style="width: 140px" />
      </el-form-item>
      <el-form-item>
        <el-input v-model="query.reportName" clearable placeholder="报表名称" style="width: 180px" />
      </el-form-item>
      <el-form-item>
        <el-select v-model="query.action" clearable placeholder="动作" style="width: 120px">
          <el-option v-for="item in actions" :key="item" :label="item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-date-picker v-model="query.dates" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" style="width: 240px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" native-type="submit">查询</el-button>
        <el-button native-type="button" @click="reset">重置</el-button>
        <el-button native-type="button" @click="back">返回</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="pageRows" border height="calc(100vh - 236px)" empty-text="没有符合条件的编辑日志">
      <el-table-column label="时间" align="center" width="200">
        <template #default="scope">{{ formatUpdatedAt(scope.row.time) }}</template>
      </el-table-column>
      <el-table-column prop="user" label="编辑人" align="center" width="120" />
      <el-table-column label="部门" align="center" width="160">
        <template #default="scope">{{ scope.row.dept || '—' }}</template>
      </el-table-column>
      <el-table-column prop="reportName" label="报表" align="center" show-overflow-tooltip />
      <el-table-column prop="action" label="动作" align="center" width="100" />
      <el-table-column prop="detail" label="说明" min-width="220" show-overflow-tooltip />
    </el-table>
    <div class="pager">
      <el-pagination layout="total, prev, pager, next" :total="filtered.length" :page-size="limit" :current-page="page" @current-change="page = $event" />
    </div>
  </div>
</template>

<script>
export default { name: 'ReportExcelJournal' };
</script>
<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { excelReportApi, formatUpdatedAt } from '@/api/report/excelApi.js';
import { backToExcelList } from '@/views/report/excel/lib/nav.js';

const router = useRouter();
const actions = ['保存', '发布', '恢复', '回滚', '修改', '上传', '新增', '删除', '复制', '下载'];
const query = reactive({ user: '', dept: '', reportName: '', action: '', dates: [] });
const applied = reactive({ user: '', dept: '', reportName: '', action: '', dates: [] });
const rows = ref([]);
const page = ref(1);
const limit = 20;
const filtered = computed(() => rows.value.filter((item) => {
  const user = applied.user.trim().toLowerCase();
  const dept = applied.dept.trim().toLowerCase();
  const name = applied.reportName.trim().toLowerCase();
  if (user && String(item.user || '').toLowerCase().indexOf(user) < 0) return false;
  if (dept && String(item.dept || '').toLowerCase().indexOf(dept) < 0) return false;
  if (name && String(item.reportName || '').toLowerCase().indexOf(name) < 0) return false;
  if (applied.action === '恢复') {
    if (item.action !== '恢复' && item.action !== '回滚') return false;
  } else if (applied.action && item.action !== applied.action) return false;
  const day = localDay(item.time);
  const begin = applied.dates && applied.dates[0];
  const end = applied.dates && applied.dates[1];
  if (begin && day && day < begin) return false;
  if (end && day && day > end) return false;
  return true;
}));
const pageRows = computed(() => {
  const start = (page.value - 1) * limit;
  return filtered.value.slice(start, start + limit);
});

onMounted(load);

function localDay(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value).slice(0, 10);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return date.getFullYear() + '-' + month + '-' + day;
}
async function load() {
  try {
    const list = await excelReportApi.logs();
    rows.value = Array.isArray(list) ? list : [];
  } catch (error) {
    ElMessage.error(error.message || '日志加载失败');
  }
}
function search() {
  applied.user = query.user;
  applied.dept = query.dept;
  applied.reportName = query.reportName;
  applied.action = query.action;
  applied.dates = query.dates ? query.dates.slice() : [];
  page.value = 1;
}
function reset() {
  query.user = '';
  query.dept = '';
  query.reportName = '';
  query.action = '';
  query.dates = [];
  search();
}
function back() {
  backToExcelList(router);
}
</script>

<style src="../excel-ui.css"></style>
<style scoped>
.pager { display: flex; justify-content: flex-end; margin-top: 12px; }
</style>
