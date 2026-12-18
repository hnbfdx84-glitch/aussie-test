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
        label-width="110px"
        v-loading="loading"
    >
      <el-form-item label="盖章财务" prop="stampUserIds">
        <el-select
            v-model="form.stampUserIds"
            multiple
            filterable
            clearable
            collapse-tags
            collapse-tags-tooltip
            placeholder="请选择盖章财务"
            style="width: 100%"
        >
          <el-option
              v-for="item in userOptions"
              :key="item.id"
              :label="item.account"
              :value="String(item.id)"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="付款财务" prop="paymentUserIds">
        <el-select
            v-model="form.paymentUserIds"
            multiple
            filterable
            clearable
            collapse-tags
            collapse-tags-tooltip
            placeholder="请选择付款财务"
            style="width: 100%"
        >
          <el-option
              v-for="item in userOptions"
              :key="item.id"
              :label="item.account"
              :value="String(item.id)"
          />
        </el-select>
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
import {selectList} from '@/api/sys/admin/user'
import lineFinanceApi from '@/api/erp/purchase/contract/lineFinanceApi.js'

const props = defineProps({
  modelValue: {type: Boolean, default: false},
  dept: {type: Object, default: null},
})
const emit = defineEmits(['update:modelValue', 'success'])

const formRef = ref()
const loading = ref(false)
const submitting = ref(false)
const userOptions = ref([])
const form = reactive({
  stampUserIds: [],
  paymentUserIds: [],
})

const rules = {
  stampUserIds: [],
  paymentUserIds: [],
}

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const dialogTitle = computed(() => {
  const name = props.dept?.name || ''
  return name ? `设置财务 - ${name}` : '设置财务'
})

watch(() => props.modelValue, (open) => {
  if (open) initDialog()
})

async function initDialog(){
  resetForm()
  loading.value = true
  try {
    if (!userOptions.value.length) {
      const res = await selectList({})
      userOptions.value = (res && res.data) || []
    }
    if (props.dept?.id) {
      const res = await lineFinanceApi.getByDept(props.dept.id)
      const data = (res && res.data) || {}
      form.stampUserIds = normalizeIds(data.stampUserIds)
      form.paymentUserIds = normalizeIds(data.paymentUserIds)
    }
  } finally {
    loading.value = false
  }
}

function normalizeIds(list){
  if (!Array.isArray(list)) return []
  return list.map(item => String(item)).filter(id => id && id !== 'null' && id !== 'undefined')
}

function resetForm(){
  form.stampUserIds = []
  form.paymentUserIds = []
  formRef.value?.clearValidate?.()
}

function handleSubmit(){
  if (!props.dept?.id) {
    ElMessage.warning('未找到部门信息')
    return
  }
  if (!form.stampUserIds.length && !form.paymentUserIds.length) {
    ElMessage.warning('请至少选择一位盖章财务或付款财务')
    return
  }
  submitting.value = true
  lineFinanceApi.setByDept({
    deptId: String(props.dept.id),
    stampUserIds: form.stampUserIds.map(id => String(id)),
    paymentUserIds: form.paymentUserIds.map(id => String(id)),
  }).then(() => {
    ElMessage.success('财务设置成功')
    visible.value = false
    emit('success')
  }).finally(() => {
    submitting.value = false
  })
}
</script>
