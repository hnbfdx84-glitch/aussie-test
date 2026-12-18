<template>
  <el-dialog width="80%" :title="state.row.id ? '编辑索赔到账记录' : '新增索赔到账记录'" @close="handleClose"
             destroy-on-close>
    <el-form :model="formData" :rules="rules" ref="formRef">
      <el-row :gutter="20" style="width: 100%;">
        <el-col :span="8">
          <el-form-item label="仓库" prop="warehouse">
            <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
            <el-select v-model="formData.warehouse" filterable allow-create
                       placeholder="请输入/选择仓库" style="width: 100%" :disabled="state.row.id">
              <el-option v-for="w in warehouseOptions" :key="w.number" :label="w.name" :value="w.number"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="仓库单号" prop="warehouseOrderId">
            <el-input v-model="formData.warehouseOrderId" :disabled="state.row.id" placeholder="请输入仓库单号"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="索赔金额" prop="amount">
            <el-input-number
                v-model="formData.amount"
                placeholder="请输入索赔到账金额"
                :min="0"
                :precision="3"
                :controls="false"
                controls-position="right"
                style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item prop="currency" label="币种">
            <el-select v-model="formData.currency" filterable placeholder="币种" style="width: 100%">
              <el-option label="AUD" value="AUD"/>
              <el-option label="CNY" value="CNY"/>
              <el-option label="EUR" value="EUR"/>
              <el-option label="GBP" value="GBP"/>
              <el-option label="PLN" value="PLN"/>
              <el-option label="SEK" value="SEK"/>
              <el-option label="USD" value="USD"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="索赔到账日期" prop="finishTime">
            <el-date-picker
                v-model="formData.finishTime"
                type="date"
                placeholder="请选择索赔日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                style="width: 100%" :disabled-date="disabledDate"
            />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20" style="width: 100%;">
        <el-col :span="6">
          <el-button type="primary" @click="handleClose">取消</el-button>
          <el-button type="success" @click="saveRecords">保存</el-button>
        </el-col>
      </el-row>
    </el-form>
  </el-dialog>
</template>
<script setup lang="ts">
import {inject, reactive, ref, toRefs, watch} from "vue";
import {ElMessage} from "element-plus";
import {getWarehouseList} from "@/api/amazon/order/claimRecord";
import {addClaimActualRecords} from "@/api/amazon/order/claimActualRecord";

const emitter = inject('emitter');
const emit = defineEmits(['handleClose']);
const formRef = ref();
const rules = {
  warehouse: [{required: true, message: '请选择仓库', trigger: 'change'}],
  warehouseOrderId: [{required: true, message: '请输入仓库单号', trigger: 'blur'}],
  amount: [{required: true, message: '请输入索赔到账金额', trigger: 'blur'}],
  currency: [{required: true, message: '请选择币种', trigger: 'blur'}],
  finishTime: [{required: true, message: '请选择索赔到账日期', trigger: 'change'}],
}

const state = reactive({
  row: {},
  warehouseOptions: [],
  formData: {
    warehouse: '',
    warehouseOrderId: '',
    amount: null,
    currency: '',
    finishTime: '',
  },
})
const {
  row,
  warehouseOptions,
  formData,
} = toRefs(state);

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

watch(row, (newVal, oldVal) => {
  if (newVal) {
    state.formData = {...newVal}
  }
})


function fetchWarehouse() {
  getWarehouseList().then(res => {
    state.warehouseOptions = Object.values(res.data).flat()
  })
}

function handleClose() {
  state.row = {}
  state.formData = {
    warehouse: '',
    warehouseOrderId: '',
    amount: null,
    currency: '',
    finishTime: '',
  }
  emit('handleClose');
}

function saveRecords() {
  formRef.value.validate(async v => {
    if (!v) {
      ElMessage.error('请检查索赔到账记录填写是否正确');
    } else {
      addClaimActualRecords(state.formData).then(res => {
        if (res.code === '201') {
          ElMessage.success('保存成功');
          emitter.emit('refreshClaimActualListPage');
          handleClose()
        } else {
          ElMessage.error(res.msg || '保存失败');
        }
      })
    }
  })
}

defineExpose({
  state,
})
</script>