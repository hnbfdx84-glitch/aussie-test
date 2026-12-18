<template>
  <el-dialog
      v-model="dialog.visiable"
      title="编辑邮编"
      top="8vh"
      width="20%"
      @close="closeRuleDialog"
      v-loading="dialog.loading"
      draggable="true"
  >
    <el-form ref="dataFormRef" :model="formData"
             :rules="rules"
             label-width="120px">
      <el-form-item label="分区"  prop="opType">
        <el-select v-model="formData.zoneId" placeholder="请选择分区" style="width: 240px">
          <el-option
              v-for="item in state.zoneList"
              :key="item.id"
              :label="item.zone"
              :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="起始邮编"  prop="startCode">
        <el-input v-model="formData.startPostCode" />
      </el-form-item>
      <el-form-item label="截止邮编"   prop="endCode">
        <el-input style="width: 800px !important;" v-model="formData.endPostCode" />
      </el-form-item>
      <el-form-item label="城市"  prop="city">
        <el-input v-model="formData.cityName" />
      </el-form-item>
      <el-form-item  label="偏远基础物流费"  prop="remoteCode" >
        <el-input v-model="formData.baseFee" />
      </el-form-item>
      <el-form-item  label="续重每KG"  prop="perAddFee" >
        <el-input v-model="formData.perAddFee" />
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
let props = defineProps({  ftype:"" ,  marketList:[], groupList:[],})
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
  // rules: {
  //   ruleName: [{ required: true, message: '规则名称不能为空', trigger: 'blur' }],
  //   logiExpression: [{ required: true, message: '表达式不能为空', trigger: 'blur' }],
  //   fee: [{ required: true, message: '金额不能为空', trigger: 'blur' }],
  //   opType: [{ required: true, message: '请选择操作类型', trigger: 'blur' }],
  // },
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
    if (!state.formData.logiId){
      ElMessage.error("物流ID不可为空");
      return
    }
    state.editPostCodeLoading = true
    logiApi.savePostCode(state.formData).then(res=>{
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
function show(row){
  state.dialog.visiable=true;
  state.dialog.loading=false;
  logiApi.selectZoneByLogiId({id:row.logiId}).then(res=>{
      state.zoneList = res.data
      state.formData = row
  })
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