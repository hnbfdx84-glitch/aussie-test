<template>
  <el-dialog
      v-model="dialog.visiable"
      title="添加报价"
      top="8vh"
      width="20%"
      v-loading="dialog.loading"
      @open="handleLoading"
  >
    <el-form ref="dataFormRef" :model="formData"
             :rules="rules"
             label-width="120px">
      <el-form-item label="上传邮编">
        <el-upload
            ref="uploadRef"
            class="upload-demo"
            :auto-upload="false"
        >
          <template #trigger>
            <el-button style="width: 150px" type="primary">select file</el-button>
          </template>
          <template #tip>
            <div class="el-upload__tip">
              jpg/png files with a size less than 500kb
            </div>
          </template>
        </el-upload>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialog.visiable=false">取消</el-button>
      <el-button v-if="formData.disabled" type="primary" @click="formData.disabled=false">修改</el-button>
      <el-button v-else type="primary" @click="submitForm">确认</el-button>
    </template>
  </el-dialog>

  <UploadDialog ref="uploadDialogRef"  @upload="handleUpload"></UploadDialog>
</template>

<script setup>
import { onMounted, reactive, ref, toRefs,nextTick } from 'vue';
import {Edit,Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus'
import {useRouter} from "vue-router";
import serialnumberApi from "@/api/erp/common/serialnumberApi.js";
import warehouseApi from "@/api/erp/warehouse/warehouseApi.js";
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import groupApi from '@/api/amazon/group/groupApi.js';
import marketApi from '@/api/amazon/market/marketApi.js';
import UploadDialog from '@/components/Upload/uploadDialog.vue';
import listApi from "@/api/amazon/listing/listingApi";
import downloadFile from "@/utils/download-handler";
const emit = defineEmits(['confirm']);
let props = defineProps({  ftype:"" ,  marketList:[], groupList:[],})
const{
  marketList,
  groupList,
} = toRefs(props);
const router = useRouter()
const dataFormRef=ref();
const uploadDialogRef=ref();
const state= reactive({
  formData:{
    adress:'',
    name:'',
    number:'',
    disabled :false,
    country:'',
    groupid:'',
  },
  dialog:{
    visiable:false,
    loading:false,
  },
  // 表单参数校验
  rules: {
    name: [{ required: true, message: '仓位名称不能为空', trigger: 'blur' }],
  },
  addressOptions:[],
  warehouseOptions:[],
})


const{
  formData,
  dialog,
  rules,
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




const uploadRef = ref()

const submitUpload = () => {
  uploadRef.value.submit()
}


function openUpload(){
  uploadDialogRef.value.show({action:"/api/v1/variant/sku/uploadMskuFile",'template':"mskuTemplate",'title':"本地SKU导入"});
}
function handleUpload(formDatas){

  listApi.uploadMskuFile(formDatas).then(res=>{
    if ("error" === res.headers.flag){
      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data,"errorinfo.xlsx")

    }else {
      ElMessage.success("上传成功！");
      handleQuery();
    }
    uploadDialogRef.value.hide();
    location.reload();

  }).catch(e=>{
    alert(333)
    uploadDialogRef.value.hide();
  });
}


function handleLoading(){
  loadAddress();
  loadWarehouse();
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
  uploadRef.value.submit()
}
function detail(id,disabled){
  state.dialog.loading=true;
  warehouseApi.detail(id).then(({data})=>{
    state.formData=data;
    state.dialog.loading=false;
  })
}
function show(parentid,ftype,id){
  state.dialog.visiable=true;
  state.dialog.loading=false;
  loadSerialNumber();
  loadWarehouse();
  if(id){
    detail(id);
  }else{
    state.formData={
      adress:'',
      name:'',
      number:'',
      disabled :false,
    };
    state.formData.parentid=parentid;
    state.formData.ftype=ftype;
  }
}
defineExpose({
  show,
})
</script>

<style>
</style>