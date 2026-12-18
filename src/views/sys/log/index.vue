<template>
  <div class='main-sty'>
    <!--  头部搜索区域 -->
    <div class="con-header">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-row>
          <el-space>
            <el-form-item>
              <el-input v-model="queryParams.account" placeholder="账号" class="input-with-select"/>
            </el-form-item>
            <el-form-item>
              <el-date-picker
                  v-model="queryParams.createDate"
                  type="date"
                  placeholder="请选择日期"
                  :disabled-date="disabledDate"
                  value-format="YYYY-MM-DD"
                  format="YYYY-MM-DD"
                  @blur="handleQuery"
                  :clearable="false"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="success" @click="handleQuery">查询</el-button>
              <el-button @click="resetQueryForm">重置</el-button>
            </el-form-item>
          </el-space>
        </el-row>
      </el-form>
    </div>
    <!-- 表单 -->
    <GlobalTable ref="globalTable" height="calc(100vh - 220px)" :tableData="tableData" :size="50"
                 @loadTable="loadTableData" border style="width: 100%;margin-bottom:16px;"
                 :rowClassName="rowClassName">
      <template #field>
        <el-table-column prop="username" label="账号"/>
        <el-table-column prop="time" label="时间"/>
        <el-table-column prop="module" label="模块">
          <template #default="scope">
            {{ scope.row.description ? scope.row.description.split("-")[0] : "" }}
          </template>
        </el-table-column>
        <el-table-column prop="operation" label="操作">
          <template #default="scope">
            {{ scope.row.description ? scope.row.description.split("-")[1] : "" }}
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>
</template>
<script>
export default {name: "操作日志"};
</script>
<script setup>
import {ElForm} from 'element-plus';
import {onMounted, reactive, ref, toRefs, getCurrentInstance} from 'vue';
import {listLogPages} from "@/api/sys/admin/operateLog.js"

const queryFormRef = ref(ElForm);
const globalTable = ref();
const disabledDate = (time) => {
  return time.getTime() > Date.now()
}
const rowClassName = ({row, rowIndex}) => {
  return (row.description.includes('修改') || row.description.includes('编辑') || row.description.includes('新增')) ?
      'warning-row' : (row.description.includes('删除') ? 'danger-row' : '');
}
const state = reactive({
  // 选中ID数组
  userList: [],
  // 非单个禁用
  loading: true,
  // 表格树数据
  tableData: {records: [], total: 0},
  // 查询参数
  queryParams: {account: "", createDate: new Date().format('yyyy-MM-dd')},
});

const {
  queryParams,
  tableData,
} = toRefs(state);

const {proxy} = getCurrentInstance();

function handleQuery() {
  loadTableData(state.queryParams);
}

function resetQueryForm() {
  state.queryParams = {
    account: "",
    createDate: new Date().format('yyyy-MM-dd')
  };
  handleQuery();
}

function loadTableData(param) {
  param.currentpage = globalTable.value?.state?.currentPage ?? 1;
  param.pagesize = globalTable.value?.state?.pagesize ?? 50;
  listLogPages(param).then(res => {
    state.tableData.records = res.data.records
    state.tableData.total = res.data.total
  })
}

onMounted(() => {
  handleQuery();
});

</script>
<style>

.el-table .warning-row {
  background-color: #fdf6ec;
}

.el-table .danger-row {
  background-color: #febcac;
}

.tag-mr {
  margin-right: 4px;
  margin-bottom: 4px;
  display: inline-block
}

.con-header .el-form--inline .el-form-item {
  margin-right: 0px;
}

.con-header .el-form-item--default {
  margin-bottom: 0;
}

.el-form--inline {
  .el-form-item {
    .el-input, .el-cascader, .el-select, .el-autocomplete {
      width: 100%;
    }
  }
}

.cell-flex {
  display: flex;
  align-items: center;
  min-width: 0; /* 关键，防止flex子项溢出 */
}

.ellipsis-cell {
  flex: 1 1 0%;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}


</style>
