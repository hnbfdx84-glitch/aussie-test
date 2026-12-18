<template>
  <el-dialog
      v-model="dialog.visiable"
      title="添加规则"
      top="8vh"
      width="30%"
      @close="closeRuleDialog"
      v-loading="dialog.loading"
      draggable="true"
  >
    <el-form ref="dataFormRef" :model="formData"
             :rules="rules"
             label-width="120px">
      <el-form-item label="操作类型"  prop="opType">
        <el-select v-model="formData.opType" placeholder="请选择操作类型" @change="changeOpType" style="width: 240px">
          <el-option
              v-for="item in state.options"
              :key="item.id"
              :label="item.name"
              :value="item.id"

          />
        </el-select>
      </el-form-item>
      <el-form-item label="规则名称"  prop="ruleName">
          <el-input v-model="formData.ruleName" />
      </el-form-item>
      <el-form-item v-if="!isShowFee2" label="规则表达式"   prop="logiExpression">
        <el-input style="width: 800px !important;" v-model="formData.logiExpression" />
      </el-form-item>
      <el-form-item v-if="!isShowFee2" label="费用金额1"  prop="fee">
        <el-input v-model="formData.fee" />
      </el-form-item>
      <div v-if="isShowFee2">
        <el-form-item  :label="'条件'+(index+1)" v-for="(item,index) in formData.opLists " :key="index" >
          <el-col :span="12">
            <el-input v-model="item.exp" placeholder="表达式"  />
          </el-col>
          <el-col :span="1" class="text-center">
            <span class="text-gray-500">-</span>
          </el-col>
          <el-col :span="5">
            <el-input v-model="item.fee" placeholder="金额" />
          </el-col>
          <el-col :span="6">
            <el-button size="default" @click="addCondition" type="success" style="margin-left: 5px" >+</el-button>
            <el-button size="default" @click="decrCondition(index)" type="danger" v-if="state.formData.opLists.length > 1" >-</el-button>
          </el-col>
        </el-form-item>
      </div>
    </el-form>
    <template #footer>
      <el-button @click="dialog.visiable=false;state.isShowFee2=false">取消</el-button>
      <el-button  type="primary" :loading="state.addRuleLoading" @click="submitForm">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { onMounted, reactive, ref, toRefs,nextTick } from 'vue';
import {Edit,Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import {useRouter} from "vue-router";
import serialnumberApi from "@/api/erp/common/serialnumberApi.js";
import warehouseApi from "@/api/erp/warehouse/warehouseApi.js";
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import logiApi from '@/api/erp/logistics/index.js';
import listingApi from '@/api/amazon/listing/listingApi';
import marketApi from '@/api/amazon/market/marketApi.js';
const emit = defineEmits(['confirm']);
let props = defineProps({  ftype:"" ,  marketList:[], groupList:[],quoteType: null})
const{
  marketList,
  groupList,
} = toRefs(props);
const router = useRouter()
const dataFormRef=ref();
const state= reactive({
  addRuleLoading:false,
  formData:{
    ruleName: null,
    logiExpression: null,
    fee: null,
    opType: 1,
    opLists: [{}],
  },
  isShowFee2: false,
  dialog:{
    visiable:false,
    loading:false,
  },
  options:[
    {
      "id":1,
      "name": "叠加"
    },
    {
      "id":2,
      "name": "取大值"
    }
  ],
  // 表单参数校验
  rules: {
    ruleName: [{ required: true, message: '规则名称不能为空', trigger: 'blur' }],
    logiExpression: [{ required: true, message: '表达式不能为空', trigger: 'blur' }],
    fee: [{ required: true, message: '金额不能为空', trigger: 'blur' }],
    opType: [{ required: true, message: '请选择操作类型', trigger: 'blur' }],
  },
  addressOptions:[],
  warehouseOptions:[],
})
const{
  formData,
  dialog,
  rules,
  isShowFee2,
  addressOptions,
  warehouseOptions,
} = toRefs(state);
async function loadSerialNumber(){
  await  serialnumberApi.getSerialNumber({"ftype":"M",isfind:"true"}).then(res=>{
    state.formData.number=res.data;
  });
}
async function loadAddress(){
  await  warehouseAddressApi.listWarehouseAddress({pagesize:10000, currentpage:1}).then(({data})=>{
    state.addressOptions=data.records;
  });
}
async function loadWarehouse(){
  await warehouseApi.getWarehouseListPage({pagesize:10000,  currentpage:1,ftype:props.ftype}).then(({data})=>{
    state.warehouseOptions=data.records;
  })
}

async function addCondition(){
  state.formData.opLists.push({"exp":null,"fee":null})
}

async function decrCondition(index){
  state.formData.opLists.splice(index,1);
}

function closeRuleDialog(){
  state.isShowFee2 = false
  state.dialog.visiable = false
  state.dialog.loading = false
  state.addRuleLoading = false;
}

function changeOpType(val){
  if (val === 2){
    state.isShowFee2 = true
  }else {
    state.isShowFee2 = false
  }
}



function editWarehouseAdress(){
  router.push({
    path:'/erp/warehouse/address',
    query:{
      title:'仓位地址',
      path:'/erp/warehouse/address',
    }
  })
}
function submitForm(){

  // dataFormRef.value.validate((isValid) => {if(isValid){
  //   if (state.formData.opType == 2){
  //     if (state.formData.fee2 == null || state.formData.fee2 == '' || state.formData.fee2 == undefined){
  //       ElMessage.error('多值操作费用2不可为空');
  //       return
  //     }
  //   }

    // console.log(state.formData)
    //
    // return

    state.addRuleLoading = true;
    state.formData.quoteType = props.quoteType
    logiApi.editLogisticRuleConfig(state.formData).then(res=>{
      state.dialog.visiable=false;
      state.dialog.loading=false;
      state.addRuleLoading = false;
      ElMessage.success('操作成功');
      emit("confirm");
    })
  // }})
}
function detail(id,disabled){
  state.dialog.loading=true;
  warehouseApi.detail(id).then(({data})=>{
    state.formData=data;
    state.dialog.loading=false;
  })
}
function show(parentid,ftype,row){
  state.dialog.visiable=true;
  state.dialog.loading=false;
  if (row.id){
    state.formData = row
    if (row.opType == 2){
      state.isShowFee2 = true
    }
  }else {
    state.isShowFee2 = false ;
    state.formData = {
      ruleName: null,
      logiExpression: null,
      fee: null,
      opType: 1,
      opLists: [{}],
    }
  }
  state.formData.parentid=parentid;
}
defineExpose({
  show,
})
</script>

<style>
</style>