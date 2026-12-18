<template>
  <div class="accessories-edit">
    <GlobalTable :tableData="tableData" :nopage="true">
      <template #field>
        <el-table-column label="配件SKU/名称" prop="aSku">
          <template #header>
            <span>配件SKU/名称<span style="color: red; margin-left: 2px;">*</span></span>
            <el-tooltip
                content="若无单独配件SKU，请填写中文名称，例”靠背”/“Part #16”"
                placement="top"
                effect="dark"
            >
              <el-icon style="margin-left: 4px; cursor: help;">
                <QuestionFilled/>
              </el-icon>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-input :disabled="isDetail" v-model="scope.row.accessoriesSku" placeholder="请输入配件SKU"
                      @change="handleApprove"/>
          </template>
        </el-table-column>
        <el-table-column label="数量" prop="aQuantity">
          <template #default="scope">
            <el-input-number :disabled="isDetail" v-model="scope.row.accessoriesQuantity" placeholder="请输入数量"
                             style="width: 100%"/>
          </template>
        </el-table-column>
        <el-table-column v-if="!isPurchase" label="配件来源" prop="accessoriesSource">
          <template #header>
            <span>配件来源<span style="color: red; margin-left: 2px;">*</span></span>
            <el-tooltip
                content="有单独配件SKU请选“单件”"
                placement="top"
                effect="dark"
            >
              <el-icon style="margin-left: 4px; cursor: help;">
                <QuestionFilled/>
              </el-icon>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-select :disabled="isDetail" v-model="scope.row.accessoriesSource" placeholder="请选择配件来源"
                       style="width: 100%"
                       @change="handleApprove">
              <el-option
                  v-for="item in accSourceOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column v-if="!isPurchase" label="配件仓库" prop="accessoriesWarehouse">
          <template #default="scope">
            <el-select :disabled="isDetail" v-model="scope.row.accessoriesWarehouse" filterable
                       placeholder="请选择配件仓库" style="width: 100%">
              <el-option
                  v-for="item in warehouseList"
                  :key="item"
                  :label="item"
                  :value="item"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column v-if="!isPurchase" label="配件发货状态" prop="accessoriesStatus">
          <template #header>
            <span>配件发货状态<span style="color: red; margin-left: 2px;">*</span></span>
            <el-tooltip
                content="需要等工厂安排配件/在途请选“暂时无货”"
                placement="top"
                effect="dark"
            >
              <el-icon style="margin-left: 4px; cursor: help;">
                <QuestionFilled/>
              </el-icon>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-select :disabled="isDetail" v-model="scope.row.accessoriesStatus" placeholder="请选择配件发货状态"
                       style="width: 100%">
              <el-option
                  v-for="item in accStatusOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column v-if="!isPurchase" label="仓库单号" prop="shippingNum">
          <template #header>
            <span>仓库单号</span>
            <el-tooltip
                content="留给做配件单的同事填写"
                placement="top"
                effect="dark"
            >
              <el-icon style="margin-left: 4px; cursor: help;">
                <QuestionFilled/>
              </el-icon>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-input :disabled="isDetail" v-model="scope.row.accessoriesTrackingNum" placeholder="请输入仓库单号"
                      style="width: 100%"/>
          </template>
        </el-table-column>
        <el-table-column v-if="isPurchase" label="购买链接" prop="purchaseLink">
          <template #header>
            <span>购买链接<span style="color: red; margin-left: 2px;">*</span></span>
            <el-tooltip
                content="必填"
                placement="top"
                effect="dark"
            >
              <el-icon style="margin-left: 4px; cursor: help;">
                <QuestionFilled/>
              </el-icon>
            </el-tooltip>
          </template>
          <template #default="scope">
            <el-input :disabled="isDetail" v-model="scope.row.purchaseLink" placeholder="请输入购买链接"
                      style="width: 100%"/>
          </template>
        </el-table-column>
        <el-table-column width="110" v-if="!isDetail">
          <template #default="scope">
            <el-button type="success" size="small" @click="addRow(scope.$index)">
              <el-icon>
                <Plus/>
              </el-icon>
            </el-button>
            <el-button type="danger" size="small" v-if="tableData.records.length > 1"
                       @click="deleteRow(scope.$index)">
              <el-icon>
                <Minus/>
              </el-icon>
            </el-button>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>
</template>

<script setup>
import {onMounted, reactive, toRefs, watch} from "vue";
import {Minus, Plus, QuestionFilled, Tools,} from '@element-plus/icons-vue';
import {getAccessoriesWarehouse, getHandleType} from '@/api/amazon/order/workOrder.js';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";
import {ElMessage} from "element-plus";

const props = defineProps({
  country: "",
  isEdit: {
    default: false
  },
  isDetail: {
    default: false
  },
  isPurchase: {
    default: false
  },
  accList: {
    default: () => []
  }
})
const {isDetail} = toRefs(props);
const emit = defineEmits(['handleApprove']);
const state = reactive({
  tableData: {
    records: [],
    total: 0
  },
  accessoriesList: [],
  accessories: {
    accessoriesSku: '',
    accessoriesQuantity: 1,
    accessoriesSource: '',
    accessoriesWarehouse: '',
    accessoriesStatus: '1',
    accessoriesTrackingNum: '',
    purchaseLink: '',
  },
  warehouseList: [],
  accessoriesW: {},
  accSourceOptions: [],
  accStatusOptions: [],
  country: '',
})
const {
  tableData,
  warehouseList,
  accSourceOptions,
  accStatusOptions, country
} = toRefs(state);

onMounted(() => {
  initAccessoriesList()
  fetchWarehouseList()
  fetchAccessoriesSource()
  fetchAccessoriesShipment()
  // handleApprove()
})

watch(() => props.country, (newValue) => {
  if (state.accessoriesW.length === 0) {
    fetchWarehouseList()
  }
  if (newValue !== null) {
    const UK = ['UK', 'GB']
    const EU = ['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'];
    const country = UK.includes(newValue) ? 'UK' : EU.includes(newValue) ? 'EU' : newValue
    state.warehouseList = state.accessoriesW[country]
  }
})

// 在Accessories组件中添加watch监听
watch(() => props.accList, (newValue) => {
  if (newValue && newValue.length > 0) {
    state.accessoriesList = newValue;
    state.tableData.records = newValue;
    state.tableData.total = newValue.length;
  }
}, {deep: true})

function initAccessoriesList() {
  if (props.accList.length > 0) {
    state.accessoriesList = [...props.accList];
  } else if (state.accessoriesList.length === 0) {
    state.accessoriesList.push({...state.accessories});
  }
  state.tableData.records = state.accessoriesList
  state.tableData.total = state.accessoriesList.length
}

function addRow(index) {
  let newAccessories = {...state.accessories}
  newAccessories.accessoriesStatus = state.accStatusOptions[0].value
  state.accessoriesList.splice(index + 1, 0, newAccessories)
}

function deleteRow(index) {
  state.accessoriesList.splice(index, 1)
}

async function fetchWarehouseList() {
  getAccessoriesWarehouse().then(res => {
    Object.assign(state.accessoriesW, res.data);
    const tmp = state.country !== '' ? state.country : props.country
    if (tmp && tmp !== '') {
      const UK = ['UK', 'GB']
      const EU = ['AT', 'BE', 'BG', 'CY', 'CZ', 'DE', 'DK', 'EE', 'ES', 'FI', 'FR', 'GR', 'HR', 'HU', 'IE', 'IT', 'LT', 'LU', 'LV', 'MT', 'NL', 'PL', 'PT', 'RO', 'SE', 'SI', 'SK'];
      const country = UK.includes(tmp) ? 'UK' : EU.includes(tmp) ? 'EU' : tmp
      state.warehouseList = state.accessoriesW[country]
    } else {
      state.warehouseList = [...new Set(Object.values(res.data).flat())]
    }
  })
}

async function fetchAccessoriesSource() {
  getHandleType("rma_accessories_source").then(res => {
    Object.assign(state.accSourceOptions, res.data);
  })
}

async function fetchAccessoriesShipment() {
  getHandleType("rma_accessories_shipment").then(res => {
    Object.assign(state.accStatusOptions, res.data);
    if (!props.isEdit) {
      state.accessoriesList.forEach(item => {
        item.accessoriesStatus = state.accStatusOptions[0].value
      })
    }
  })
}

function handleApprove() {
  emit('handleApprove')
}

function validateAccessoriesList() {
  const list = state.accessoriesList || []

  if (list.length === 0) {
    ElMessage.error('请至少添加一个配件')
    return false
  }

  for (let i = 0; i < list.length; i++) {
    const row = list[i]
    const rowNum = i + 1

    if (!row.accessoriesSku || !row.accessoriesSku.trim()) {
      ElMessage.error(`第 ${rowNum} 行：配件SKU/名称不能为空`)
      return false
    }

    if (!props.isPurchase && !row.accessoriesSource) {
      ElMessage.error(`第 ${rowNum} 行：请选择配件来源`)
      return false
    }

    if (!props.isPurchase && !row.accessoriesStatus) {
      ElMessage.error(`第 ${rowNum} 行：请选择配件发货状态`)
      return false
    }

    if (props.isPurchase && !row.purchaseLink) {
      ElMessage.error(`第 ${rowNum} 行：请填写购买链接`)
      return false
    }
  }

  return true
}


defineExpose({
  state,
  validateAccessoriesList
})
</script>

<style scoped>
.accessories-edit {
  overflow: visible;
}

.accessories-edit :deep(.el-table) {
  height: auto !important;
  min-height: 100%;
}

.accessories-edit :deep(.el-table__body-wrapper) {
  overflow: visible !important;
}
</style>
