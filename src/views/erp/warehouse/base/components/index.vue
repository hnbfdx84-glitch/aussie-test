<template>
  <div class="main-sty el-white-bg">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">
      <el-form-item prop="name">
        <el-input
            v-model="queryParams.search"
            placeholder="名称 / 编码"
            clearable
        />
      </el-form-item>

      <el-form-item prop="warehouseCountryList" label="仓库所在国">
        <el-select v-model="queryParams.warehouseCountryList" placeholder="选择仓库所在国" style="min-width: 150px"
                   clearable
                   multiple filterable @change="warehouseChange">
          <el-option label="AU" value="AU"/>
          <el-option label="UK" value="UK"/>
          <el-option label="DE" value="DE"/>
          <el-option label="US" value="US"/>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button v-hasPerm="'erp:warehouse:add'" type="primary" class="im-but-one" @click="handleAdd">
          <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
          <span>添加仓库</span>
        </el-button>
        <el-button v-hasPerm="'erp:warehouse:add'" type="primary" class="im-but-one" @click="exportWarehouse"
                   :loading="state.exportLoading">
          <el-icon>
            <Download/>
          </el-icon>
          <span>导出</span>
        </el-button>
      </el-form-item>
    </el-form>

    <GlobalTable
        height="calc(100vh - 220px)"
        :queryParams="queryParams"
        @loadTable="loadtableData1"
        :defaultSort="{ prop: 'opttime', order: 'descending' }"
        @selectionChange="handleSelectionChange"
        :stripe="true"
        style="width: 100%;margin-bottom:16px;">
      <template #field>
        <!--      <el-table-column type="selection" width="55" align="center" />-->
        <el-table-column prop="" type="index" :index="indexMethod" label="序号" width="50"/>
        <el-table-column prop="name" label="仓库名称" sortable="custom" width="200"/>
        <el-table-column prop="warehouseAlias" :show-overflow-tooltip="true" label="仓库别名" width="100"/>
        <el-table-column prop="number" sortable="custom" label="仓库编码" :show-overflow-tooltip="true" width="200"/>
        <el-table-column prop="warehouseId" :show-overflow-tooltip="true" label="仓库ID" show-overflow-tooltip
                         width="100"/>
        <el-table-column prop="initCapacity" label="初始库容" width="80"/>
        <el-table-column prop="country" :show-overflow-tooltip="true" label="国家" width="150">
          <template #default="scope">
            {{ state.marketListMap[scope.row.country] }}({{ scope.row.country }})
          </template>
        </el-table-column>
        <el-table-column prop="province" label="省/州" width="80"/>
        <el-table-column prop="city" label="城市" width="80"/>
        <el-table-column prop="warehouseType" label="仓库类型" width="100"/>
        <el-table-column prop="disabled" label="是否启用" width="80">
          <template #default="scope">
            <span v-if="!scope.row.disabled">是</span>
            <span v-else>否</span>
          </template>
        </el-table-column>
        <el-table-column prop="apiFlag" label="API计费" width="80">
          <template #default="scope">
            <span v-if="scope.row.apiFlag">是</span>
            <span v-else>否</span>
          </template>
        </el-table-column>
        <el-table-column prop="tnwFlag" label="是否能发TNW" width="105">
          <template #default="scope">
            <span v-if="scope.row.tnwFlag">是</span>
            <span v-else>否</span>
          </template>
        </el-table-column>
        <el-table-column prop="wiFlag" label="是否能发WI" width="100">
          <template #default="scope">
            <span v-if="scope.row.wiFlag">是</span>
            <span v-else>否</span>
          </template>
        </el-table-column>
        <el-table-column prop="cpcFlag" label="是否选仓" width="100">
          <template #default="scope">
            <span v-if="scope.row.chooseWarehouseFlag">是</span>
            <span v-else>否</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" :show-overflow-tooltip="true" label="备注" width="100" show-overflow-tooltip/>
        <el-table-column label="操作" align="center" width="400px">
          <template #default="scope">
            <el-button
                type="primary"
                v-hasPerm="'erp:warehouse:edit'"
                @click.stop="handleUpdate(scope.row)"
            >编辑
            </el-button>
            <el-button
                type="danger"
                v-hasPerm="'erp:warehouse:del'"
                @click.stop="handleDelete(scope.row)"
            >删除
            </el-button>
            <el-button @click.stop="openOutboundRules(scope.row,1)" v-hasPerm="'erp:outboundRule:add'">
              出库费规则
            </el-button>
            <el-button @click.stop="openOutboundRules(scope.row,2)" v-hasPerm="'erp:outboundRule:add'">
              入库费规则
            </el-button>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>

    <!-- 仓库出库费规则列表 -->
    <el-dialog
        :title="ruleDialog.title"
        v-model="ruleDialog.visible"
        width="1300px"
        draggable
        @closed="cancelRule"
    >
      <el-form :inline="true" :model="formInline" class="demo-form-inline">

        <el-row v-for="(item,index) in state.ruleData" :key="index">
          <el-col :span="6">
            <el-form-item style="width: 95%" label="规则名称">
              <el-input v-model="item.ruleName" placeholder="规则名称" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="9">
            <el-form-item style="width: 95%" label="规则表达式">
              <el-input v-model="item.logiExpression" placeholder="规则表达式" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="9">
            <el-form-item style="width: 95%" label="规则费用">
              <el-input v-model="item.fee" style="width: 78%" placeholder="规则费用" clearable/>
              <el-button @click="addRule" style="margin-left: 2px">+</el-button>
              <el-button @click="decrRule(index)" style="margin-left: 2px">-</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" v-loading="state.editRuleLoading" @click="submitFormRule"> 确 定</el-button>
          <el-button @click="cancelRule"> 取 消</el-button>
        </div>
      </template>
    </el-dialog>


    <!-- 添加或修改仓库弹窗 -->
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
        <el-form-item label="仓库是否启用" prop="disabled">
          <el-radio-group v-model="formData.disabled">
            <el-radio size="small" border :label="1"> 否</el-radio>
            <el-radio size="small" border :label="0"> 是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="API计费" prop="apiFlag">
          <el-radio-group v-model="formData.apiFlag">
            <el-radio size="small" border :label="0"> 否</el-radio>
            <el-radio size="small" border :label="1"> 是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否能发TNW" prop="tnwFlag">
          <el-radio-group v-model="formData.tnwFlag">
            <el-radio size="small" border :label="0"> 否</el-radio>
            <el-radio size="small" border :label="1"> 是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否能发WI" prop="wiFlag">
          <el-radio-group v-model="formData.wiFlag">
            <el-radio size="small" border :label="0"> 否</el-radio>
            <el-radio size="small" border :label="1"> 是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否能发PCP" prop="cpcFlag">
          <el-radio-group v-model="formData.cpcFlag">
            <el-radio size="small" border :label="0"> 否</el-radio>
            <el-radio size="small" border :label="1"> 是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="是否选仓" prop="chooseWarehouseFlag">
          <el-radio-group v-model="formData.chooseWarehouseFlag">
            <el-radio size="small" border :label="0"> 否</el-radio>
            <el-radio size="small" border :label="1"> 是</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="仓库名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入仓库名称"/>
        </el-form-item>
        <el-form-item label="仓库别名" prop="warehouseAlias">
          <el-input v-model="formData.warehouseAlias" placeholder="请输入别名"/>
        </el-form-item>
        <el-form-item label="仓库编码" prop="number">
          <el-input v-model="formData.number" placeholder="请输入仓库编码"/>
        </el-form-item>
        <el-form-item label="默认库容" prop="initCapacity">
          <el-input v-model="formData.initCapacity" placeholder="请输入默认库容"/>
        </el-form-item>
        <el-form-item label="仓库ID" prop="warehouseId">
          <el-input v-model="formData.warehouseId" placeholder="请输入仓库ID"/>
        </el-form-item>
        <el-form-item label="仓库类型" prop="warehouseType">
          <el-select v-model="formData.warehouseType">
            <el-option v-for="item in warehouseTypeList" :key="item.value" :label="item.name"
                       :value="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="国家" prop="country">
          <el-select v-model="formData.country">
            <el-option v-for="item in marketList" :key="item.market" :label="item.name"
                       :value="item.market"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="省/州" prop="province">
          <el-input v-model="formData.province" placeholder="请输入省/州"/>
        </el-form-item>
        <el-form-item label="城市" prop="city">
          <el-input v-model="formData.city" placeholder="请输入城市"/>
        </el-form-item>
        <el-form-item label="目的港信息" prop="destinationPort">
          <el-input v-model="formData.destinationPort" placeholder="请输入目的港"/>
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="formData.remark" placeholder="请输入备注"/>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm"> 确 定</el-button>
          <el-button @click="cancel"> 取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>


<script>

export default {name: "仓库地址"};

</script>

<script setup>
// Vue依赖
import {onMounted, reactive, ref, toRefs} from 'vue';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseApi from "@/api/erp/warehouse/warehouseApi"
// 组件依赖
import {Plus, Help} from '@icon-park/vue-next';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";
import LogiApi from "@/api/erp/logistics/index"
import {Download} from '@element-plus/icons-vue';
import marketApi from "@/api/amazon/market/marketApi";
import {isEmpty} from "@/utils/index"

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const state = reactive({
  // 选中ID数组
  ids: [],
  // 非单个禁用
  single: true,
  ruleData: [{}],
  editRuleLoading: false,
  currentWarehouse: null,
  opType: 1,
  exportLoading: false,
  handlerid: "",
  formInline: {},
  // 表格树数据
  tableData: {records: [], total: 0},
  // 弹窗属性
  dialog: {visible: false},
  ruleDialog: {title: "仓库处理费规则", visible: false},
  warehouseDailog: {visible: false},
  // 查询参数
  queryParams: {status: 1, name: '', warehouseCountryList: []},
  // 表单数据
  formData: {
    name: "",
    number: "",
    warehouseId: "",
    country: "",
    apiFlag: 1,
    disabled: 0
  },
  marketList: [],
  warehouseTypeList: [],
  marketListMap: {},
  // 表单参数校验
  rules: {
    name: [{required: true, message: '仓库名称不能为空', trigger: 'blur'}],
    number: [{required: true, message: '仓库编码不能为空', trigger: 'blur'}],
  },
});

const {
  single,
  tableData,
  queryParams,
  formData,
  rules,
  dialog,
  formInline,
  marketList,
  ruleDialog,
  warehouseTypeList,
  warehouseDailog,
} = toRefs(state);


function openOutboundRules(row, opType) {
  state.currentWarehouse = row
  ruleDialog.value.visible = true;
  ruleDialog.value.title = opType === 1 ? "出库处理费规则 (" + row.number + ")" : "入库处理费规则 (" + row.number + ")";
  state.ruleData = []
  state.opType = opType
  LogiApi.findWarehouseRule({warehouseId: row.id, opType: opType}).then(res => {
    state.ruleData = res.data == null || res.data.length < 1 ? [{}] : res.data;
  })
}

//新增规则
function addRule() {
  state.ruleData.push({})
}

function decrRule(index) {
  if (state.ruleData.length < 2) {
    ElMessage.error("至少保留一条规则 ！");
    return
  }
  console.log(index)
  state.ruleData.splice(index, 1);
}

function getWarehouseType() {
  warehouseApi.getWarehouseType({}).then(res => {
    state.warehouseTypeList = res.data
  })
}


/**
 * 查询
 */
function handleQuery() {
  state.queryParams.searchSession = new Date();
}

function loadAllMarket() {
  marketApi.getMarketAll().then((res) => {
    state.marketList = res.data;
    if (state.marketList) {
      let len = state.marketList.length;
      for (let i = 0; i < len; i++) {
        state.marketListMap[state.marketList[i]['market']] = state.marketList[i]['name']
      }
    }
  });
}

function handleClose() {
  state.warehouseDailog.visible = false;
}

function handleBound(row) {
  state.warehouseDailog.visible = true;
  state.handlerid = row.id;
}

function unboundAddress(addressid, warehouseid) {
  warehouseAddressApi.unboundWarehouseAddress(addressid, {"warehouseids": warehouseid}).then(res => {
    ElMessage.success('解绑成功');
    handleQuery();
  })
}

function dataChange(ids) {
  state.warehouseDailog.visible = false;
  var myids = "";
  ids.forEach(item => {
    if (myids == "") {
      myids = item;
    } else {
      myids = myids + "," + item;
    }
  })
  warehouseAddressApi.bindWarehouseAddress(state.handlerid, {"warehouseids": myids}).then(res => {
    ElMessage.success('绑定成功');
    handleQuery();
  })
}

function loadtableData(params, callback) {
  warehouseAddressApi.listWarehouseAddress(params).then(callback)
}

/**
 * 重置查询
 */
function resetQuery() {
  queryFormRef.value.resetFields();
  handleQuery();
}

function warehouseChange() {
  handleQuery()
}

function handleSelectionChange(selection) {
  state.ids = selection.map((item) => item.id);
  state.single = selection.length === 0;
}

function exportWarehouse() {
  state.exportLoading = true;
  warehouseApi.exportWarehouse({
    search: state.queryParams.search,
    warehouseCountryList: state.queryParams.warehouseCountryList,
  }).finally(() => {
    state.exportLoading = false;
  });
}

/**
 * 添加
 */
function handleAdd(row) {
  state.formData = {
    id: undefined,
    number: "",
    warehouseId: "",
    country: "",
    apiFlag: 1,
    disabled: 0
  }
  state.dialog = {
    title: '添加地址',
    visible: true,
  };
}

/**
 * 修改
 */
async function handleUpdate(row) {
  // const id = row.id || state.ids;
  state.dialog = {
    title: '编辑仓库',
    visible: true,
  };
  state.formData = {
    ...row,
    disabled: Number(row.disabled),
  }
}


function submitFormRule() {
  let ruleData = state.ruleData;
  let len = ruleData.length;
  let errorInfo = "";
  for (let i = 0; i < len; i++) {
    let obj = ruleData[i];
    obj.opType = state.opType
    if (isEmpty(obj.ruleName)) {
      errorInfo += "第 (" + (i + 1) + ") 行规则名称不可为空 ;";
    }
    if (isEmpty(obj.logiExpression)) {
      errorInfo += "第 (" + (i + 1) + ") 行规则表达式不可为空 ;";
    }
    if (isEmpty(obj.fee)) {
      errorInfo += "第 (" + (i + 1) + ") 行规则费用不可为空 ;";
    }
    obj.warehouseId = state.currentWarehouse.id;
  }
  if (!isEmpty(errorInfo)) {
    ElMessage.error(errorInfo);
    return;
  }
  state.editRuleLoading = false;
  LogiApi.addWarehouseRules(ruleData).then(res => {
    ElMessage.success("操作成功 ！");
    state.ruleDialog.visible = false
  }).catch(e => {
    state.ruleDialog.visible = false
    state.editRuleLoading = false;
  })

}


/**
 * 仓库表单提交
 */
function submitForm() {

  dataFormRef.value.validate((valid) => {
    if (valid) {
      if (state.formData.id) {
        warehouseApi.updateData(state.formData.id, state.formData).then(res => {
          ElMessage.success('编辑成功');
          cancel();
          handleQuery();
        })
      } else {
        warehouseApi.saveData(state.formData).then(res => {
          ElMessage.success('新增成功');
          cancel();
          handleQuery();
        })
      }

    }
  })

}

/**
 * 删除部门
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
        warehouseApi.deleteInfo(row.id).then(res => {
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消删除'));
}

/**
 * 删除部门
 *
 * @param row
 */
function handleRefound(row) {
  const ids = [row.id || state.ids].join(',');
  warehouseAddressApi.disableWarehouseAddress(ids, {'disable': 'false'})
      .then(() => {
        handleQuery();
        ElMessage.success('还原成功');
      })
      .catch(() => {
        console.log(`还原失败`);
      });
}

/**
 * 取消/关闭弹窗
 **/
function cancel() {
  dialog.value.visible = false;
  // formData.value.id = undefined;
  // dataFormRef.value.resetFields();
  // dataFormRef.value.clearValidate();
}

function cancelRule() {
  state.ruleDialog.visible = false;
}

function sortChange(obj) {
  console.log(obj)
}

function loadtableData1(params, callback) {
  warehouseApi.getWarehouseListPage(params).then(callback)
}

onMounted(() => {
  handleQuery();
  loadAllMarket();
  getWarehouseType();
});


</script>
<style scoped="scoped">
.el-form--inline .el-form-item {
  margin-right: 8px;
}
</style>
