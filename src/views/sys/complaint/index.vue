 
<template>
  <div class="app-container">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">
      <el-form-item>
        <el-button type="success" :icon="Plus" v-hasPerm="'erp:complaint:add'" @click="handleAdd"
          >新增</el-button
        >
        <el-button
          type="danger"
          :icon="Delete"
          :disabled="single"
          v-hasPerm="'erp:complaint:del'"
          @click="handleDelete"
          >删除
        </el-button>
      </el-form-item>

      <el-form-item prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="投诉类型"
          @keyup.enter="handleQuery"
        />
      </el-form-item>

      <el-form-item prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="投诉状态"
          clearable
        >
          <el-option :value="1" label="正常" />
          <el-option :value="0" label="禁用" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          class="filter-item"
          type="primary"
          :icon="Search"
          @click="handleQuery"
        >
          搜索
        </el-button>
        <el-button :icon="Refresh" @click="resetQuery"> 重置 </el-button>
      </el-form-item>
    </el-form>

    <el-table
      v-loading="loading"
      :data="complaintList"
      row-key="id"
      :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column prop="name" label="投诉类型" />
      <el-table-column prop="categoryName" label="产品类型" />
      <el-table-column prop="status" label="状态">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 1" type="success">正常</el-tag>
          <el-tag v-else type="info">禁用</el-tag>
        </template>
      </el-table-column>

      <el-table-column prop="sort" label="显示排序" />

      <el-table-column label="操作" align="center" width="150">
        <template #default="scope">
          <el-button v-if="scope.row.parentId === '0'"
                     type="success"
                     link
                     v-hasPerm="'erp:complaint:add'"
                     @click.stop="handleAdd(scope.row)"
          >新增
          </el-button>

          <el-button
            type="primary"
            link
            @click.stop="handleUpdate(scope.row)"
            v-hasPerm="'erp:complaint:edit'"
          >编辑
          </el-button>

          <el-button
            type="danger"
            link
            v-hasPerm="'erp:complaint:del'"
            @click.stop="handleDelete(scope.row)"
          >删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改部门对话框 -->
    <el-dialog
      :title="dialog.title"
      v-model="dialog.visible"
      width="600px"
      @closed="cancel"
    >
      <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
      >
        <el-form-item label="上级类型" prop="id">
          <el-tree-select
            v-model="formData.parentId"
            placeholder="选择上级类型"
            :data="complaintOptions"
            filterable
            check-strictly
            :disabled="formData.id !== undefined"
          />
        </el-form-item>
        <el-form-item label="投诉类型" prop="name">
          <el-input v-model="formData.name" placeholder="请输入投诉类型" />
        </el-form-item>
        <el-form-item v-if="formData.parentId === '0'" label="产品品类" prop="categoryId">
          <el-select v-model="formData.categoryId" filterable placeholder="请选择产品品类">
            <el-option label="通用" value="0" />
            <el-option v-for="item in categoryList" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status" >
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">正常</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="显示排序" prop="sort">
          <el-input-number
            v-model="formData.sort"
            controls-position="right"
            style="width: 100px"
            :min="0"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm"> 确 定 </el-button>
          <el-button @click="cancel"> 取 消 </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
<script setup>
// Vue依赖
import {onMounted, reactive, ref, toRefs} from 'vue';

// API依赖
import {
  addComplaint,
  deleteComplaint,
  getComplaintFormData,
  listComplaint,
  listSelectComplaint,
  updateComplaint
} from '@/api/sys/admin/complaint.js';
import categoryApi from '@/api/erp/material/categoryApi.js';

// 组件依赖
import {Delete, Plus, Refresh, Search} from '@element-plus/icons-vue';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus';

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);

const state = reactive({
  // 选中ID数组
  ids: [],
  // 非单个禁用
  single: true,
  loading: true,
  // 表格树数据
  complaintList: [],
  // 投诉类型下拉选项
  complaintOptions: [],
  categoryList: [],
  // 弹窗属性
  dialog: {visible: false},
  // 查询参数
  queryParams: {status: 1, name: ''},
  // 表单数据
  formData: {
    parentId: '0',
    categoryId: '0',
    sort: 1,
    status: 1,
  },
  // 表单参数校验
  rules: {
    parentId: [
      {required: true, message: '上级类型不能为空', trigger: 'blur'},
    ],
    name: [{required: true, message: '投诉类型不能为空', trigger: 'blur'}],
    sort: [{required: true, message: '排序不能为空', trigger: 'blur'}],
    status: [{required: true, message: '状态不能为空', trigger: 'blur'}],
    categoryId: [{required: true, message: '品类不能为空', trigger: 'blur'}],
  },
});

const {
  single,
  loading,
  complaintList,
  categoryList,
  complaintOptions,
  queryParams,
  formData,
  rules,
  dialog,
} = toRefs(state);

/**
 * 投诉类型查询
 */
function handleQuery() {
  state.loading = true;
  listComplaint(queryParams.value).then(({data}) => {
    state.complaintList = data;
    state.loading = false;
  });
}

/**
 * 重置查询
 */
function resetQuery() {
  queryFormRef.value.resetFields();
  handleQuery();
}

function handleSelectionChange(selection) {
  state.ids = selection.map((item) => item.id);
  state.single = selection.length === 0;
}

/**
 * 加载投诉类型下拉数据源
 */
async function loadComplaintData() {
  const complaintOptions = [];
  listSelectComplaint().then((response) => {
    const rootComplaintOption = {
      value: '0',
      label: '顶级投诉类型',
      children: response.data,
    };
    complaintOptions.push(rootComplaintOption);
    state.complaintOptions = complaintOptions;
  });
}

async function loadCategoryList() {
  categoryApi.list({}).then((res) => {
    state.categoryList = res.data.records
  });
}

/**
 * 添加投诉类型
 */
function handleAdd(row) {
  loadComplaintData();
  state.formData.id = undefined;
  if (row.id) {
    state.formData.parentId = row.id;
    state.formData.categoryId = row.categoryId || '0';
    state.formData.productLineId = row.productLineId || '0';
  }
  state.dialog = {
    title: '添加投诉类型',
    visible: true,
  };
}

/**
 * 修改投诉类型
 */
async function handleUpdate(row) {
  await loadComplaintData();
  const complaintId = row.id || state.ids;
  state.dialog = {
    title: '修改投诉类型',
    visible: true,
  };
  getComplaintFormData(complaintId).then((response) => {
    state.formData = response.data;
  });
}

/**
 * 部门表单提交
 */
function submitForm() {
  dataFormRef.value.validate((valid) => {
    if (valid) {
      if (state.formData.parentId === '0') {
        state.formData.productLineId = state.categoryList.find((item) => item.id === state.formData.categoryId)?.productLineId || '0';
      }

      if (state.formData.id) {
        updateComplaint(state.formData.id, state.formData).then(() => {
          ElMessage.success('修改成功');
          cancel();
          handleQuery();
        });
      } else {
        addComplaint(state.formData).then(() => {
          ElMessage.success('新增成功');
          cancel();
          handleQuery();
        });
      }
    }
  });
}

/**
 * 删除投诉类型
 *
 * @param row
 */
function handleDelete(row) {
  const ids = [row.id || state.ids].join(',');
  ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        deleteComplaint(ids)
            .then(() => {
              handleQuery();
              ElMessage.success('删除成功');
            })
            .catch(() => {
              console.log(`删除失败`);
            });
      })
      .catch(() => ElMessage.info('已取消删除'));
}

/**
 * 取消/关闭弹窗
 **/
function cancel() {
  dialog.value.visible = false;
  formData.value.id = undefined;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
}

onMounted(() => {
  handleQuery();
  loadCategoryList()
});

defineExpose({
  state
})

</script>
<style>
.app-container{
	margin:20px;
}
</style>
