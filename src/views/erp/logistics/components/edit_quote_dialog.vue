<template>
  <el-dialog
      v-model="dialog.visiable"
      :title="state.quoteTitle"
      top="8vh"
      width="20%"
      @close="closeRuleDialog"
      v-loading="dialog.loading"
      draggable="true"
  >
    <el-form ref="dataFormRef" :model="formData"
             :rules="rules"
             label-width="120px">
      <el-form-item label="基本费用"  prop="baseFee">
        <el-input v-model="formData.baseFee" />
      </el-form-item>
      <el-form-item label="续重每KG费用"   prop="perAddFee">
        <el-input style="width: 800px !important;" v-model="formData.perAddFee" />
      </el-form-item>
      <el-form-item label="低消费用"  prop="formData.minConsume" >
        <el-input v-model="formData.minConsume" />
      </el-form-item>
      <el-form-item v-if="state.currentIdx === 'two'" label="基本费用1"  prop="baseFee1" >
        <el-input v-model="formData.baseFee1" />
      </el-form-item>
      <el-form-item v-if="state.currentIdx === 'two'" label="续重每KG费用1"  prop="perAddFee1" >
        <el-input v-model="formData.perAddFee1" />
      </el-form-item>
      <el-form-item v-if="state.currentIdx === 'two'" label="低消费用1"  prop="minConsume1" >
        <el-input v-model="formData.minConsume1" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialog.visiable=false;state.isShowFee2=false">取消</el-button>
      <el-button  type="primary" :loading="state.editPostCodeLoading" @click="submitForm">确认</el-button>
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
import marketApi from '@/api/amazon/market/marketApi.js';
const emit = defineEmits(['confirm']);
let props = defineProps({  ftype:"" ,  marketList:[], groupList:[]})
const{
  marketList,
  groupList,
} = toRefs(props);
const router = useRouter()
const dataFormRef=ref();
const state= reactive({
  zoneList: [],
  editPostCodeLoading:false,
  formData:{
    ruleName: null,
    logiExpression: null,
    fee: null,
    opType: null,
    fee2: null,
    perAddFee: null,
  },
  isShowFee2: false,
  currentIdx: null,
  quoteTitle: "",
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

  addressOptions:[],
  warehouseOptions:[],
})
const{
  formData,
  dialog,
  rules,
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

function closeRuleDialog(){
  state.isShowFee2 = false
  state.dialog.visiable = false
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
    state.editPostCodeLoading = true
    logiApi.saveQuote(state.formData).then(res=>{
        ElMessage.success("保存成功");
        state.editPostCodeLoading = false
        state.dialog.visiable=false
        emit("confirm");
    })
}
function detail(id,disabled){
  state.dialog.loading=true;
  warehouseApi.detail(id).then(({data})=>{
    state.formData=data;
    state.dialog.loading=false;
  })
}
function show(row,index){
  state.dialog.visiable=true;
  state.dialog.loading=false;
  state.formData = row
  state.currentIdx = index
  state.quoteTitle = "分区/重量："+row.zoneName + "/"+row.startWeight+" - "+row.endWeight
}
function hide(){
  state.editPostCodeLoading = false
  state.dialog.loading=false;
  state.dialog.visiable=false;
}
defineExpose({
  show,hide
})
</script>

<style>
</style>