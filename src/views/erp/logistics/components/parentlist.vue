<template>
  <!-- 搜索表单 -->
  <div class="flex-center-between m-b-16" v-if="hasBtnPermission('erp:logistics:del')" style="margin-bottom: 0">
    <el-col :span="12" >
      <!--      <div class="flex-center-between">-->
      <el-form-item label="操作" >
        <el-button @click="handleAdd" link class="im-but-one " >
          <el-icon class="font-base"><Plus /></el-icon>
          <span>添加</span>
        </el-button>
        <el-button @click="calcFee" link class="im-but-one " >
          <el-icon class="font-base"><Edit /></el-icon>
          <span>复制</span>
        </el-button>
      </el-form-item>
      <!--      </div>-->
    </el-col>
  </div>


  <div class="flex-center-between m-b-16" style="margin-bottom: 0">
    <el-col :span="12">
      <el-form-item label="仓库">
        <el-select filterable clearable v-model="queryParams.warehouseId" placeholder="选择仓库" @change="changeWare()" style="width: 90%">
          <el-option v-for="(item,index) in state.warehouseList" :key="index" :label="item.name" :value="item.id"></el-option>
        </el-select>
      </el-form-item>
    </el-col>
    <el-col :span="12">
      <el-form-item label="物流商家">
        <el-select filterable clearable v-model="queryParams.logiCompany" placeholder="选择物流商" @change="handleQuery" style="width: 100%">
          <el-option v-for="(item,index) in state.companyList" :key="index" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
    </el-col>
  </div>

  <div class="flex-center-between m-b-16" style="margin-bottom: 0">
    <el-col :span="12">
      <el-form-item label="物流">
        <el-input
            v-model="queryParams.search"
            placeholder="物流名称"
            clearable
            suffix-icon="el-icon-loading"
            v-loading="state.searchLoading"
            @input="handleQuery"            style="width: 90%"
        />
      </el-form-item>
    </el-col>
    <el-col :span="12">
      <el-form-item label="是否选仓">
        <el-select v-model="queryParams.selectWarehouse" placeholder="请选择" clearable @change="handleQuery" style="width: 100%">
          <el-option label="是" :value="1" />
          <el-option label="否" :value="0" />
        </el-select>
      </el-form-item>
    </el-col>
  </div>


  <!-- 数据表格 -->
  <el-scrollbar :style="ftype!='oversea'?'height: calc(100vh - 120px);':'height: calc(100vh - 180px);'">
    <el-menu
        :default-active="defaultActive"
        class="m-t-16"
    >
      <el-menu-item  v-for="(item,index) in list"  :index="item.findex"  :class="{'active-background': selected === index }"  @click="handleRowClick(item.id , index)" >
        <el-row class="logi-row" style="width: 95% !important;" >
          <el-col class="logi-col" :span="6" style="max-width:40%; flex:40%;">
            <span class="logi-name">{{item.logiName}}</span>
          </el-col>
          <el-col class="logi-col" :span="6" style="max-width:38%; flex:38%;">
            <span class="logi-name">{{item.logiCode}}</span>
          </el-col>
          <el-col class="logi-col" :span="6" style="max-width:21%; flex:21%; padding-left: 1%">
            <span class="logi-name">{{item.logiCompanyName}}</span>
          </el-col>
        </el-row>
        <el-dropdown class="text-right" style="width: 5% !important;" @visible-change="visibleChange(item)">
          <el-icon class="more-icon" :class="{'isvisable':item.isvisable}"><MoreFilled /></el-icon>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item   @click="handleUpdate(item,item.id , index)">编辑</el-dropdown-item>
              <el-dropdown-item  v-if="hasBtnPermission('erp:logistics:del')"  @click="handleDelete(item,item.id , index)">删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-menu-item>
    </el-menu>
  </el-scrollbar>

  <!-- 新增物流弹窗表单 -->
  <el-dialog
      :title="dialog.title"
      v-model="dialog.visible"
      width="630px"
      draggable
      @close="cancel"
  >
    <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        label-width="130px"
    >
      <el-form-item  label="是否自提" prop="apiFlag">
        <el-radio-group v-if="hasBtnPermission('erp:logistics:del')" v-model="formData.pickUpFlag">
          <el-radio  size="small" border :label="0" > 否 </el-radio>
          <el-radio  size="small" border :label="1" > 是 </el-radio>
        </el-radio-group>
        <el-radio-group v-else v-model="formData.pickUpFlag">
          <el-radio disabled  size="small" border :label="0" > 否 </el-radio>
          <el-radio disabled size="small" border :label="1" > 是 </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="物流名称" prop="logiName">
        <el-input clearable v-if="hasBtnPermission('erp:logistics:del')" v-model="formData.logiName" placeholder="物流名称" />
        <el-input clearable v-else disabled v-model="formData.logiName" placeholder="物流名称" />
      </el-form-item>
      <el-form-item label="物流编码" prop="logiCode">
        <el-input clearable v-if="hasBtnPermission('erp:logistics:del')" v-model="formData.logiCode" placeholder="物流编码" />
        <el-input clearable v-else disabled v-model="formData.logiCode" placeholder="物流编码" />
      </el-form-item>
      <el-form-item label="物流服务商" prop="logiCompanyId">
        <el-select
            v-model="formData.logiCompanyId"
            v-if="hasBtnPermission('erp:logistics:del')"
            placeholder="请选择物流服务商"
            style="width: 100%"
            clearable
            filterable
        >
          <el-option
              v-for="item in state.companyList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
          />
        </el-select>
        <el-select
            v-model="formData.logiCompanyId"
            v-else
            disabled
            placeholder="请选择物流服务商"
            style="width: 100%"
            clearable
            filterable
        >
          <el-option
              v-for="item in state.companyList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="体积系数" prop="volumeCoeff">
        <el-input clearable v-model="formData.volumeCoeff" placeholder="体积系数" />
      </el-form-item>
      <el-form-item label="GST" prop="gstSwitch">
        <el-switch  v-model="formData.gstSwitch" />
      </el-form-item>

      <el-form-item label="GST计费组成" prop="gstSwitch">
        <el-checkbox-group
            v-model="formData.gstAdd"
        >
          <el-checkbox  :label="1" size="small"  border >出库费</el-checkbox>
          <el-checkbox  :label="2" size="small"  border >偏远费</el-checkbox>
          <el-checkbox  :label="3" size="small"  border >规则费</el-checkbox>
        </el-checkbox-group>
      </el-form-item>

      <el-form-item label="GST费率" prop="gstRate">
        <el-input clearable v-model="formData.gstRate" @input="formData.gstRate=CheckInputFloat(formData.gstRate)" placeholder="[0 ~ 100]%"  />
      </el-form-item>
      <el-form-item label="燃油" prop="fuelSwitch">
        <el-switch v-model="formData.fuelSwitch"  />
      </el-form-item>
      <el-form-item label="燃油计费组成" prop="gstSwitch">
        <el-checkbox-group
            v-model="formData.fuelAdd"
        >
          <el-checkbox  :label="1" size="small"  border >出库费</el-checkbox>
          <el-checkbox  :label="2" size="small"  border >偏远费</el-checkbox>
          <el-checkbox  :label="3" size="small"  border >规则费</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
      <el-form-item label="燃油费率" prop="fuelRate">
        <el-input clearable  v-model="formData.fuelRate" placeholder="[0 ~ 100]%" />
      </el-form-item>
      <el-form-item label="匹配规则" prop="fuelRate">
        <el-radio-group v-if="hasBtnPermission('erp:logistics:del')" v-model="formData.matchRule">
          <el-radio  size="small" border :label="2" > 国家 </el-radio>
          <el-radio  size="small" border :label="0" > 邮编 </el-radio>
          <el-radio  size="small" border :label="1" > 城市 </el-radio>
        </el-radio-group>

        <el-radio-group v-else v-model="formData.matchRule">
          <el-radio disabled size="small" border :label="2" > 国家 </el-radio>
          <el-radio disabled size="small" border :label="0" > 邮编 </el-radio>
          <el-radio disabled size="small" border :label="1" > 城市 </el-radio>
        </el-radio-group>



      </el-form-item>
      <el-form-item label="计费重量" prop="calcType">
        <el-radio-group v-model="formData.calcType">
          <el-radio  size="small" border :label="1" > 实重 </el-radio>
          <el-radio  size="small" border :label="2" > 体积重 </el-radio>
          <el-radio  size="small" border :label="0" > 两者取大 </el-radio>
          <el-radio  size="small" border :label="3" > 自定义 </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="formData.calcType === 3" label="计费重表达式" prop="calcType">
        <el-input clearable v-model="formData.weightExpression" placeholder="体积系数" />
      </el-form-item>
      <el-form-item label="出/入库费体积系数" prop="volumeCoeff">
        <el-input clearable v-model="formData.outBountVolumeCoeff" placeholder="仓库体积系数" />
      </el-form-item>
      <el-form-item label="出库费计费重" prop="calcType">
        <el-radio-group v-model="formData.wareCalcType">
          <el-radio  size="small" border :label="1" > 实重 </el-radio>
          <el-radio  size="small" border :label="2" > 体积重 </el-radio>
          <el-radio  size="small" border :label="0" > 实重体积重取大值 </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="续重计费方式" prop="apiFlag">
        <el-radio-group v-model="formData.weightCalcType">
          <el-radio  size="small" border :label="0" > 全量 </el-radio>
          <el-radio  size="small" border :label="1" > 增量 </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="额外算偏远费" prop="apiFlag">
        <el-radio-group v-if="hasBtnPermission('erp:logistics:del')" v-model="formData.remoteFeeFlag">
          <el-radio  size="small" border :label="0" > 否 </el-radio>
          <el-radio  size="small" border :label="1" > 是 </el-radio>
        </el-radio-group>
        <el-radio-group v-else v-model="formData.remoteFeeFlag">
          <el-radio disabled size="small" border :label="0" > 否 </el-radio>
          <el-radio disabled size="small" border :label="1" > 是 </el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
<!--    match_rule-->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submitForm">确 定</el-button>
      </div>
    </template>
  </el-dialog>

<!--  复制物流弹窗-->
  <el-dialog
      :title="calcDialog.title"
      v-model="calcDialog.visible"
      width="400px"
      draggable
      @close="cancelCalc"
  >
    <el-form
        ref="calcDataFormRef"
        :model="calcParam"
        :rules="calcRule"
        label-width="100px"
    >
    <el-form-item label="物流名称" prop="logiName" required>
            <el-input v-model="calcParam.logiName" placeholder="物流名称" />
          </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancelCalc">取 消</el-button>
        <el-button type="primary" v-loading="state.copyLoading" @click="calcForm">确 定</el-button>
      </div>
    </template>
  </el-dialog>

</template>

<script  setup>
//需要安装依赖 npm i -S vuedraggable@next
//使用文档地址https://www.itxst.com/vue-draggable-next/tutorial.html
import {onMounted, reactive, ref, toRefs,} from 'vue';
import {Edit, MoreFilled, Plus} from '@element-plus/icons-vue';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus';
import warehouseApi from "@/api/erp/warehouse/warehouseApi"
import transportationApi from "@/api/erp/ship/transportationApi"
import logiApi from "@/api/erp/logistics/index"
import {CheckInputFloat, CheckInputIntLGZero} from "@/utils";
import {changeWarehouse} from "@/api/erp/purchase/plan/planApi";
import store from '@/store/index';
const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const calcDataFormRef = ref(ElForm);
const emit = defineEmits(['selectedItem']);
let props = defineProps({  ftype:"" })
const state = reactive({
  loading: true,
  searchLoading: false,
  copyLoading: false,
  // 选中ID数组
  ids: "",
  // 非单个禁用
  single: true,
  // 非多个禁用
  multiple: true,
  value1:true,
  logiId: null,
  value2:true,
  queryParams: {
    search:'',
    ftype:"self",
    pagesize:50,
    currentpage:1,
    logiCompany:null,
    selectWarehouse: null,
  } ,
  SearchShow:true,
  list: [],
  total: 0,
  companyList:[],
  defaultActive:1,
  dialog: { visible: false } ,
  calcDialog: { visible: false },
  dialogRank:{visiable:false},
  selected: 0,
  formData: {
    gstSwitch: false,
    gstRate: null,
    logiName: null,
    remoteFeeFlag: 0,
    logiCode: null,
    fuelSwitch: false,
    fuelRate: null,
    matchRule: 0,
    volumeCoeff: null,
    logiCompanyId: null,
    weightExpression: null,
    calcType: 0,
    gstAdd: [],
    fuelAdd: []
  } ,
  tableData: [],
  warehouseList: [],
  calcParam :{
    length: 0,
    width: 0,
    height: 0,
    weight: 0,
    postCode: 0,
    cityName: 0,
    grossWeight: null,
    volumeWeight: null,
  },
  rules: {
    logiName: [{ required: true, message: '请输入物流名称', trigger: 'blur' }],
    logiCode: [{ required: true, message: '请输入物流编号', trigger: 'blur' }]
  },
  calcRule: {
    logiName: [{ required: true, message: '请输入物流名称！', trigger: 'blur' }]
  }
});

const { total, dialog, calcRule,loading,defaultActive, list, formData, rules, queryParams,SearchShow,dialogRank,calcDialog,calcParam,selected} =
    toRefs(state);

function warehouseList(){
  warehouseApi.getSelfWarehouseList().then(res=>{
    state.warehouseList = res.data
  })
}

function changeWare(){
  handleQuery();
}

function handleQuery() {
  state.loading = true;
  state.searchLoading = true;
  state.queryParams.ftype=props.ftype;
  logiApi.selectLogistic(state.queryParams).then(res=>{
    state.list = res.data.records;
    state.loading = false;
    state.searchLoading = false;
    if(state.list&&state.list.length>0){
      handleRowClick(state.list[0].id ,0);
    }
  })
}

function hasBtnPermission(permission){
  let flag=false;
  var permissions=store.state.permissionStore.permission;
  if(permissions){
    return permissions.has(permission)
  } else{
    flag=true;
  }
  return flag
}

function handleAdd() {
  state.dialog = {
    title: '仓库添加',
    visible: true,
  };
  state.formData = {}
}

function calcFee(){
  state.calcDialog = {
    title: '复制物流',
    visible: true,
  };
  state.calcParam = {}
}

function handleUpdate(item,id , index) {
  state.dialog = {
    title: '编辑物流',
    visible: true,
  };
    state.formData=item;
    handleRowClick(id,index)
}

function submitForm() {
  dataFormRef.value.validate((isValid) => {
    if (isValid) {
      logiApi.editLogistic(state.formData).then(res=>{
        ElMessage.success('操作成功');
        state.dialog.visible = false;
        handleQuery();
      })
    }
  });
}

function calcForm(){
  calcDataFormRef.value.validate(isValid=>{
    if (isValid){
      state.copyLoading = true;
      state.calcParam.logiId = state.logiId;
      logiApi.copyLogi(state.calcParam).then(res=>{
        state.copyLoading = false;
        ElMessage.success("操作成功 ！")
        cancelCalc();
        handleQuery()
      })
    }
  })
}

function cancel() {
  // state.formData.id = undefined;
  // dataFormRef.value.resetFields();
  state.dialog.visible = false;
  state.calcParam.logiName=null;
}

function cancelCalc(){
  calcDataFormRef.value.resetFields();
  state.calcDialog.visible = false;
}

function handleDelete(item,id , index) {
  handleRowClick(id , index)
  ElMessageBox.confirm('确认删除已选中的数据项?', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
      .then(() => {
        logiApi.deleteLogi({id:item.id}).then(res=>{
          ElMessage.success('删除成功');
          handleQuery();
        })
      })
      .catch(() => ElMessage.info('已取消删除'));

}

function handleRowClick(id ,index) {
  state.selected = index
  state.logiId = id;
  emit('selectedItem', id);

}
function visibleChange(item){
  item.isvisable = !item.isvisable
}
function dailogRankShow(){
  state.dialogRank.visible = true
}
function dragEnd(){
  state.list.forEach((item,index)=>{
    item.findex = index+1
  })
}
function submitFormIndex(){
  warehouseApi.updateIndex(state.list).then(res=>{
    ElMessage.success('排序成功');

    handleQuery();
  });
}

function getShipCompanyList(){
  transportationApi.getCompanyList({}).then(res=>{
    state.companyList = res.data
  })
}

onMounted(() => {
  handleQuery();
  getShipCompanyList()
  warehouseList()
});


</script>
<style scoped="scoped">
.m-b-16{
  margin-bottom:16px;
}

.m-b-16 h5{
  line-height: 32px;
}

.el-menu{
  border-right:none;
}
.more-icon{
  transform:rotate(90deg);
  font-size:14px!important;
  margin-right: -8px!important;
  opacity: 0;
}
.el-menu-item{
  display: flex;
  justify-content: space-between;
}
.el-menu-item.is-active{
  background-color: var(--el-color-info-light-9);
}
.active-background{
  background: var(--el-color-info-light-9);
  color: var(--el-color-primary);
}
.logi-row{
  align-items: center;
}
.logi-col{
  box-sizing: border-box;
  padding-right: 8px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.logi-row .logi-col:not(:last-child){
  border-right: 1px solid var(--el-border-color-lighter);
}
.logi-name{
  display: inline-block;
  width: 100%;
  white-space: normal;
  word-break: break-word;
  line-height: 20px;
  margin-right: 6px;
  text-align: left;
}
.el-menu-item .isvisable{
  opacity: 1;
}
.el-menu-item:hover .more-icon{
  opacity: 1;
}
</style>