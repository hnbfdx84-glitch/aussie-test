<template v-if="visible">
  <el-dialog v-model="visible" :title="title" @close="closeUpload" width="400px">
    <el-upload
        :drag="true"
        action
        ref="uploadRef"
        :http-request="uploadFiles"
        :limit="1"
        :before-upload="beforeUpload"
        :show-file-list="true"
        :headers="headers"
        accept=".xls,.xlsx,.zip"
        multiple
    >
      <el-icon class="font-large">
        <upload-filled/>
      </el-icon>
      <div class="el-upload__text">
        拖拽文件到此处或 <em>点击上传</em>
      </div>
    </el-upload>
    <div v-if="tips" class="tips-wrapper">
      <el-alert :type="tipsType" :closable="false" show-icon>
        <template #title>
          <span class="tips-text">{{ tips }}</span>
        </template>
      </el-alert>
    </div>
    <template #footer>
	   <span class="dialog-footer">
       <div class="flex-center-between" v-if="radioVisible" style="margin-bottom: 30px">
         <el-radio-group v-model="remarkEditType">
          <el-radio label="1">覆盖客服备注</el-radio>
          <el-radio label="2">追加客服备注</el-radio>
         </el-radio-group>
       </div>
		   <div class="flex-center-between">
		    <el-button v-if="state.title!='导入产品图片'" type="success" @click.stop="downloadTemp"
                   plain>下载模板</el-button>
		    <span class="font-extraSmall" v-else>图片需对应SKU命名(sku.jpg/png),<br/>然后压缩文件为zip上传</span>
			 <div>
			 <el-button @click="closeUpload">取消</el-button>
			 <el-button type="primary" :loading="btnloading" @click.stop="uploadExcel">上传文件</el-button>
			 </div>
		 </div>
	   </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {UploadFilled} from '@element-plus/icons-vue';
import {ref, reactive, onMounted, toRefs} from 'vue';
import downloadTemplateFileApi from '@/api/erp/common/downloadTemplateFileApi.js';

let state = reactive({
  visible: false,
  myfile: null,
  templateFile: "",
  title: "",
  tips: "",
  tipsType: "info",
  callback: null,
  btnloading: false,
  action: undefined,
  isShowList: false,
  radioVisible: false,
  remarkEditType: "1",
});
const {visible, myfile, title, tips, tipsType, btnloading, isShowList, radioVisible, remarkEditType} = toRefs(state);
const emit = defineEmits(['upload']);
const uploadRef = ref(null);

function show(param) {
  if (param.radioVisible) {
    state.remarkEditType = '1'
  }
  state.radioVisible = param.radioVisible || false
  state.templateFile = param.template;
  state.title = param.title;
  state.tips = param.tips || "";
  state.tipsType = param.tipsType || "info";
  state.visible = true;
  state.btnloading = false;
  state.callback = param.templateCallback;
  // state.isShowList = true
  if (param.action) {
    state.action = param.action;
  }
}

function closeUpload() {
  hide()
}

function hide() {
  state.visible = false;
  state.btnloading = false;
  state.radioVisible = false;
  console.log(uploadRef.value)
  uploadRef.value.clearFiles();
}

function fileChange(file) {
  state.isShowList = true
}

function downloadTemp() {
  if (state.callback) {
    state.callback();
  }
  if (state.templateFile) {
    downloadTemplateFileApi.downExcelTemp({"ftype": state.templateFile}, state.action);
  }

}

//文件上传之前
function beforeUpload(file) {
  if (file.type != "" || file.type != null || file.type != undefined) {
    //截取文件的后缀，判断文件类型
    const FileExt = file.name.replace(/.+\./, "").toLowerCase();
    //计算文件的大小
    const isLt5M = file.size / 1024 < 50000; //这里做文件大小限制
    //如果大于50M
    if (!isLt5M) {
      ElMessage.error('上传文件大小不能超过 50MB!!')
      return false;
    } else {
      return true;
    }
  }
}

function uploadFiles(item) {
  //上传文件的需要formdata类型;所以要转
  state.myfile = item.file;
}

function uploadExcel() {
  state.btnloading = true;
  let FormDatas = new FormData()
  FormDatas.append('file', state.myfile);
  if (state.radioVisible) {
    FormDatas.append('remarkEditType', state.remarkEditType);
  }
  emit("upload", FormDatas);
}

function loading() {
  state.btnloading = true;
}

defineExpose({
  show, hide, loading
})
</script>

<style scoped="scoped">
.text-orange {
  color: var(--el-color-primary);
  font-size: 12px;
  font-weight: 700;
}

.tips-wrapper {
  margin-top: 16px;
}

.tips-wrapper :deep(.el-alert__title) {
  white-space: pre-line;
  line-height: 1.6;
}

.tips-text {
  white-space: pre-line;
  line-height: 1.6;
}
</style>