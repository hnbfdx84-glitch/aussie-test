<template>
  <div class="claim-edit">
    <el-form ref="claimFormRef" :model="formModel" :rules="claimFormRules" class="claim-form">
      <el-row v-for="(item, index) in azClaimInfoList" :key="index" :gutter="20" style="border-bottom: #f6f6f6 1px solid;
     margin-bottom: 10px">
        <el-col :span="24">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="订单号" :prop="`azClaimInfoList.${index}.orderId`">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="item.orderId" filterable allow-create remote
                           :remote-method="fetchOrderList"
                           placeholder="请输入订单号并选择" clearable :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           @change="handleOrderNumChange(index)" @clear="handleClear(index)" :loading="loading"
                           :disabled="(orderIdProp && orderIdProp !== '') || isDisabled || isEdit">
                  <el-option v-for="order in orderList" :key="order" :label="order" :value="order"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.orderId)"
                      title='复制订单号'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="平台SKU" :prop="`azClaimInfoList.${index}.platformSku`">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="item.platformSku" filterable allow-create
                           placeholder="请输入选择/输入平台SKU" clearable :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           @change="handlePlatformSkuChange(index)" @clear="handleClear1(index)"
                           :disabled="isDisabled || isEdit">
                  <el-option v-for="sku in item.platformSkuList" :key="sku" :label="sku" :value="sku"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.platformSku)"
                      title='复制平台SKU'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="仓库SKU" :prop="`azClaimInfoList.${index}.materialSkus`">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="item.materialSkus" filterable multiple allow-create
                           placeholder="请输入选择/输入仓库SKU" clearable style="width: 100%"
                           @change="handleMaterialSkuChange(index)" @clear="handleClear2(index)"
                           :disabled="isDisabled || isEdit">
                  <el-option v-for="sku in item.skuOptions" :key="sku" :label="sku" :value="sku"/>
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="Account" :prop="`azClaimInfoList.${index}.account`">
                <el-select v-model="item.account" filterable allow-create
                           placeholder="请输入选择/输入平台Account" clearable style="width: 100%"
                           :disabled="isDisabled || isEdit">
                  <el-option v-for="account in azAccounts" :key="account" :label="account" :value="account"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="下单日期" :prop="`azClaimInfoList.${index}.orderDate`">
                <el-date-picker
                    v-model="item.orderDate"
                    type="Date"
                    placeholder="请选择下单日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    style="width: 100%" :disabled="isDisabled"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Claim Received" :prop="`azClaimInfoList.${index}.claimReceived`">
                <el-date-picker
                    v-model="item.claimReceived"
                    type="date"
                    placeholder="请选择Claim Received" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    style="width: 100%" :disabled="isDisabled"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="Type" :prop="`azClaimInfoList.${index}.type`">
                <el-select v-model="item.type" filterable placeholder="请选择Type" style="width: 100%"
                           :disabled="isDisabled">
                  <el-option v-for="c in claimTypes" :key="c.value" :label="c.label" :value="c.value"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Claim Status" :prop="`azClaimInfoList.${index}.claimStatus`">
                <el-select v-model="item.claimStatus" filterable placeholder="请选择Claim Status" style="width: 100%"
                           :disabled="isDisabled" @change="changeClaimStatus(index, item.claimStatus)">
                  <el-option v-for="c in claimStatuses" :key="c.value" :label="c.label" :value="c.value"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Statement" :prop="`azClaimInfoList.${index}.statement`">
                <el-input v-model="item.statement" placeholder="请输入Statement" type="textarea" :autosize="{ minRows: 2,
              maxRows: 4 }" clearable style="width:100%" :disabled="isDisabled"/>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="Granted Date" :prop="`azClaimInfoList.${index}.grantedDate`">
                <el-date-picker
                    v-model="item.grantedDate"
                    type="date"
                    placeholder="请选择Granted Date" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    style="width: 100%" :disabled="isDisabled"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Defect Counted" :prop="`azClaimInfoList.${index}.defectCounted`">
                <el-select v-model="item.defectCounted" placeholder="请选择Defect Counted" style="width: 100%"
                           :disabled="isDisabled" clearable>
                  <el-option label="Yes" value="Yes"/>
                  <el-option label="No" value="No"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Appeal Deadline" :prop="`azClaimInfoList.${index}.appealDeadline`">
                <el-date-picker
                    v-model="item.appealDeadline"
                    type="date"
                    placeholder="请选择Appeal Deadline" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    style="width: 100%" :disabled="isDisabled"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="Appeal or Not" :prop="`azClaimInfoList.${index}.appealStatus`">
                <el-select v-model="item.appealStatus" placeholder="请选择Appeal or Not" style="width: 100%"
                           :disabled="isDisabled" clearable>
                  <el-option label="Yes" value="Yes"/>
                  <el-option label="No" value="No"/>
                  <el-option label="No need" value="No need"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="优先级" :prop="`azClaimInfoList.${index}.priority`">
                <el-select v-model="item.priority" placeholder="请选择优先级" style="width: 100%"
                           :disabled="isDisabled">
                  <el-option label="高" value="高"/>
                  <el-option label="中" value="中"/>
                  <el-option label="低" value="低"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="Remark" :prop="`azClaimInfoList.${index}.remark`">
                <el-input v-model="item.remark" placeholder="请输入remark" type="textarea" :autosize="{ minRows: 2,
              maxRows: 4 }" clearable style="width:100%" :disabled="isDisabled"/>
              </el-form-item>
            </el-col>
          </el-row>
        </el-col>
        <!--        <el-col :span="2" v-if="!(isEdit || isDisabled)">-->
        <!--          <el-form-item>-->
        <!--            <el-button type="success" @click="addRow(index)">-->
        <!--              <el-icon>-->
        <!--                <Plus/>-->
        <!--              </el-icon>-->
        <!--            </el-button>-->
        <!--            <el-button type="danger" v-if="azClaimInfoList.length > 1"-->
        <!--                       @click="deleteRow(index)">-->
        <!--              <el-icon>-->
        <!--                <Minus/>-->
        <!--              </el-icon>-->
        <!--            </el-button>-->
        <!--          </el-form-item>-->
        <!--        </el-col>-->
      </el-row>
      <div v-if="relationVisible && showRelated">
        <h3>关联订单</h3>
        <el-row :gutter="20" v-for="item in relationWorkOrders" :key="item.id" style="border: #fafafa 1px solid;
    background-color: #fafafa; margin-top: 10px; margin-bottom: 10px; padding-top: 10px;">
          <el-col :span="2">
            <el-radio v-model="selectedWorkOrderId" :label="item.id"/>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单号">
              <el-input disabled v-model="item.orderId"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库SKU">
              <el-input disabled v-model="item.materialSku"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="归属">
              <el-input disabled v-model="item.buyerId"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="处理方式">
              <el-input disabled v-model="item.handleTypeName"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="投诉类型（一）">
              <el-input disabled v-model="item.complaintType"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="投诉类型（二）">
              <el-input disabled v-model="item.problemType"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="问题描述">
              <el-input type="textarea" disabled v-model="item.problemDesc"/>
            </el-form-item>
          </el-col>
        </el-row>
      </div>
    </el-form>
  </div>
</template>

<script setup>
import {computed, onMounted, onUnmounted, reactive, ref, toRefs, watch} from "vue";
import {getNotRelatedWorkerOrder, getOrderIdItem} from "@/api/amazon/order/workOrder";
import {getWarehouseSkuList, checkClaimRecords, getDicTypes} from "@/api/amazon/order/azClaimRecord";
import {ElMessage} from "element-plus";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";

const emit = defineEmits(['changeClaimStatus']);

const validateAppealDeadline = (rule, value, callback) => {
  const index = rule.field.match(/azClaimInfoList\.(\d+)\.appealDeadline/)?.[1];
  if (index !== undefined && state.azClaimInfoList[index]?.grantedDate && !value) {
    callback(new Error('Granted Date 有值时，Appeal Deadline 必选'));
  } else {
    callback();
  }
}

const defaultClaimRowRules = {
  orderId: [{required: true, message: '请选择订单号', trigger: 'change'}],
  platformSku: [{required: true, message: '请选择平台SKU', trigger: 'change'}],
  materialSkus: [{required: true, message: '请选择仓库SKU', trigger: 'change'}],
  account: [{required: true, message: '请输入Account', trigger: 'blur'}],
  type: [{required: true, message: '请选择Type', trigger: 'change'}],
  statement: [{required: true, message: '请输入statement', trigger: 'blur'}],
  claimStatus: [{required: true, message: '请选择Claim Status', trigger: 'change'}],
  orderDate: [{required: true, message: '请选择下单日期', trigger: 'change'}],
  claimReceived: [{required: true, message: '请选择Claim Received日期', trigger: 'change'}],
  appealDeadline: [{validator: validateAppealDeadline, trigger: 'change'}],
}

const props = defineProps({
  orderIdProp: {
    type: String,
    default: null
  },
  isEdit: {
    default: false
  },
  isDisabled: false,
  showAlert: false,
  showRelated: false,
})

const state = reactive({
  claimInfo: {
    orderId: '',
    platformSku: '',
    materialSkus: [],
    account: '',
    type: '',
    statement: '',
    claimStatus: null,
    orderDate: '',
    claimReceived: '',
    grantedDate: '',
    appealStatus: '',
    appealDeadline: '',
    defectCounted: '',
    priority: '中',
    remark: '',
    platformSkuList: [],
    skuOptions: [],
  },
  azClaimInfoList: [],
  loading: false,
  orderList: [],
  materialSkuList: [],
  claimStatuses: [],
  claimTypes: [],
  azAccounts: [],
  selectedWorkOrderId: '',
  relationVisible: false,
  relationWorkOrders: [],
})

const {
  azClaimInfoList,
  loading,
  orderList,
  claimStatuses,
  claimTypes,
  azAccounts,
  selectedWorkOrderId,
  relationVisible,
  relationWorkOrders,
} = toRefs(state);

const claimFormRef = ref();

const formModel = state;

const claimFormRules = computed(() => ({
  azClaimInfoList: state.azClaimInfoList.map(() => ({...defaultClaimRowRules}))
}));

const disabledDate = (time) => {
  return time.getTime() > Date.now()
}

onMounted(() => {
  fetchTypes()
  fetchClaimStatuses()
  initClaimInfoList()
})

onUnmounted(() => {
  state.azClaimInfoList = []
  state.materialSkuList = []
})

watch(() => props.orderIdProp, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    resetClaimInfoList()
  }
})

function initClaimInfoList() {
  if (state.azClaimInfoList.length === 0) {
    state.azClaimInfoList.push({...state.claimInfo})
    if (props.orderIdProp && props.orderIdProp !== "") {
      state.azClaimInfoList.forEach(item => {
        item.orderId = props.orderIdProp
        fetchWarehouseSkuList(item)
      })
    }
  }
}

async function fetchTypes() {
  getDicTypes('A_Z_CLAIM_TYPE').then(res => {
    state.claimTypes = res.data || []
  })
}

async function fetchClaimStatuses() {
  getDicTypes('A_Z_CLAIM_STATUS').then(res => {
    state.claimStatuses = res.data || []
  })
}

function fetchOrderList(query) {
  if (query && query !== '') {
    state.loading = true;
    state.orderList = []
    getOrderIdItem(query).then(res => {
      if (res.data.length > 0) {
        const set = new Set(res.data.map(item => item.orderId))
        state.orderList = [...set]
      }
      state.loading = false;
    })
  }
}

function handleOrderNumChange(idx) {
  handleClear(idx)
  if (state.azClaimInfoList[idx].orderId !== '') {
    fetchWarehouseSkuList(state.azClaimInfoList[idx])
    fetchNotRelatedOrder(state.azClaimInfoList[idx].orderId)
  }
}

function handlePlatformSkuChange(idx) {
  handleClear1(idx)
  if (state.azClaimInfoList[idx].platformSku) {
    extracted(state.azClaimInfoList[idx])
  }
}

function handleMaterialSkuChange(idx) {
  const mSkus = state.azClaimInfoList[idx].materialSkus
  if (mSkus.length > 0) {
    state.azClaimInfoList[idx].materialSku = mSkus.join(',')
  }
}

function changeClaimStatus(idx, status) {
  emit('changeClaimStatus', idx, status)
}

function fetchCheckClaimRecords(orderId, sku) {
  if (props.showAlert && orderId && sku) {
    checkClaimRecords(orderId, sku).then(res => {
      if (res.data > 0) {
        ElMessage.error('当前订单和平台SKU已存在索赔记录')
      }
    })
  }
}

function handleClear(idx) {
  state.azClaimInfoList[idx].platformSkuList = []
  state.azClaimInfoList[idx].platformSku = ''
  state.azClaimInfoList[idx].account = ''
  handleClear1(idx)
}

function handleClear1(idx) {
  state.azClaimInfoList[idx].skuOptions = []
  state.azClaimInfoList[idx].materialSkus = []
  handleClear2(idx)
}

function handleClear2(idx) {
  state.azClaimInfoList[idx].materialSku = ''
}

function fetchWarehouseSkuList(item) {
  if (!item.orderId)
    return

  getWarehouseSkuList(item.orderId).then(res => {
    if (res.data.length > 0) {
      item.materialSkuList = res.data
      item.orderDate = res.data[0].orderDate.substring(0, 10)
      const skuSet = new Set(res.data.map(item => item.platformSku));
      item.platformSkuList = [...skuSet]
      if (item.platformSkuList.length === 1) {
        item.platformSku = item.platformSkuList[0]
      }
      extracted(item);
    }
  })
}

function extracted(item) {
  if (item.platformSku) {
    fetchCheckClaimRecords(item.orderId, item.platformSku)
    const orderItem = item.materialSkuList.filter(r => r.platformSku === item.platformSku)[0]
    item.account = orderItem.account
  }
  const mSkuSet = new Set(item.materialSkuList.filter(i => i.platformSku === item.platformSku).map(i => i.materialSku));
  item.skuOptions = [...mSkuSet]
  if (item.skuOptions.length === 1) {
    item.materialSkus = [...mSkuSet]
    item.materialSku = [...mSkuSet].join(',')
  }
}

function addRow(index) {
  let newClaimInfo = {...state.claimInfo}
  newClaimInfo.orderId = state.azClaimInfoList[0].orderId
  newClaimInfo.materialSkuList = state.azClaimInfoList[0].materialSkuList
  newClaimInfo.platformSkuList = state.azClaimInfoList[0].platformSkuList
  state.azClaimInfoList.splice(index + 1, 0, newClaimInfo)
}

function deleteRow(index) {
  state.azClaimInfoList.splice(index, 1)
}

function initWithClaimInfoList(azClaimInfoList) {
  state.azClaimInfoList = [...azClaimInfoList]
  state.azClaimInfoList.forEach(item => {
    if (item.orderId) {
      getWarehouseSkuList(item.orderId).then(res => {
        if (res.data.length > 0) {
          item.materialSkuList = res.data
          const skuSet = new Set(res.data.map(item => item.platformSku));
          item.platformSkuList = [...skuSet]
          if (item.platformSku) {
            const mSkuSet = new Set(item.materialSkuList.filter(i => i.platformSku === item.platformSku).map(i => i.materialSku));
            item.skuOptions = [...mSkuSet]
          }
        }
      })
    }
  })
}

function resetClaimInfoList() {
  state.azClaimInfoList = []
  state.selectedWorkOrderId = ''
  state.relationVisible = false
  state.relationWorkOrders = []
  initClaimInfoList()
}

async function validate() {
  if (!claimFormRef.value) return Promise.resolve(true);
  return claimFormRef.value.validate();
}

function fetchNotRelatedOrder(orderId) {
  getNotRelatedWorkerOrder(orderId).then(res => {
    if (res.code === '201' && res.data.length > 0) {
      state.relationWorkOrders = res.data
      state.relationVisible = true
      if (res.data.length === 1) {
        state.selectedWorkOrderId = res.data[0].id
      }
    } else {
      ElMessage.warning("当前没有可以关联的工单")
    }
  })
}

defineExpose({
  state,
  validate,
  initWithClaimInfoList,
  resetClaimInfoList,
  fetchNotRelatedOrder,
})
</script>

<style scoped>

</style>