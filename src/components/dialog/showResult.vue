<template>
  <el-dialog
      v-model="dialogVisible"
      :title="title?title:'提示'"
      width="40%"
      style="max-height: 600px;min-height: 150px"
      :before-close="handleCancel"
  >
    <div  v-loading="loadingMsg">
        <p style="width: 100%;margin-left: 13px">
          成功<span style="color: green"> ( {{successCount}} ) </span>条，
          失败<span style="color: red"> ( {{errorCount + stockLowCount}} ) </span>条，
          其中库存不足<span style="color: orange"> ( {{stockLowCount}} ) </span>条
          操作时间：{{opTime}}
        </p>
        <el-table :data="dataList" style="max-height: 450px;min-height:100px;overflow-y: scroll" :show-header="false"  >
          <el-table-column show-overflow-tooltip  >
            <template #default="scope">
              <p>({{scope.row.orderItemId}}) {{scope.row.msg}}</p>
            </template>
          </el-table-column>
        </el-table>
    </div>
  </el-dialog>
</template>

<script setup>
import {reactive, onMounted, toRefs, inject, nextTick} from 'vue';
import { listener} from "@/utils";
import {ElMessage} from "element-plus";
const emit = defineEmits(['change']);
let state =reactive({
  dialogVisible:false,
  title:"提示",
  messageType: "",
  dataList: [],
  successCount:0,
  errorCount:0,
  stockLowCount:0,
  opTime: null,
  loadingMsg: true
})
let{dialogVisible,title,messageType,dataList,loadingMsg,successCount,errorCount,stockLowCount ,opTime}=toRefs(state);

function show(title,messageType){
  state.dialogVisible=true;
  state.title=title;
  // state.loadingMsg = true
  state.messageType= messageType;
}



let closeWs = function (event){
  console.log("ws 已断开，请刷新后再操作")
  // ElMessage.error('ws 已断开，请刷新后再操作');
  state.dialogVisible=false;
}

function handlerMsg(data){
  state.loadingMsg = false
  state.dataList = []
  state.successCount = 0
  state.errorCount = 0
  state.stockLowCount = 0
  // let data = JSON.parse(event.data);
  if (data.msgType === 'pushOrder'){
    state.dataList  = data.content;
    state.opTime = data.opTime;
    for (let i = 0; i < state.dataList.length; i++) {
      let obj = state.dataList[i];
      if (obj.opType === 1){
        state.successCount ++;
      }else if (obj.opType === 2){
        state.stockLowCount ++;
      }else {
        state.errorCount ++;
      }
    }

  }
}

onMounted(()=>{


})



function handleCancel(){
  state.dataList = []
  state.successCount = 0
  state.errorCount = 0
  state.stockLowCount = 0
  state.dialogVisible = false;
}
defineExpose({
  show,handlerMsg
})
</script>

<style scoped>

:deep(.el-dialog__header){
  padding-bottom: 0;
}
:deep(.el-dialog__body){
  padding-top: 10px !important;

}
</style>