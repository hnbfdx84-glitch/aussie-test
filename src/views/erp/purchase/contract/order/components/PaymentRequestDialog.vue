<template>
  <el-dialog
      v-model="visible"
      :title="dialogTitle"
      width="560px"
      destroy-on-close
      @closed="resetForm"
  >
    <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="180px"
    >
      <el-form-item :label="contractList.length > 1 ? '合同单号' : '合同单号'">
        <div v-if="contractList.length <= 1">{{ contractList[0]?.contractOrderNo || '-' }}</div>
        <div v-else class="contract-list">
          <el-tag
              v-for="item in contractList"
              :key="item.id"
              class="contract-tag"
              type="info"
          >{{ item.contractOrderNo || item.id }}</el-tag>
        </div>
      </el-form-item>
      <el-form-item label="是否涉及新SKU" prop="involveNewSku">
        <el-radio-group v-model="form.involveNewSku">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="SKU价格的变更" prop="skuPriceChange">
        <el-radio-group v-model="form.skuPriceChange">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否涉及支付条款变更" prop="paymentTermChange">
        <el-radio-group v-model="form.paymentTermChange">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否需要我司盖章回传" prop="needCompanySeal">
        <el-radio-group v-model="form.needCompanySeal">
          <el-radio :label="1">是</el-radio>
          <el-radio :label="0">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            maxlength="500"
            show-word-limit
            placeholder="请输入备注（所有勾选合同共用）"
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
import contractOrderApi from '@/api/erp/purchase/contract/contractOrderApi.js'

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  /** 单个合同（兼容原入口） */
  contract: {type: Object, default: null},
  /** 多个合同（同选项批量） */
  contracts: {type: Array, default: () => []},
})
const emit = defineEmits(['update:modelValue', 'success'])

const formRef = ref()
const submitting = ref(false)
const form = reactive({
  involveNewSku: undefined,
  skuPriceChange: undefined,
  paymentTermChange: undefined,
  needCompanySeal: undefined,
  remark: '',
})

const requiredRadio = (message) => ([
  {required: true, message, trigger: 'change'},
])

const rules = {
  involveNewSku: requiredRadio('请选择是否涉及新SKU'),
  skuPriceChange: requiredRadio('请选择SKU价格是否变更'),
  paymentTermChange: requiredRadio('请选择是否涉及支付条款变更'),
  needCompanySeal: requiredRadio('请选择是否需要我司盖章回传'),
}

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const contractList = computed(() => {
  if (Array.isArray(props.contracts) && props.contracts.length) {
    return props.contracts.filter(item => item && item.id)
  }
  return props.contract?.id ? [props.contract] : []
})

const dialogTitle = computed(() =>
    contractList.value.length > 1 ? `同选项创建请款单（${contractList.value.length}）` : '创建合同请款单')

watch(() => props.modelValue, (open) => {
  if (open) resetForm()
})

function resetForm(){
  form.involveNewSku = undefined
  form.skuPriceChange = undefined
  form.paymentTermChange = undefined
  form.needCompanySeal = undefined
  form.remark = ''
  formRef.value?.clearValidate?.()
}

function handleSubmit(){
  const ids = contractList.value.map(item => item.id).filter(Boolean)
  if (!ids.length) {
    ElMessage.warning('未找到合同信息')
    return
  }
  formRef.value?.validate((valid) => {
    if (!valid) return
    submitting.value = true
    contractOrderApi.createPaymentRequest({
      contractOrderIds: ids,
      involveNewSku: form.involveNewSku,
      skuPriceChange: form.skuPriceChange,
      paymentTermChange: form.paymentTermChange,
      needCompanySeal: form.needCompanySeal,
      remark: (form.remark || '').trim(),
    }).then((res) => {
      const data = (res && res.data) || []
      const list = Array.isArray(data) ? data : (data ? [data] : [])
      const paymentNo = list.map(item => item.paymentNo).filter(Boolean).join('、')
      ElMessage.success(paymentNo ? `合同请款单已创建并提交（${paymentNo}）` : '合同请款单已创建并提交')
      visible.value = false
      emit('success', list)
    }).finally(() => {
      submitting.value = false
    })
  })
}
</script>

<style scoped>
.contract-list{
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 4px;
}
.contract-tag{
  max-width: 100%;
}
</style>
