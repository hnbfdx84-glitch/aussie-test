<template>
  <el-dialog
      v-model="visible"
      title="上传回盖文件"
      width="560px"
      destroy-on-close
      @closed="reset"
  >
    <el-alert
        class="m-b-12"
        type="info"
        :closable="false"
        show-icon
        title="回盖文件将作为财务附件保存，上传成功后回盖状态变为已回盖"
    />
    <div class="selected-tip">
      请款单
      <b v-if="paymentNo">{{ paymentNo }}</b>
      <span v-else>-</span>
    </div>
    <el-upload
        ref="uploadRef"
        drag
        multiple
        :auto-upload="false"
        :limit="20"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.png,.jpg,.jpeg"
        :on-change="onChange"
        :on-remove="onRemove"
        :on-exceed="onExceed"
    >
      <el-icon class="el-icon--upload"><UploadFilled/></el-icon>
      <div class="el-upload__text">拖拽文件到此处，或 <em>点击选择</em></div>
      <template #tip>
        <div class="el-upload__tip">支持 pdf / word / excel / txt / 图片，单个不超过 20MB，最多 20 个文件</div>
      </template>
    </el-upload>
    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="submit">开始上传</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, ref} from 'vue'
import {UploadFilled} from '@element-plus/icons-vue'
import {ElMessage} from 'element-plus'
import contractPaymentApi from '@/api/erp/purchase/contract/contractPaymentApi.js'

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  paymentId: {type: [Number, String], default: null},
  paymentNo: {type: String, default: ''},
})
const emit = defineEmits(['update:modelValue', 'success'])

const uploadRef = ref()
const submitting = ref(false)
const fileList = ref([])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

function onChange(_file, files){
  fileList.value = files || []
}

function onRemove(_file, files){
  fileList.value = files || []
}

function onExceed(){
  ElMessage.warning('最多上传 20 个文件')
}

function reset(){
  fileList.value = []
  submitting.value = false
  uploadRef.value?.clearFiles?.()
}

function submit(){
  if (!props.paymentId) {
    ElMessage.warning('请先勾选请款单')
    return
  }
  const rawFiles = (fileList.value || []).map(item => item.raw).filter(Boolean)
  if (!rawFiles.length) {
    ElMessage.warning('请选择要上传的文件')
    return
  }
  const formData = new FormData()
  formData.append('paymentId', props.paymentId)
  rawFiles.forEach(file => formData.append('files', file))

  submitting.value = true
  contractPaymentApi.uploadSealFile(formData).then((res) => {
    const list = (res && res.data) || []
    ElMessage.success(`上传成功，共 ${Array.isArray(list) ? list.length : rawFiles.length} 个文件`)
    visible.value = false
    emit('success', {files: list})
  }).finally(() => {
    submitting.value = false
  })
}
</script>

<style scoped>
.m-b-12{
  margin-bottom: 12px;
}
.selected-tip{
  margin-bottom: 12px;
  color: #606266;
  font-size: 13px;
  line-height: 1.5;
}
</style>
