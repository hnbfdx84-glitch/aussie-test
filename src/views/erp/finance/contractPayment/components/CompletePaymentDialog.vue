<template>
  <el-dialog
      v-model="visible"
      title="完成付款"
      width="520px"
      destroy-on-close
      @closed="resetForm"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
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
      <el-form-item label="审核结果" prop="auditResult">
        <el-radio-group v-model="form.auditResult" @change="onResultChange">
          <el-radio label="pass">通过</el-radio>
          <el-radio label="reject">驳回</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="财务备注" prop="financeRemark">
        <el-input
            v-model="form.financeRemark"
            type="textarea"
            :rows="4"
            maxlength="500"
            show-word-limit
            :placeholder="form.auditResult === 'reject' ? '驳回时必填备注' : '选填，填写后写入财务备注'"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">确 定</el-button>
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
  auditResult: 'pass',
  financeRemark: '',
})

const remarkRequired = computed(() => form.auditResult === 'reject')

const rules = computed(() => ({
  auditResult: [{required: true, message: '请选择审核结果', trigger: 'change'}],
  financeRemark: [{
    validator: (_rule, value, callback) => {
      if (remarkRequired.value && !(value || '').trim()) {
        callback(new Error('驳回时必须填写财务备注'))
        return
      }
      callback()
    },
    trigger: 'blur',
  }],
}))

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

watch(() => props.modelValue, (open) => {
  if (open) resetForm()
})

function resetForm(){
  form.auditResult = 'pass'
  form.financeRemark = ''
  formRef.value?.clearValidate?.()
}

function onResultChange(){
  formRef.value?.clearValidate?.(['financeRemark'])
}

function handleSubmit(){
  const ids = (props.paymentIds || []).filter(Boolean)
  if (!ids.length) {
    ElMessage.warning('请先勾选请款单')
    return
  }
  formRef.value?.validate?.((valid) => {
    if (!valid) return
    const financeRemark = (form.financeRemark || '').trim()
    submitting.value = true
    contractPaymentApi.completePayment({
      paymentIds: ids,
      auditResult: form.auditResult,
      financeRemark: financeRemark || undefined,
    }).then(() => {
      ElMessage.success(form.auditResult === 'pass' ? '已完成付款' : '已驳回')
      visible.value = false
      emit('success')
    }).finally(() => {
      submitting.value = false
    })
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
