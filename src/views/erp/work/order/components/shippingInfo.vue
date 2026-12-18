<template>
  <div class="shipping-edit" style="width: 100%">
    <el-row v-for="(item, index) in shippingInfoList" :key="index" :gutter="20" style="margin-bottom: 10px">
      <el-col :span="22">
        <div style="display: flex; gap: 20px;">
          <el-input v-model="item.shippingNum" placeholder="请输入退件/补发等跟踪号或配件柜号（多个单号请按+添加多条）"
                    autosize clearable
                    style="width: 30%"/>
          <el-select v-model="item.carrierCode" filterable allow-create remote clearable
                     placeholder="请输入/选择承运商" style="width: 30%">
            <el-option v-for="w in shippingCodes" :key="w.key" :label="w.key" :value="w.value"/>
          </el-select>
          <el-select v-model="item.warehouse" clearable filterable
                     placeholder="请选择退件仓库" style="width: 30%"
                     @change="handleWarehouseChange(index, $event)">
            <el-option v-for="warehouse in warehouseConfigs" :key="warehouse.warehouse"
                       :label="warehouse.warehouse" :value="warehouse.warehouse"/>
          </el-select>
        </div>
      </el-col>
      <el-col :span="2">
        <el-form-item>
          <el-button type="success" @click="addRow(index)">
            <el-icon>
              <Plus/>
            </el-icon>
          </el-button>
          <el-button type="danger" v-if="shippingInfoList.length > 1"
                     @click="deleteRow(index)">
            <el-icon>
              <Minus/>
            </el-icon>
          </el-button>
        </el-form-item>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import {onMounted, onUnmounted, reactive, toRefs} from "vue";
import {Minus, Plus} from "@element-plus/icons-vue";
import {
  get718LogisticsCode,
} from "@/api/amazon/order/workOrder.js";
import {getReturnWarehouseConfig} from '@/api/amazon/order/workOrder.js';

const shippingInfo = {
  shippingNum: '',
  carrierCode: '',
  warehouse: '',
  country: '',
  zipcode: ''
}

const state = reactive({
  searchLoading: false,
  shippingInfoList: [],
  shippingCodes: [],
  warehouseConfigs: []
})

const {
  searchLoading,
  shippingInfoList,
  shippingCodes,
  warehouseConfigs,
} = toRefs(state);

onMounted(() => {
  loadWarehouseConfigs()
  initShippingInfoList()
  getShippingCodes()
})

onUnmounted(() => {
  state.shippingInfoList = []
  state.warehouseConfigs = []
})

function loadWarehouseConfigs() {
  getReturnWarehouseConfig().then(res => {
    state.warehouseConfigs = Array.isArray(res.data) ? res.data : []
  })
}

function initShippingInfoList() {
  if (state.shippingInfoList.length === 0) {
    state.shippingInfoList.push({...shippingInfo})
  }
}

function getShippingCodes() {
  get718LogisticsCode().then(res => {
    state.shippingCodes = [...res.data]
  })
}

function addRow(index) {
  state.shippingInfoList.splice(index + 1, 0, {...shippingInfo})
}

function deleteRow(index) {
  state.shippingInfoList.splice(index, 1)
}

function handleWarehouseChange(index, warehouse) {
  const item = state.shippingInfoList[index]
  if (!item) {
    return
  }
  const config = state.warehouseConfigs.find(item => item.warehouse === warehouse)
  item.country = config?.country || ''
  item.zipcode = config?.zipcode || ''
}

function initWithShippingInfoList(shippingNums, shippingNum) {
  if (shippingNums && shippingNums.length > 0) {
    state.shippingInfoList = shippingNums.map(item => ({
      shippingNum: item.shippingNum || '',
      carrierCode: item.carrierCode || '',
      warehouse: item.warehouse || '',
      country: item.country || '',
      zipcode: item.zipcode || ''
    }))
  } else if (shippingNum) {
    const shipNums = [...new Set(shippingNum.replace(/[,，\n\/]+/g, ' ').split(' '))]
    state.shippingInfoList = shipNums.map(s => ({
      shippingNum: s || '',
      carrierCode: '',
      warehouse: '',
      country: '',
      zipcode: ''
    }))
  }

  initShippingInfoList()
}

function resetShippingInfoList() {
  state.shippingInfoList = []
  initShippingInfoList()
}

defineExpose({
  state,
  initWithShippingInfoList,
  resetShippingInfoList,
  addRow,
  deleteRow,
  handleWarehouseChange,
})
</script>

<style scoped>

</style>