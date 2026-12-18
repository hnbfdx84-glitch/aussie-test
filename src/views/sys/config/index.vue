<template>
  <div class='main-sty'>
    <!--  头部搜索区域 -->
    <div class="con-header">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-row>
          <el-space>
            <el-form-item>
              <el-input v-model="queryParams.key" placeholder="请输入key" class="input-with-select" @keyup.enter="handleQuery"/>
            </el-form-item>
            <el-form-item>
              <el-input v-model="queryParams.value" placeholder="请输入value" class="input-with-select"
                        @keyup.enter="handleQuery"/>
            </el-form-item>
            <el-form-item prop="platformCode">
              <el-select
                  v-model="queryParams.status"
                  placeholder="请选择状态"
                  style="width: 100%"
              >
                <el-option key="0" label="停用" value="0"/>
                <el-option key="1" label="启用" value="1"/>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="handleQuery">查询</el-button>
              <el-button type="primary" @click="resetQueryForm">重置</el-button>
            </el-form-item>
          </el-space>
        </el-row>
        <!--功能区域 -->
        <el-row>
          <el-form-item>
            <el-space>
              <el-button type="primary" class="im-but-one" @click="handleAdd">
                <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
                <span>添加配置</span>
              </el-button>
              <el-button :disabled="multiple" @click="handleDelete">删除</el-button>
            </el-space>
          </el-form-item>
        </el-row>
      </el-form>
    </div>
    <!-- 表单 -->
    <GlobalTable ref="globalTable" class="config_table" height="calc(100vh - 220px)" :tableData="tableData" :size="50"
                 @loadTable="loadTableData" border style="width: 100%;margin-bottom:16px;"
                 @selectionChange="handleSelectionChange">
      <template #field>
        <el-table-column type="index" width="38"/>
        <el-table-column type="selection" width="38"/>
        <el-table-column prop="key" label="key" width="300" show-overflow-tooltip>
          <template #default="scope">
            <div class="cell-flex">
              <span class="ellipsis-cell">{{ scope.row.key }}</span>
              <copy class="copy-icon" @click.stop="CopyText(scope.row.key)" title='复制Key' size="14" fill="#2094F3"
                    :strokeWidth="3"/>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="value" label="value" sortable="custom" show-overflow-tooltip>
          <template #default="scope">
            <div class="cell-flex">
              <span class="ellipsis-cell">{{ scope.row.value }}</span>
              <copy class="copy-icon" @click.stop="CopyText(scope.row.value)" title='复制Value' size="14" fill="#2094F3"
                    :strokeWidth="3"/>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 1" type="success">启用</el-tag>
            <el-tag v-else type="danger">停用</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" width="280" show-overflow-tooltip>
          <template #default="scope">
            <div class="cell-flex">
              <span class="ellipsis-cell">{{ scope.row.remark }}</span>
              <copy class="copy-icon" @click.stop="CopyText(scope.row.remark)" title='复制备注' size="14" fill="#2094F3"
                    :strokeWidth="3"/>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="operate" label="操作" width="60">
          <template #default="scope">
            <el-button class='el-button--blue' @click="handleUpdate(scope.$index, scope.row)">编辑</el-button>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>
  <el-dialog v-model="dialog.visible" :title="dialog.title" destroy-on-close='true' width="600px">
    <el-form ref="dataFormRef" :inline="true" :model="formData" :rules="rules" class="form-width-fill"
             label-width="auto">

      <el-form-item label="key" prop="key">
        <el-input v-model="formData.key" placeholder="请输入key"/>
      </el-form-item>
      <el-form-item label="value" prop="value">
        <el-input v-model="formData.value"
                  placeholder="请输入value"
                  :autosize="{ minRows: 2, maxRows: 8 }"
                  type="textarea"/>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="formData.status" placeholder="请选择状态">
          <el-option label="停用" value="0"/>
          <el-option label="启用" value="1"/>
        </el-select>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
            v-model="formData.remark"
            placeholder="请输入备注"
            type="textarea"
        />
      </el-form-item>
    </el-form>
    <template #footer>
			<span class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" @click="submitForm">提交</el-button>
			</span>
    </template>
  </el-dialog>
</template>
<script>
export default {name: "配置中心"};
</script>
<script setup>
import {Copy, Plus} from '@icon-park/vue-next';
import {ElForm, ElMessage} from 'element-plus';
import {onMounted, reactive, ref, toRefs, getCurrentInstance} from 'vue';
import {listConfigPages, addConfigAccount, updateConfigAccount, deleteConfigAccount} from "@/api/sys/admin/config.js"
import CopyText from "@/utils/copy_text.js";

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const globalTable = ref();
const state = reactive({
  // 选中ID数组
  ids: [],
  single: false,
  multiple: true,
  selected: false,
  userList: [],
  // 非单个禁用
  loading: true,
  // 表格树数据
  tableData: {records: [], total: 0},
  // 弹窗属性
  dialog: {visible: false, title: '添加配置'},
  // 查询参数
  queryParams: {key: "", value: "", status: ""},
  // 表单数据
  formData: {
    key: "",
    value: "",
    status: "1",
    remark: "",
  },
  // 表单参数校验
  rules: {
    key: [{required: true, message: '配置key不能为空', trigger: 'blur'}],
    value: [{required: true, message: '配置value不能为空', trigger: 'blur'}],
    status: [{required: true, message: '配置状态不能为空', trigger: 'change'}],
  },
});

const {
  ids,
  multiple,
  queryParams,
  tableData,
  formData,
  rules,
  dialog,
} = toRefs(state);

const {proxy} = getCurrentInstance();

function handleQuery() {
  globalTable.value.loadTable(state.queryParams);
}

function cancel() {
  resetForm();
  state.dialog.visible = false;
}

function resetQueryForm() {
  state.queryParams = {
    key: "",
    value: "",
    status: "",
  };
  handleQuery();
}

function resetForm() {
  state.formData = {
    key: "",
    value: "",
    status: "1",
    remark: "",
  };
}

function submitForm() {
  dataFormRef.value.validate((isValid) => {
    if (isValid) {
      if (state.formData.id) {
        updateConfigAccount(state.formData).then(res => {
          ElMessage.success('修改成功');
          state.dialog.visible = false;
          handleQuery();
        });
      } else {
        addConfigAccount(state.formData).then(res => {
          ElMessage.success('保存成功');
          state.dialog.visible = false;
          handleQuery();
        })
      }
    }
  });
}

async function handleUpdate(index, row) {
  state.dialog.visible = true;
  state.dialog.title = '编辑配置'
  state.formData = {...row}
  state.formData.status = state.formData.status.toString()
}

function handleSelectionChange(selection) {
  state.ids = selection.map((item) => item.id);
  state.single = selection.length !== 1;
  state.multiple = !selection.length;
}

function loadTableData(param) {
  listConfigPages(param).then(res => {
    state.tableData.records = res.data.records
    state.tableData.total = res.data.total
  })
}

function handleDelete() {
  var myids = state.ids.join(",");
  deleteConfigAccount(myids).then(res => {
    ElMessage.success('删除成功');
    handleQuery();
  })
}

//方法
function handleAdd() {
  state.dialog.visible = true
  state.dialog.title = '添加配置'
  resetForm()
}

onMounted(() => {
  handleQuery();
});

</script>
<style scoped="scoped">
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

:deep(.el-popper) {
  max-width: 700px !important;
}

</style>
