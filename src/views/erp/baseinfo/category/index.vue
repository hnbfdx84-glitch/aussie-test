<template>
  <div class="main-sty">
    <div class="con-header">
      <el-row>
        <el-space>
          <el-button v-hasPerm="'erp:category:add'" @click="Add" type="primary" class="im-but-one">
            <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
            <span>添加品类</span>
          </el-button>

          <el-input v-model="searchKeywords" @input="loadData" placeholder="请输入品类名称" clearable="true"
                    class="input-with-select">
            <template #append>
              <el-button @click.stop="loadData">
                <el-icon style="font-size: 16px;align-itmes:center">
                  <search/>
                </el-icon>
              </el-button>
            </template>
          </el-input>
        </el-space>
        <div class='rt-btn-group'>
          <el-button class='ic-btn' v-if="false" title='帮助文档'>
            <help theme="outline" size="16" :strokeWidth="3"/>
          </el-button>
        </div>
      </el-row>
    </div>
    <!--表单-->
    <el-row>
      <GlobalTable ref="globalTable" :tableData="tableData" @selectionChange='handleSelect'
                   :defaultSort="{ prop: 'opttime', order: 'descending' }" @loadTable="loadTableData" :stripe="false"
                   height="calc(100vh - 198px)" :size="50">
        <template #field>
          <el-table-column prop="name" label="品类名称" sortable width="150"/>
          <el-table-column prop="lineName" label="产品线" show-overflow-tooltip sortable>
            <template #default="scope">
              <el-tag v-for="(item,index) in scope.row.lineName.split(',')"
                      :key="index"
                      type="danger" style="margin-right: 5px">{{ item }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="remark" label="备注" show-overflow-tooltip width="200"/>
          <el-table-column prop="opttime" label="操作时间" sortable width="180"/>
          <el-table-column prop="operate" label="操作" width="140" sortable>
            <template #default="scope">
              <el-button v-hasPerm="'erp:category:edit'" class='el-button--blue' @click="Edit(scope.row)">编辑</el-button>
              <el-button v-hasPerm="'erp:category:del'" class='el-button--blue' @click="Remove(scope.row)">删除</el-button>
            </template>
          </el-table-column>
        </template>
      </GlobalTable>
    </el-row>

  </div>
  <el-dialog
      v-model="dialogVisible"
      title="编辑品类"
      width="600px"
  >
    <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
    >
      <el-form-item label="品类名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入品类名称"/>
      </el-form-item>
      <el-form-item label="产品线" prop="productLineIds">
        <el-select multiple clearable filterable v-model="formData.productLineIds" placeholder="选择产品线" style="width: 100%">
          <el-option v-for="(item,index) in productLineList" :label="item.lineName" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="品类备注" prop="remark">
        <el-input v-model="formData.remark" :rows="5" placeholder="请输入备注..." type="textarea"/>
      </el-form-item>
    </el-form>
    <template #footer>
	     <span class="dialog-footer">
	       <el-button @click.stop="cancel">取消</el-button>
	       <el-button type="primary" @click.stop="submitForm">
	         提交
	       </el-button>
	     </span>
    </template>
  </el-dialog>
</template>
<script>
export default {name: "品类管理"};
</script>
<script setup>
import {MenuUnfold, Plus, SettingTwo, Help, Copy, MoreOne} from '@icon-park/vue-next';
import {Search, ArrowDown,} from '@element-plus/icons-vue'
import {ElMessage, ElMessageBox, ElForm} from 'element-plus'
import {ref, reactive, toRefs, onMounted} from "vue";
import categoryApi from '@/api/erp/material/categoryApi.js';
import lineApi from '@/api/erp/line/line'
let globalTable = ref();
const dataFormRef = ref(ElForm);
onMounted(() => {
  loadData();
  loadProductLineList({});
})
let state = reactive({
  tableData: {records: [], total: 0},
  productLineList: [],
  selectRows: [],
  searchKeywords: "",
  dialogVisible: false,
  formData: {
    name: '',
  },
  rules: {
    name: [{required: true, message: '请输入品类名称', trigger: 'blur'}],
    productLineIds: [{required: true, message: '请选择产品线', trigger: 'blur'}],
  },
})
let {
  tableData, selectRows, searchKeywords, dialogVisible, productLineList,
  formData, rules,
} = toRefs(state)

function Add() {
  state.dialogVisible = true;
  state.formData = {};
}

function Edit(rows) {
  state.dialogVisible = true;
  state.formData = rows;
  state.formData.productLineIds = rows.productLineId.split(',')
}

function Remove(rows) {
  ElMessageBox.confirm(
      '确定要删除该条品类信息吗',
      '删除品类',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
  )
      .then(() => {
        categoryApi.delcategory({"id": rows.id.toString()}).then((res) => {
          ElMessage.success('删除成功');
          loadData();
        });
      })
      .catch(() => {
        ElMessage.info('取消删除');
      })
}


function handleSelect(row) {
  state.selectRows = row
}

function loadData() {
  var data = {};
  var searchs = state.searchKeywords;
  var search = "";
  if (searchs == "" || searchs == undefined || searchs == null) {
    search = "";
  } else {
    search = searchs;
  }
  data.search = search;
  globalTable.value.loadTable(data);
}

async function loadProductLineList(params) {
  lineApi.selectLineList(params).then((res) => {
    state.productLineList = res.data
  });
}

function loadTableData(data) {
  categoryApi.list(data).then((res) => {
    state.tableData.records = res.data.records
    state.tableData.total = res.data.total
  });
}

function cancel() {
  state.dialogVisible = false;
  state.formData.id = undefined;
  state.formData = {};
}

function submitForm() {
  dataFormRef.value.validate((isValid) => {
    if (isValid) {
      formData.value.productLineId = formData.value.productLineIds.join(',')
      if (state.formData.id) {
        categoryApi.saveData(state.formData).then((res) => {
          ElMessage.success('修改成功');
          cancel();
          loadData();
        });
      } else {
        categoryApi.saveData(state.formData).then((res) => {
          ElMessage.success('新增成功');
          cancel();
          loadData();
        });
      }
    }
  });
}
</script>
<style>
</style>