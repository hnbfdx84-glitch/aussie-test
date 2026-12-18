<template>
  <div class="claim-edit">
    <el-form ref="claimFormRef" :model="formModel" :rules="claimFormRules" class="claim-form">
      <el-row v-for="(item, index) in claimInfoList" :key="index" :gutter="20" style="border-bottom: #f6f6f6 1px solid;
     margin-bottom: 10px">
        <el-col :span="22">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="订单号" :prop="`claimInfoList.${index}.orderId`">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="item.orderId" filterable allow-create remote
                           :remote-method="fetchOrderList"
                           placeholder="请输入订单号并选择" clearable :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           @change="handleOrderNumChange(index)" @clear="handleClear(index)" :loading="loading"
                           :disabled="(orderIdProp && orderIdProp !== '') || isDisabled || isEdit">
                  <el-option v-for="order in orderList" :key="order.orderId" :label="order.orderId" :value="order.orderId"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.orderId)"
                      title='复制订单号'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="仓库SKU" :prop="`claimInfoList.${index}.materialSku`">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="item.materialSku" filterable allow-create
                           placeholder="请输入选择/输入仓库SKU" clearable :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           @change="handleWarehouseSkuChange(index)" @clear="handleClear1(index)"
                           :disabled="isDisabled || isEdit">
                  <el-option v-for="sku in item.skuOptions" :key="sku" :label="sku" :value="sku"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.materialSku)"
                      title='复制仓库SKU'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="仓库" :prop="`claimInfoList.${index}.warehouse`">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="item.warehouse" filterable allow-create
                           placeholder="请输入/选择仓库" style="width: 100%" :disabled="isDisabled || isEdit">
                  <el-option v-for="w in item.warehouseOptions" :key="w.number" :label="w.name" :value="w.number"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="仓库单号" :prop="`claimInfoList.${index}.warehouseOrderNum`">
                <el-select v-model="item.warehouseOrderNum" filterable allow-create
                           placeholder="请输入/选择仓库单号" :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           :disabled="isDisabled || isEdit">
                  <el-option v-for="w in warehouseOrderNumOptions" :key="w" :label="w" :value="w"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.warehouseOrderNum)"
                      title='复制仓库单号'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="物流号" :prop="`claimInfoList.${index}.trackingNum`">
                <el-input v-model="item.trackingNum" placeholder="请输入物流号" autosize clearable
                          style="width: 100%" :disabled="isDisabled"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="索赔类别" :prop="`claimInfoList.${index}.claimType`">
                <el-select v-model="item.claimType" placeholder="请选择索赔类别" style="width: 100%"
                           :disabled="isDisabled">
                  <el-option label="发错货" :value="1"/>
                  <el-option label="妥投未收到" :value="2"/>
                  <el-option label="在途丢件" :value="3"/>
                  <el-option label="破损/少件" :value="4"/>
                  <el-option label="超时无上网" :value="5"/>
                  <el-option label="延迟发货" :value="6"/>
                  <el-option label="其他" :value="99"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="是否需要退货" :prop="`claimInfoList.${index}.returnType`">
                <el-select v-model="item.returnType" placeholder="请选择是否需要退货" style="width: 100%"
                           :disabled="isDisabled" @change="handleReturnTypeChange(index)">
                  <el-option label="是" :value="1"/>
                  <el-option label="否" :value="0"/>
                  <el-option label="待定" :value="2"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col v-if="String(item.warehouse || '').includes('CSG') && item.returnType === 0" :span="8">
              <el-form-item class="ullage-form-item" :prop="`claimInfoList.${index}.ullageAllowance`">
                <template #label>
                  <span class="ullage-label">赔付货值<br/>(算入ullage allowance)</span>
                </template>
                <el-input-number
                    v-model="item.ullageAllowance"
                    placeholder="请输入赔付货值"
                    :min="0"
                    :precision="3"
                    :controls="false"
                    controls-position="right"
                    style="width: 70%" :disabled="isDisabled"
                />
                -
                <el-select model-value="AUD" placeholder="币种" style="width: 28%" disabled>
                  <el-option label="AUD" value="AUD"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="退货面单归属" :prop="`claimInfoList.${index}.labelOwner`"
                            :required="item.returnType === 1">
                <el-select v-model="item.labelOwner" placeholder="请选择退货面单归属" style="width: 100%"
                           :disabled="isDisabled">
                  <el-option label="我方label" :value="1"/>
                  <el-option label="仓库label" :value="2"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="索赔详情" :prop="`claimInfoList.${index}.claimDetail`">
                <el-input v-model="item.claimDetail" placeholder="请输入索赔详情" type="textarea" :autosize="{ minRows: 2,
              maxRows: 4 }" clearable style="width:100%" :disabled="isDisabled"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="索赔金额" :prop="`claimInfoList.${index}.claimAmount`">
                <el-input-number
                    v-model="item.claimAmount"
                    placeholder="请输入索赔金额"
                    :min="0"
                    :precision="3"
                    :controls="false"
                    controls-position="right"
                    style="width: 78%" :disabled="isDisabled"
                />
                -
                <el-select v-model="item.claimCurrency" filterable placeholder="币种" style="width: 20%"
                           :disabled="isDisabled">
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
              <el-form-item label="汇款流水号" :prop="`claimInfoList.${index}.payFlowNum`">
                <el-input v-model="item.payFlowNum" placeholder="请输入汇款流水号" autosize clearable
                          style="width: 100%" :disabled="isDisabled"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="索赔日期" :prop="`claimInfoList.${index}.claimDate`">
                <el-date-picker
                    v-model="item.claimDate"
                    type="datetime"
                    placeholder="请选择索赔日期" format="YYYY-MM-DD HH:mm:ss" value-format="YYYY-MM-DD HH:mm:ss"
                    style="width: 100%" :disabled="isDisabled" :disabled-date="disabledDate"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="赔付情况" :prop="`claimInfoList.${index}.claimStatus`">
                <el-select v-model="item.claimStatus" placeholder="请选择赔付情况" style="width: 100%"
                           :disabled="isDisabled">
                  <el-option label="待确认" :value="0"/>
                  <el-option label="赔付成功" :value="1"/>
                  <el-option label="赔付失败" :value="2"/>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="2" v-if="!(isEdit || isDisabled)">
          <el-form-item>
            <el-button type="success" @click="addRow(index)">
              <el-icon>
                <Plus/>
              </el-icon>
            </el-button>
            <el-button type="danger" v-if="claimInfoList.length > 1"
                       @click="deleteRow(index)">
              <el-icon>
                <Minus/>
              </el-icon>
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import {computed, nextTick, onMounted, onUnmounted, reactive, ref, toRefs, watch} from "vue";
import {Minus, Plus} from "@element-plus/icons-vue";
import {getOrderIdItem} from "@/api/amazon/order/workOrder";
import {getWarehouseSkuList, getWarehouseList, checkClaimRecords} from "@/api/amazon/order/claimRecord";
import {onBeforeMount} from "@vue/runtime-core";
import {ElMessage} from "element-plus";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";

const defaultClaimRowRules = {
  orderId: [{required: true, message: '请选择订单号', trigger: 'change'}],
  materialSku: [{required: true, message: '请选择仓库SKU', trigger: 'change'}],
  warehouse: [{required: true, message: '请选择仓库', trigger: 'change'}],
  warehouseOrderNum: [{required: true, message: '请输入仓库单号', trigger: 'blur'}],
  claimDetail: [{required: true, message: '请输入索赔详情', trigger: 'blur'}],
  claimDate: [{required: true, message: '请选择索赔日期', trigger: 'change'}],
  claimStatus: [{required: true, message: '请选择赔付情况', trigger: 'change'}],
  trackingNum: [{required: true, message: '请输入物流号', trigger: 'blur'}],
  claimType: [{required: true, message: '请选择索赔类别', trigger: 'change'}],
  returnType: [{required: true, message: '请选择是否需要退货', trigger: 'change'}],
  labelOwner: [{required: true, message: '请选择退货面单归属', trigger: 'change'}],
}

const props = defineProps({
  country: "",
  orderIdProp: {
    type: String,
    default: null
  },
  isEdit: {
    default: false
  },
  isDisabled: false,
  showAlert: false,
})

const state = reactive({
  claimInfo: {
    orderId: '',
    materialSku: '',
    warehouse: '',
    warehouseOrderNum: '',
    claimDetail: '',
    claimAmount: null,
    claimCurrency: '',
    ullageAllowance: null,
    payFlowNum: '',
    trackingNum: '',
    claimType: null,
    returnType: null,
    labelOwner: null,
    claimDate: '',
    claimStatus: null,
    skuOptions: [],
    warehouseOptions: [],
  },
  claimInfoList: [],
  warehouseOptions: {},
  loading: false,
  orderList: [],
  materialSkuList: [],
  warehouseOrderNumOptions: [],
})

const {
  claimInfoList,
  loading,
  orderList,
  warehouseOrderNumOptions,
} = toRefs(state);

const claimFormRef = ref();

const formModel = state;

const claimFormRules = computed(() => ({
  claimInfoList: state.claimInfoList.map(() => ({...defaultClaimRowRules}))
}));

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

onBeforeMount(() => {
  fetchWarehouse()
})

onMounted(() => {
  initClaimInfoList()
})

onUnmounted(() => {
  state.claimInfoList = []
  state.materialSkuList = []
  state.warehouseOrderNumOptions = []
})

watch(() => props.orderIdProp, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    resetClaimInfoList()
  }
})

function initClaimInfoList() {
  if (state.claimInfoList.length === 0) {
    state.claimInfoList.push({...state.claimInfo})
    if (props.orderIdProp && props.orderIdProp !== "") {
      state.claimInfoList.forEach(item => {
        item.orderId = props.orderIdProp
        fetchWarehouseSkuList(item)
      })
    }
  }
}

function fetchOrderList(query) {
  if (query && query !== '') {
    state.loading = true;
    state.orderList = []
    getOrderIdItem(query).then(res => {
      Object.assign(state.orderList, res.data);
      state.loading = false;
    })
  }
}

function handleOrderNumChange(idx) {
  handleClear(idx)
  if (state.claimInfoList[idx].orderId !== '') {
    fetchWarehouseSkuList(state.claimInfoList[idx])
  }
}

function handleWarehouseSkuChange(idx) {
  handleClear1(idx)
  const orderItem = state.materialSkuList.filter(r => r.materialSku === state.claimInfoList[idx].materialSku)[0]
  let allWarehouseList = Object.values(state.warehouseOptions).flat()
  let warehouseList = [...allWarehouseList]
  if (orderItem) {
    warehouseList = state.warehouseOptions[orderItem.country === 'GB' ? 'UK' : orderItem.country] || [...allWarehouseList]
    state.claimInfoList[idx].warehouse = orderItem.warehouse
    state.claimInfoList[idx].warehouseOrderNum = orderItem.warehouseOrderId
    state.claimInfoList[idx].claimCurrency = orderItem.currency
    state.claimInfoList[idx].trackingNum = orderItem.trackingNum
  } else if (props.country) {
    warehouseList = state.warehouseOptions[props.country === 'GB' ? 'UK' : props.country] || [...allWarehouseList]
  }
  state.claimInfoList[idx].warehouseOptions = [...warehouseList]
  fetchCheckClaimRecords(state.claimInfoList[idx].orderId, state.claimInfoList[idx].materialSku)
}

function fetchCheckClaimRecords(orderId, sku) {
  if (props.showAlert && orderId && sku && orderId !== '' && sku !== '') {
    checkClaimRecords(orderId, sku).then(res => {
      if (res.data > 0) {
        ElMessage.error('当前订单和SKU已存在索赔记录')
      }
    })
  }
}

function handleReturnTypeChange(idx) {
  if (claimFormRef.value && state.claimInfoList[idx].returnType === 1) {
    claimFormRef.value.validateField(`claimInfoList.${idx}.labelOwner`).catch(() => {
    })
  } else if (claimFormRef.value && state.claimInfoList[idx].returnType === 0) {
    state.claimInfoList[idx].labelOwner = null
  }
}

function handleClear(idx) {
  state.claimInfoList[idx].materialSku = ''
  state.materialSkuList = []
  state.warehouseOrderNumOptions = []
  handleClear1(idx)
}

function handleClear1(idx) {
  state.claimInfoList[idx].warehouse = ''
  state.claimInfoList[idx].warehouseOrderNum = ''
}

function fetchWarehouseSkuList(item) {
  getWarehouseSkuList(item.orderId).then(res => {
    if (res.data.length > 0) {
      state.materialSkuList = res.data
      const skuSet = new Set(res.data.map(item => item.materialSku));
      item.skuOptions = [...skuSet]
      if (item.skuOptions.length === 1) {
        item.materialSku = item.skuOptions[0]
        item.warehouse = res.data[0].warehouse
      }
      if (item.materialSku) {
        const orderItem = res.data.filter(r => r.materialSku === item.materialSku)[0]
        const warehouseList = state.warehouseOptions[orderItem.country === 'GB' ? 'UK' : orderItem.country] || []
        item.warehouseOptions = [...warehouseList]
        item.warehouseOrderNum = orderItem.warehouseOrderId
        item.claimCurrency = orderItem.currency
        item.trackingNum = orderItem.trackingNum
        fetchCheckClaimRecords(item.orderId, item.materialSku)
      }
      state.warehouseOrderNumOptions = res.data.filter(r => r.warehouseOrderId).map(r => r.warehouseOrderId)
    }
  })
}

function fetchWarehouse() {
  getWarehouseList().then(res => {
    state.warehouseOptions = res.data
    if (props.country !== '') {
      const country = props.country === 'GB' ? 'UK' : props.country
      const warehouseList = state.warehouseOptions[country] || []
      state.claimInfoList.forEach(item => {
        item.warehouseOptions = [...warehouseList]
      })
    }
  })
}

function addRow(index) {
  let newClaimInfo = {...state.claimInfo}
  newClaimInfo.orderId = state.claimInfoList[0].orderId
  if (state.claimInfoList[0].skuOptions) {
    newClaimInfo.skuOptions = [...state.claimInfoList[0].skuOptions]
  } else if (state.materialSkuList.length > 0) {
    const skuSet = new Set(state.materialSkuList.map(item => item.materialSku));
    newClaimInfo.skuOptions = [...skuSet]
  }
  if (newClaimInfo.skuOptions.length === 1) {
    newClaimInfo.materialSku = newClaimInfo.skuOptions[0]
    newClaimInfo.warehouseOptions = [...state.claimInfoList[0].warehouseOptions]
    newClaimInfo.claimCurrency = state.claimInfoList[0].claimCurrency
    newClaimInfo.trackingNum = state.claimInfoList[0].trackingNum
  }
  state.claimInfoList.splice(index + 1, 0, newClaimInfo)
}

function deleteRow(index) {
  state.claimInfoList.splice(index, 1)
}

function initWithClaimInfoList(claimInfoList) {
  state.claimInfoList = [...claimInfoList]
  if (state.materialSkuList.length === 0) {
    getWarehouseSkuList(state.claimInfoList[0].orderId).then(res => {
      if (res.data.length > 0) {
        state.materialSkuList = res.data
        const skuOptions = new Set(state.materialSkuList.map(item => item.materialSku));
        state.claimInfoList.forEach(item => {
          item.skuOptions = [...skuOptions]
        })
      }
    })
  } else {
    const skuOptions = new Set(state.materialSkuList.map(item => item.materialSku));
    state.claimInfoList.forEach(item => {
      item.skuOptions = [...skuOptions]
    })
  }
}

function resetClaimInfoList() {
  state.claimInfoList = []
  initClaimInfoList()
}

async function validate() {
  if (!claimFormRef.value) return Promise.resolve(true);
  return claimFormRef.value.validate();
}

defineExpose({
  state,
  validate,
  initWithClaimInfoList,
  resetClaimInfoList,
})
</script>

<style scoped>
.ullage-form-item :deep(.el-form-item__label) {
  text-align: left;
  justify-content: flex-start;
  line-height: 1.3;
}

.ullage-label {
  display: inline-block;
  text-align: left;
}
</style>
