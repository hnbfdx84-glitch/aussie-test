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
        accept=".xls,.xlsx"
    >
      <el-icon class="font-large">
        <upload-filled/>
      </el-icon>
      <div class="el-upload__text">
        拖拽文件到此处或 <em>点击上传</em>
      </div>
    </el-upload>
    <div v-if="tips" class="tips-wrapper">
      <el-alert :title="tips" type="info" :closable="false" show-icon/>
    </div>
    <template #footer>
	   <span class="dialog-footer">
		   <div class="flex-center-between">
		    <el-button type="success" @click.stop="downloadTemp"
                   plain>下载模板</el-button>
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
import {ElMessage} from 'element-plus';
import downloadTemplateFileApi from '@/api/erp/common/downloadTemplateFileApi.js';

let state = reactive({
  visible: false,
  myfile: null,
  templateFile: "",
  title: "",
  tips: "",
  callback: null,
  btnloading: false,
  action: undefined,
  isShowList: false
});
const {visible, myfile, title, tips, btnloading, isShowList} = toRefs(state);
const emit = defineEmits(['upload']);
const uploadRef = ref(null);

function show(param) {
  state.templateFile = param.template;
  state.title = param.title;
  state.tips = param.tips || "";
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
  uploadRef.value.clearFiles();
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
  let formData = new FormData()
  formData.append('file', state.myfile);
  emit("upload", formData);
}

defineExpose({
  show, hide, state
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
</style>