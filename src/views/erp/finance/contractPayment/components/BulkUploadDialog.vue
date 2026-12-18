<template>
  <el-dialog
      v-model="visible"
      :title="dialogTitle"
      width="560px"
      destroy-on-close
      @closed="reset"
  >
    <el-alert
        class="m-b-12"
        type="info"
        :closable="false"
        show-icon
        :title="tipText"
    />
    <div class="selected-tip">
      已选请款单 <b>{{ paymentIds.length }}</b> 条
      <span v-if="paymentNos.length" class="nos">（{{ paymentNos.join('、') }}）</span>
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
  /** purchase | finance */
  type: {type: String, required: true},
  paymentIds: {type: Array, default: () => []},
  paymentNos: {type: Array, default: () => []},
})
const emit = defineEmits(['update:modelValue', 'success'])

const uploadRef = ref()
const submitting = ref(false)
const fileList = ref([])

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const dialogTitle = computed(() => props.type === 'finance' ? '财务批量上传附件' : '采购批量上传附件')
const tipText = computed(() => props.type === 'finance'
    ? '财务附件将追加到所选请款单，可用于付款凭证等资料'
    : '采购附件将追加到所选请款单，可用于盖章合同等资料')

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
  if (!props.paymentIds?.length) {
    ElMessage.warning('请先勾选请款单')
    return
  }
  const rawFiles = (fileList.value || []).map(item => item.raw).filter(Boolean)
  if (!rawFiles.length) {
    ElMessage.warning('请选择要上传的文件')
    return
  }
  const formData = new FormData()
  formData.append('type', props.type)
  props.paymentIds.forEach(id => formData.append('paymentIds', id))
  rawFiles.forEach(file => formData.append('files', file))

  submitting.value = true
  contractPaymentApi.uploadAttachments(formData).then((res) => {
    const list = (res && res.data) || []
    ElMessage.success(`上传成功，共 ${Array.isArray(list) ? list.length : rawFiles.length} 个文件`)
    visible.value = false
    emit('success', {type: props.type, files: list})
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
.selected-tip .nos{
  color: #909399;
  word-break: break-all;
}
</style>
