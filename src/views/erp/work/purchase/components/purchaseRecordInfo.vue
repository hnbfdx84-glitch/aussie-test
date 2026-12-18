<template>
  <div class="return-edit">
    <el-form ref="purchaseFormRef" :model="formModel" :rules="defaultFormRules" class="return-form">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="平台订单号" prop="orderId">
            <template #label>
              <span>平台订单号</span>
              <el-tooltip
                  content="如是备件配件的情况，请在订单号输入:备件"
                  placement="top"
                  effect="dark"
              >
                <el-icon style="margin-left: 4px; cursor: help;">
                  <QuestionFilled/>
                </el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="formModel.orderId" filterable remote
                       :remote-method="fetchOrderList" allow-create
                       placeholder="请输入平台订单号并选择" clearable style="width: 92%"
                       @change="handleOrderNumChange" :loading="loading">
              <el-option v-for="order in orderList" :key="order" :label="order" :value="order"/>
            </el-select>
            <copy class="" @click.stop="CopyText(formModel.orderId)"
                  title='复制订单号'
                  theme="outline" size="14"
                  fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="仓库SKU" prop="materialSkus">
            <el-select v-model="formModel.materialSkus" filterable allow-create @change="handleMaterialSkuChange"
                       placeholder="请选择/输入仓库SKU" multiple clearable style="width: 100%" collapse-tags :max-tag-count="1"
                       collapse-tags-tooltip>
              <el-option v-for="sku in selectedMaterialSkuOptions" :key="sku" :label="sku" :value="sku"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="产品线" prop="lineName">
            <el-input v-model="formModel.lineName" placeholder="请输入产品线" style="width:100%"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="采购负责人" prop="purchaseManagerAccount">
            <el-select
                v-model="formModel.purchaseManagerAccount" placeholder="请选择采购负责人"
                style="width: 100%;" filterable clearable @change="handlePurchaseManagerChange">
              <el-option v-for="item in userOptions" :key="item.id" :label="item.account" :value="item.account"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="售后负责人" prop="afterSalesManagerAccount">
            <el-select
                v-model="formModel.afterSalesManagerAccount" placeholder="请选择售后负责人"
                style="width: 100%;" filterable clearable @change="handleAfterSaleManagerChange">
              <el-option v-for="item in userOptions" :key="item.id" :label="item.account" :value="item.account"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="客服处理人" prop="handlerAccount">
            <el-select v-model="formModel.handlerAccount" filterable @change="handlerAccountChange"
                       placeholder="请选择客服处理人" clearable style="width: 100%"
            >
              <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.account"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="登记日期" prop="registrationTime">
            <el-date-picker
                v-model="formModel.registrationTime"
                type="date"
                placeholder="请选择登记日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                :clearable="false"
                style="width: 100%"/>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="配件内容&数量" prop="detail">
            <el-input type="textarea" v-model="formModel.detail" placeholder="请输入配件内容&数量" clearable style="width:100%"
                      :autosize="{ minRows: 2, maxRows: 4 }" show-word-limit maxlength="100"/>
          </el-form-item>
        </el-col>
        <el-col :span="24" v-for="(item, index) in formModel.accessoriesInfoList" :key="index">
          <div class="accessories-info-row">
            <el-form-item label="配件SKU" :prop="`accessoriesInfoList.${index}.accessoriesSku`" class="accessories-sku-item">
              <el-input v-model="item.accessoriesSku" placeholder="请输入配件SKU" clearable style="width:100%"
                        :disabled="isServiceUser"/>
            </el-form-item>
            <el-form-item label="配件数量" :prop="`accessoriesInfoList.${index}.qty`" class="accessories-qty-item">
              <el-input-number v-model="item.qty" placeholder="请输入配件数量" style="width:100%" :min="1" :step="1"
                               :precision="0" :disabled="isServiceUser"/>
            </el-form-item>
            <div class="accessories-ops">
              <el-button type="success" size="small" @click="addAccessoriesRow(index)" :disabled="isServiceUser">
                <el-icon>
                  <Plus/>
                </el-icon>
              </el-button>
              <el-button type="danger" size="small" v-if="formModel.accessoriesInfoList.length > 1"
                         @click="removeAccessoriesRow(index)">
                <el-icon>
                  <Minus/>
                </el-icon>
              </el-button>
            </div>
          </div>
        </el-col>
        <el-col :span="8">
          <el-form-item label="配件批次号" prop="accessoriesBatchNo">
            <el-input v-model="formModel.accessoriesBatchNo" placeholder="请输入配件批次号" clearable style="width:100%"
                      :disabled="isServiceUser" @blur="handleAccessoriesBatchNoBlur"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="选仓订单号" prop="orderNo">
            <el-input v-model="formModel.selectionOrderNo" placeholder="请输入选仓订单号" clearable style="width:100%"
                      :disabled="isServiceUser"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="配件入库仓库" prop="warehouse">
            <el-select v-model="formModel.warehouse" filterable
                       placeholder="请选择配件入库仓库" clearable style="width: 100%" :disabled="isServiceUser"
            >
              <el-option v-for="m in warehouseOptions" :key="m" :label="m" :value="m"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="配件ETA日期" prop="etaDate">
            <el-date-picker
                v-model="formModel.etaDate"
                type="date"
                placeholder="请选择配件ETA日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :disabled="isServiceUser"
                style="width: 100%"/>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="配件状态" prop="status">
            <el-select v-model="formModel.status" filterable
                       placeholder="请选择配件状态" style="width: 100%"
            >
              <el-option
                  v-for="m in statusOptions"
                  :key="m.value"
                  :label="m.label"
                  :value="m.value"
                  :disabled="isStatusOptionDisabled(m.value)"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="其他备注" prop="remark">
            <el-input v-if="formModel.status === '2'" type="textarea" v-model="formModel.remark" placeholder="请输入配件批次ETA"
                      clearable
                      style="width:100%" :autosize="{ minRows: 2, maxRows: 4 }" show-word-limit maxlength="100"/>
            <el-input v-else-if="formModel.status === '4'" type="textarea" v-model="formModel.remark"
                      placeholder="如有预计ETA：xx天内可送仓，预计xx日到仓；
如ETA暂时未定：已通知工厂安排配件， ETA暂时待定" clearable style="width:100%"
                      :autosize="{ minRows: 2, maxRows: 4 }" show-word-limit maxlength="100"/>
            <el-input v-else type="textarea" v-model="formModel.remark" placeholder="请输入备注" clearable
                      style="width:100%" :autosize="{ minRows: 2, maxRows: 4 }" show-word-limit maxlength="100"/>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import {computed, onMounted, reactive, ref, toRefs} from "vue";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {getWarehouse, getStatus, getUsers, getChooseWarehouseOrder} from "@/api/amazon/order/purchaseTicket.js";
import {getLineInfo, getOrderIdItem, getOrderInfo, getServiceUser} from "@/api/amazon/order/workOrder.js";
import {formatDay} from "@/utils/formatDates.js";
import {Minus, Plus, QuestionFilled} from "@element-plus/icons-vue";
import {ElMessageBox} from "element-plus";

/** 取消：仅客服可选 */
const STATUS_CANCEL = '3';
/** 无需安排：仅非客服可选 */
const STATUS_NO_NEED = '5';

const emit = defineEmits(['handleClose']);
const emptyForm = () => ({
  id: null,
  orderId: "",
  materialSku: "",
  materialSkus: [],
  lineId: "",
  lineName: "",
  purchaseManagerId: "",
  purchaseManagerAccount: "",
  afterSalesManagerId: "",
  afterSalesManagerAccount: "",
  detail: "",
  serviceManagerId: "",
  handlerAccount: "",
  registrationTime: formatDay(new Date()),
  accessoriesInfoList: [createAccessoriesInfo()],
  accessoriesBatchNo: "",
  selectionOrderNo: "",
  warehouse: "",
  status: "1",
  etaDate: "",
});

function createAccessoriesInfo() {
  return {accessoriesSku: "", qty: 1};
}

const purchaseFormRef = ref();
/** 全部行的必填规则 */
const defaultFormRules = {
  orderId: [{required: true, message: '请选择平台订单号', trigger: 'change'}],
  materialSkus: [{required: true, message: '请选择仓库SKU', trigger: 'change'}],
  lineName: [{required: true, message: '请输入产品线', trigger: 'blur'}],
  purchaseManagerAccount: [{required: true, message: '请输入采购负责人', trigger: 'blur'}],
  afterSalesManagerAccount: [{required: true, message: '请输入售后负责人', trigger: 'blur'}],
  detail: [{required: true, message: '请输入配件内容&数量', trigger: 'blur'}],
  // handlerAccount: [{required: true, message: '请选择客服处理人', trigger: 'change'}],
};

let state = reactive({
  loading: false,
  orderList: [],
  orderListRes: [],
  selectedMaterialSkuOptions: [],
  serviceUserOptions: [],
  warehouseOptions: [],
  statusOptions: [],
  userOptions: [],
  formModel: emptyForm(),
});

let {
  loading, orderList, selectedMaterialSkuOptions, serviceUserOptions, warehouseOptions, userOptions, statusOptions, formModel,
} = toRefs(state);

/** 本地缓存 x-id 是否在客服列表中 */
const isServiceUser = computed(() => {
  const xid = localStorage.getItem('x-id');
  if (!xid || !state.serviceUserOptions?.length) {
    return false;
  }
  return state.serviceUserOptions.some(item => String(item.id) === String(xid));
});

function isStatusOptionDisabled(value) {
  const status = String(value);
  if (status === STATUS_CANCEL) {
    return !isServiceUser.value;
  }
  if (status === STATUS_NO_NEED) {
    return isServiceUser.value;
  }
  return false;
}

// 弹窗 destroy-on-close，挂载时行列表必为空，直接重置为一条空行
onMounted(() => {
  fetchUsers()
  fetchServiceUsers()
  fetchWarehouse()
  fetchStatus()
});

async function fetchUsers() {
  getUsers().then(res => {
    state.userOptions = res.data || [];
  });
}

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
    if (state.formModel.id === null) { //新增自动设置处理人
      state.formModel.serviceManagerId = state.serviceUserOptions.find(item => item.isDefault === '1')?.id || ''
      state.formModel.handlerAccount = state.serviceUserOptions.find(item => item.isDefault === '1')?.account || ''
    }
  })
}

async function fetchWarehouse() {
  getWarehouse().then(res => {
    state.warehouseOptions = res.data || [];
  });
}

async function fetchStatus() {
  getStatus().then(res => {
    state.statusOptions = res.data || [];
  });
}

function cleanForm1() {
  state.formModel.materialSku = ''
  state.formModel.materialSkus = []
  cleanForm2()
}

function cleanForm2() {
  state.formModel.lineId = ''
  state.formModel.lineName = ''
  state.formModel.purchaseManagerId = ''
  state.formModel.purchaseManagerAccount = ''
  state.formModel.afterSalesManagerId = ''
  state.formModel.afterSalesManagerAccount = ''
}

function fetchOrderList(query) {
  if (query && query !== '') {
    state.loading = true;
    state.orderList = []
    state.orderListRes = []
    getOrderIdItem(query.trim()).then(res => {
      Object.assign(state.orderListRes, res.data);
      let skuSet = new Set(state.orderListRes.map(item => item.orderId));
      state.orderList = [...skuSet];
      state.loading = false;
    })
  }
}

function handleOrderNumChange() {
  cleanForm1()
  fetchOrderInfo()
}

function fetchOrderInfo() {
  if (state.formModel.orderId && state.formModel.orderId !== '') {
    const resource = state.orderListRes.find(item => item.orderId === state.formModel.orderId)?.resource
    getOrderInfo(state.formModel.orderId, resource).then(res => {
      if (res.data && res.data.length > 0) {
        const skuSet = new Set(res.data.map(item => item.materialSku))
        state.selectedMaterialSkuOptions = [...skuSet]
        if (state.selectedMaterialSkuOptions.length === 1) {
          state.formModel.materialSku = state.selectedMaterialSkuOptions[0]
          handleMaterialSkuChange()
        }
      }
    })
  }
}

function handleMaterialSkuChange() {
  cleanForm2()
  if (state.formModel.materialSkus.length) {
    state.formModel.materialSku = state.formModel.materialSkus.join(',')
    getLineInfo(state.formModel.materialSkus[0]).then(res => {
      if (res.data && res.data.length > 0) {
        state.formModel.lineId = res.data[0].productLineId;
        state.formModel.lineName = res.data[0].lineName;
        state.formModel.purchaseManagerId = res.data[0].ownerId;
        state.formModel.purchaseManagerAccount = res.data[0].ownerName;
        state.formModel.afterSalesManagerId = res.data[0].afterSalesManagerId;
        state.formModel.afterSalesManagerAccount = res.data[0].afterSalesManagerName;
      }
    })
  } else {
    state.formModel.materialSku = ''
  }
}

function handlePurchaseManagerChange() {
  state.formModel.purchaseManagerId = state.userOptions.find(item => item.account === state.formModel.purchaseManagerAccount)?.id
      || ''
}

function handleAfterSaleManagerChange() {
  state.formModel.afterSalesManagerId = state.userOptions.find(item => item.account ===
          state.formModel.afterSalesManagerAccount)?.id
      || ''
}

function handlerAccountChange() {
  state.formModel.handlerId = state.serviceUserOptions.find(item => item.account === state.formModel.handlerAccount)?.id
      || ''
}


function addAccessoriesRow(index) {
  state.formModel.accessoriesInfoList.splice(index + 1, 0, createAccessoriesInfo());
}

function removeAccessoriesRow(index) {
  if (state.formModel.accessoriesInfoList.length <= 1) {
    return;
  }
  state.formModel.accessoriesInfoList.splice(index, 1);
}

function normalizeText(value) {
  return value == null ? '' : String(value).trim();
}

function normalizeEtaDate(value) {
  if (!value) {
    return '';
  }
  return formatDay(value);
}

async function handleAccessoriesBatchNoBlur() {
  if (isServiceUser.value) {
    return;
  }
  const batchNo = normalizeText(state.formModel.accessoriesBatchNo);
  if (!batchNo) {
    return;
  }
  try {
    const res = await getChooseWarehouseOrder(batchNo);
    const order = res?.data;
    if (!order) {
      return;
    }
    const remote = {
      selectionOrderNo: normalizeText(order.contractOrderNo),
      warehouse: normalizeText(order.warehouseName),
      etaDate: normalizeEtaDate(order.etaDate),
    };
    const fillFields = [];
    const conflictFields = [];
    const fieldDefs = [
      {key: 'selectionOrderNo', label: '选仓订单号'},
      {key: 'warehouse', label: '配件入库仓库'},
      {key: 'etaDate', label: '配件ETA日期'},
    ];
    fieldDefs.forEach(({key, label}) => {
      const remoteValue = remote[key];
      if (!remoteValue) {
        return;
      }
      const currentValue = key === 'etaDate'
          ? normalizeEtaDate(state.formModel[key])
          : normalizeText(state.formModel[key]);
      if (!currentValue) {
        fillFields.push(key);
      } else if (currentValue !== remoteValue) {
        conflictFields.push({key, label, currentValue, remoteValue});
      }
    });
    fillFields.forEach((key) => {
      state.formModel[key] = remote[key];
    });
    if (!conflictFields.length) {
      return;
    }
    const detail = conflictFields
        .map(item => `${item.label}：当前【${item.currentValue}】→ 选仓【${item.remoteValue}】`)
        .join('<br/>');
    try {
      await ElMessageBox.confirm(
          `检测到以下字段与选仓信息不一致，是否覆盖？<br/><br/>${detail}`,
          '选仓信息覆盖确认',
          {
            dangerouslyUseHTMLString: true,
            confirmButtonText: '是',
            cancelButtonText: '否',
            type: 'warning',
          }
      );
      conflictFields.forEach(({key}) => {
        state.formModel[key] = remote[key];
      });
    } catch {
      // 用户取消覆盖
    }
  } catch (e) {
    // 接口失败时保持静默，避免打断录入
  }
}

function resetForm() {
  Object.assign(state.formModel, emptyForm());
}

function validate() {
  return purchaseFormRef.value.validate()
}

/** 弹窗回填时若只有 name/account、缺少 id，按仓库 SKU 补全产品线/负责人 id */
async function fillLineIdsIfMissing() {
  const needIds = !state.formModel.lineId
      || !state.formModel.purchaseManagerId
      || !state.formModel.afterSalesManagerId;
  if (!needIds || !state.formModel.materialSku) {
    return;
  }
  const res = await getLineInfo(state.formModel.materialSku);
  const info = res.data?.[0];
  if (!info) {
    return;
  }
  if (!state.formModel.lineId) {
    state.formModel.lineId = info.productLineId || '';
  }
  if (!state.formModel.lineName) {
    state.formModel.lineName = info.lineName || '';
  }
  if (!state.formModel.purchaseManagerId) {
    state.formModel.purchaseManagerId = info.ownerId || '';
  }
  if (!state.formModel.purchaseManagerAccount) {
    state.formModel.purchaseManagerAccount = info.ownerName || '';
  }
  if (!state.formModel.afterSalesManagerId) {
    state.formModel.afterSalesManagerId = info.afterSalesManagerId || '';
  }
  if (!state.formModel.afterSalesManagerAccount) {
    state.formModel.afterSalesManagerAccount = info.afterSalesManagerName || '';
  }
}

async function initWithPurchaseInfo(row) {
  // 浅拷贝顶层，避免和列表行/工单暂存对象共用引用；配件列表单独深拷贝
  const source = row ? {...row} : {};
  Object.assign(state.formModel, source)
  state.formModel.status = String(state.formModel.status)
  const accessoriesSource = source.accessoriesInfosList?.length
      ? source.accessoriesInfosList
      : (source.accessoriesInfoList?.length ? source.accessoriesInfoList : null);
  // 始终按来源重建，避免沿用上一次弹窗里的 accessoriesInfoList
  state.formModel.accessoriesInfoList = accessoriesSource
      ? accessoriesSource.map(item => ({...item}))
      : [createAccessoriesInfo()];
  if (state.formModel.materialSkus && state.formModel.materialSkus.length) {
    state.selectedMaterialSkuOptions = [...state.formModel.materialSkus]
  }
  await fillLineIdsIfMissing();
}

defineExpose({
  state,
  resetForm,
  validate,
  initWithPurchaseInfo,
});
</script>

<style scoped>
.accessories-info-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
}

.accessories-sku-item {
  flex: 1;
  min-width: 0;
}

.accessories-qty-item {
  width: 220px;
  flex-shrink: 0;
}

.accessories-ops {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-top: 4px;
  flex-shrink: 0;
}

.return-attachments {
  width: 100%;
}

.historical-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.historical-attachment {
  width: 96px;
  text-align: center;
}

.historical-attachment-image {
  display: block;
  width: 80px;
  height: 80px;
  margin: 0 auto 4px;
  border-radius: 4px;
  object-fit: cover;
  cursor: pointer;
}

:deep(.historical-attachment-image .el-image__inner) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.historical-attachment-missing {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin: 0 auto 4px;
  padding: 4px;
  color: #909399;
  font-size: 12px;
  text-align: center;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
}

/* 自定义图片卡片模式上传组件的布局 */
:deep(.el-upload--picture-card) {
  width: auto;
  height: auto;
  min-width: 100px;
  line-height: normal;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
}

:deep(.el-upload-list--picture-card) {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}
</style>
