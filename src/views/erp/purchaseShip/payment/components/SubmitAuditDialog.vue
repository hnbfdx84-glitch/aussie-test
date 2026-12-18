<template>
  <el-dialog
      v-model="visible"
      title="提交审核"
      width="480px"
      destroy-on-close
      @closed="resetForm"
  >
    <el-form ref="formRef" :model="form" label-width="80px">
      <el-form-item label="请款单">
        <div class="payment-tags">
          <el-tag
              v-for="item in paymentNos"
              :key="item"
              type="info"
              class="payment-tag"
          >{{ item }}</el-tag>
        </div>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
            v-model="form.remark"
            type="textarea"
            :rows="4"
            maxlength="500"
            show-word-limit
            placeholder="请输入备注"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">提 交</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, reactive, ref, watch} from 'vue'
import {ElMessage} from 'element-plus'
import contractPaymentApi from '@/api/erp/purchase/contract/contractPaymentApi.js'

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  paymentIds: {type: Array, default: () => []},
  paymentNos: {type: Array, default: () => []},
})
const emit = defineEmits(['update:modelValue', 'success'])

const formRef = ref()
const submitting = ref(false)
const form = reactive({
  remark: '',
})

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

watch(() => props.modelValue, (open) => {
  if (open) resetForm()
})

function resetForm(){
  form.remark = ''
  formRef.value?.clearValidate?.()
}

function handleSubmit(){
  const ids = (props.paymentIds || []).filter(Boolean)
  if (!ids.length) {
    ElMessage.warning('请先勾选请款单')
    return
  }
  submitting.value = true
  contractPaymentApi.submitAudit({
    paymentIds: ids,
    remark: (form.remark || '').trim(),
  }).then(() => {
    ElMessage.success('已提交审核')
    visible.value = false
    emit('success')
  }).finally(() => {
    submitting.value = false
  })
}
</script>

<style scoped>
.payment-tags{
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 4px;
}
.payment-tag{
  max-width: 100%;
}
</style>
