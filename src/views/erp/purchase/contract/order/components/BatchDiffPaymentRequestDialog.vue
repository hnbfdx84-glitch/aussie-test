<template>
  <el-dialog
      v-model="visible"
      :title="`非同选项创建请款单（${rows.length}）`"
      width="720px"
      destroy-on-close
      @closed="resetForm"
  >
    <el-alert
        type="info"
        :closable="false"
        show-icon
        class="tip-alert"
        title="每个合同需单独选择确认项并填写备注"
    />
    <el-tabs v-model="activeTab" type="card" class="diff-tabs">
      <el-tab-pane
          v-for="(row, index) in rows"
          :key="row.contractOrderId"
          :label="row.contractOrderNo || `合同${index + 1}`"
          :name="String(row.contractOrderId)"
      >
        <el-form
            :ref="(el) => setFormRef(row.contractOrderId, el)"
            :model="row"
            :rules="rules"
            label-width="180px"
        >
          <el-form-item label="合同单号">
            <span>{{ row.contractOrderNo || '-' }}</span>
          </el-form-item>
          <el-form-item label="是否涉及新SKU" prop="involveNewSku">
            <el-radio-group v-model="row.involveNewSku">
              <el-radio :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="SKU价格的变更" prop="skuPriceChange">
            <el-radio-group v-model="row.skuPriceChange">
              <el-radio :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="是否涉及支付条款变更" prop="paymentTermChange">
            <el-radio-group v-model="row.paymentTermChange">
              <el-radio :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="是否需要我司盖章回传" prop="needCompanySeal">
            <el-radio-group v-model="row.needCompanySeal">
              <el-radio :label="1">是</el-radio>
              <el-radio :label="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="备注" prop="remark">
            <el-input
                v-model="row.remark"
                type="textarea"
                :rows="3"
                maxlength="500"
                show-word-limit
                placeholder="请输入备注"
            />
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">提 交</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, ref, watch} from 'vue'
import {ElMessage} from 'element-plus'
import contractOrderApi from '@/api/erp/purchase/contract/contractOrderApi.js'

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  contracts: {type: Array, default: () => []},
})
const emit = defineEmits(['update:modelValue', 'success'])

const submitting = ref(false)
const activeTab = ref('')
const rows = ref([])
const formRefMap = {}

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

watch(() => props.modelValue, (open) => {
  if (open) initRows()
})

function createEmptyRow(contract){
  return {
    contractOrderId: contract.id,
    contractOrderNo: contract.contractOrderNo || '',
    involveNewSku: undefined,
    skuPriceChange: undefined,
    paymentTermChange: undefined,
    needCompanySeal: undefined,
    remark: '',
  }
}

function initRows(){
  const list = (Array.isArray(props.contracts) ? props.contracts : []).filter(item => item?.id)
  rows.value = list.map(createEmptyRow)
  activeTab.value = rows.value[0] ? String(rows.value[0].contractOrderId) : ''
  Object.keys(formRefMap).forEach((key) => {
    delete formRefMap[key]
  })
}

function setFormRef(id, el){
  if (el) {
    formRefMap[id] = el
  } else {
    delete formRefMap[id]
  }
}

function resetForm(){
  rows.value = []
  activeTab.value = ''
  Object.keys(formRefMap).forEach((key) => {
    delete formRefMap[key]
  })
}

function validateAll(){
  const list = rows.value
  if (!list.length) {
    return Promise.reject(new Error('未找到合同信息'))
  }
  return Promise.all(list.map((row) => {
    const formRef = formRefMap[row.contractOrderId]
    if (!formRef) {
      return Promise.reject(new Error(`请完善合同 ${row.contractOrderNo || row.contractOrderId} 的确认项`))
    }
    return formRef.validate().catch(() => {
      activeTab.value = String(row.contractOrderId)
      return Promise.reject(new Error(`请完善合同 ${row.contractOrderNo || row.contractOrderId} 的确认项`))
    })
  }))
}

async function handleSubmit(){
  if (!rows.value.length) {
    ElMessage.warning('未找到合同信息')
    return
  }
  try {
    await validateAll()
  } catch (e) {
    ElMessage.warning(e?.message || '请完整填写各合同确认项')
    return
  }

  submitting.value = true
  try {
    const res = await contractOrderApi.createPaymentRequest({
      items: rows.value.map(row => ({
        contractOrderId: row.contractOrderId,
        involveNewSku: row.involveNewSku,
        skuPriceChange: row.skuPriceChange,
        paymentTermChange: row.paymentTermChange,
        needCompanySeal: row.needCompanySeal,
        remark: (row.remark || '').trim(),
      })),
    })
    const data = (res && res.data) || []
    const list = Array.isArray(data) ? data : (data ? [data] : [])
    const paymentNo = list.map(item => item.paymentNo).filter(Boolean).join('、')
    ElMessage.success(paymentNo ? `合同请款单已创建并提交（${paymentNo}）` : '合同请款单已创建并提交')
    visible.value = false
    emit('success', list)
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.tip-alert{
  margin-bottom: 12px;
}
.diff-tabs :deep(.el-tabs__content){
  max-height: 56vh;
  overflow: auto;
  padding-top: 8px;
}
</style>
