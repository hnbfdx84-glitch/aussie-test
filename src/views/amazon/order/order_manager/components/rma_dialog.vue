<template>
  <el-dialog
      title="RMA管理"
      v-model="dialogVisible"
      width="80%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      @close="handleClose"
  >
    <el-form :model="rmaForm" :rules="dynamicRules" ref="rmaFormRef" class="rma-work-order-form">
      <!-- 基本信息区域 -->
      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="订单信息" :icon="Document"/>
        </template>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="订单号">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.orderId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="平台SKU">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.sku" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库SKU" prop="materialSkus">
              <template #label>
                <span>仓库SKU</span>
                <el-tooltip
                    content="选择出现客诉问题的SKU，可多选"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.materialSkus" multiple placeholder="请选择仓库SKU"
                         @change="handleMaterialSkuChange"
                         style="width: 100%">
                <el-option
                    v-for="item in skuOptions"
                    :key="item"
                    :label="item"
                    :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="BuyerID" prop="thirdBuyerId">
              <template #label>
                <span>BuyerID</span>
                <el-tooltip
                    content="eBay平台填eBay ID，其他平台填买家名称"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rmaForm.thirdBuyerId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="归属" prop="buyerId">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.buyerId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="false">
            <el-form-item label="平台">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rowData.platform" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="国家">
              <template #label>
                <span>国家</span>
                <el-tooltip
                    content="发货SKU所属国家, 如仓库发货SKU开头是U-，则为英国"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="rmaForm.country" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="产品线">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.lineName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购负责人">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.ownerName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="采购主管">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.deptManagerName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="运营负责人">
              <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
              <el-input v-model="procurementOptions.operatorName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>

        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="RMA明细" :icon="Edit"/>
        </template>
        <el-row :gutter="20">
          <rma-handle-type-fields
              :form="rmaForm"
              :handle-types="handleTypes"
              :complaint-level1-options="complaintLevel1Options"
              :complaint-level2-options="complaintLevel2Options"/>
          <rma-problem-fields
              :form="rmaForm"
              :warehouse-options="warehouseOptions"
              :template-urls="templateUrls"
              warehouse-prop="warehouse"
              :warehouse-allow-create="false"
              qty-placeholder="问题产品数量"/>
          <rma-taking-fields :form="rmaForm" @approve="handleApprove"/>
          <rma-claim-switches
              v-model:az-claim-status="azClaimStatus"
              :form="rmaForm"
              :az-claim-visible="rowData.platform === 'AMAZON'"
              :safety-issue-lines="safetyIssueLines"
              :line-name="procurementOptions.lineName"
              @claim-change="handleClaimStatusChange"
              @az-claim-change="handleAZClaimStatusChange"
              @safe-change="handleSafeProblemStatusChange"/>
          <rma-refund-fields
              :form="rmaForm"
              :resend-order-options="resendOrderOptions"
              @approve="handleApprove"
              @resend-change="handleResendMaterialSkusChange"/>
          <el-col :span="24">
            <el-form-item label="上传附件" prop="attachments">
              <rma-attachment-field v-model="rmaForm.attachments"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card v-if="rmaForm.claimStatus" class="form-section-card">
        <template #header>
          <rma-section-header title="仓库索赔" :icon="Edit"/>
        </template>
        <claim-info ref="claimInfoRef" :country="rowData.country" :order-id-prop="rowData.orderId"/>
      </el-card>

      <el-card v-if="azClaimStatus" class="form-section-card">
        <template #header>
          <rma-section-header title="A-Z仓库索赔" :icon="Edit"/>
        </template>
        <az-claim-info ref="azClaimInfoRef" :order-id-prop="rowData.orderId"
                       @change-claim-status="changeAZClaimStatus"/>
      </el-card>

      <el-card v-if="rmaForm.handleType === '4' || rmaForm.handleType === '7'" class="form-section-card">
        <template #header>
          <rma-section-header :title="rmaForm.handleType === '4' ? '补发配件' : '购买配件'" :icon="Location"/>
        </template>
        <el-row :gutter="20">
          <el-col :span="24">
            <Accessories ref="accessoriesRef" :country="rmaForm.country"
                         :is-edit="false" :acc-list="accessoriesList" :is-purchase="rmaForm.handleType === '7'"
                         @handleApprove="handleApprove"/>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="地址" prop="address">
              <el-input v-model="rmaForm.address" placeholder="请输入地址 " style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="其他信息" :icon="Warning"/>
        </template>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="重发单号；退件/补发等跟踪号" prop="shippingNum">
              <template #label>
                <span>重发单号；退件/补发等跟踪号</span>
                <el-tooltip
                    content="如涉及包裏送达才能安排退款等情况，请填写包裹跟踪号；如涉及需要客人退货(含RTS)，或审核平台return等情况，请埴写退件跟踪号。"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <ShippingInfo ref="shippingInfoRef" style="padding-right: 20px"/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注" prop="reason">
              <el-input
                  v-model="rmaForm.reason"
                  type="textarea"
                  :autosize="{ minRows: 3, maxRows: 6 }"
                  placeholder="请输入备注（最多500字）"
                  maxlength="500"
                  show-word-limit
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="工单处理" :icon="Edit"/>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="工单状态" prop="statusOptions">
              <template #label>
                <span>工单状态</span>
                <el-tooltip
                    content="已完结的工单需手动更改状态为“已完成”"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.status" placeholder="请选择工单状态" style="width: 100%">
                <el-option
                    v-for="item in statusOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="工单优先级" prop="priorityOptions">
              <template #label>
                <span>工单优先级</span>
                <el-tooltip
                    content="紧急退款可改为“高”"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-select v-model="rmaForm.priority" placeholder="工单优先级" style="width: 100%">
                <el-option
                    v-for="item in priorityOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="处理人" prop="handlerId">
              <el-select
                  v-model="rmaForm.handlerId" placeholder="请选择处理人"
                  style="width: 100%;" filterable>
                <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="是否需要审核" prop="approveUserId">
              <el-radio-group v-model="rmaForm.approveStatus" @change="handleApproveStatusChange">
                <el-radio :label="0">否</el-radio>
                <el-radio :label="1">是</el-radio>
              </el-radio-group>
              <el-select v-if="rmaForm.approveStatus === 1" v-model="rmaForm.approveUserId" placeholder="请选择审核人"
                         style="width: 60%; margin-left: 10px;" filterable
                         clearable>
                <el-option v-for="item in approveUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
            type="primary"
            @click="addNewWorkOrder"
            :loading="loading"
        >
          保存
        </el-button>
      </span>
    </template>
  </el-dialog>
  <!-- 采购配件工单弹窗 -->
  <purchase-dialog v-model="purchaseDialogVisible" :initial-info="purchaseDialogDefaults"
                   @savePurchaseInfo="handlePurchaseInfoSave"/>
</template>

<script setup>
import {addWorkOrder, getLineInfo, getOrderInfo, getWarehouseSkuList} from '@/api/amazon/order/workOrder.js';
import {inject, nextTick, reactive, ref, toRefs, watch} from "vue";
import {Document, Location, Warning, Edit, QuestionFilled} from "@element-plus/icons-vue";
import {ElMessage} from "element-plus";
import Accessories from "@/views/erp/work/order/components/accessories.vue";
import ClaimInfo from "@/views/erp/work/order/components/claimInfo.vue";
import AzClaimInfo from "@/views/erp/work/claim/components/azClaimInfo.vue";
import ShippingInfo from "@/views/erp/work/order/components/shippingInfo.vue";
import PurchaseDialog from "@/views/erp/work/order/components/purchaseDialog.vue";
import RmaSectionHeader from "@/views/erp/work/order/components/rma/RmaSectionHeader.vue";
import RmaHandleTypeFields from "@/views/erp/work/order/components/rma/fields/RmaHandleTypeFields.vue";
import RmaProblemFields from "@/views/erp/work/order/components/rma/fields/RmaProblemFields.vue";
import RmaTakingFields from "@/views/erp/work/order/components/rma/fields/RmaTakingFields.vue";
import RmaClaimSwitches from "@/views/erp/work/order/components/rma/fields/RmaClaimSwitches.vue";
import RmaRefundFields from "@/views/erp/work/order/components/rma/fields/RmaRefundFields.vue";
import RmaAttachmentField from "@/views/erp/work/order/components/rma/RmaAttachmentField.vue";
import {
  createWorkOrderRules,
  useRmaWorkOrderOptions,
} from "@/views/erp/work/order/composables/useRmaWorkOrderForm.js";
import {buildWorkOrderParams, useRmaWorkOrderSubmit} from "@/views/erp/work/order/composables/useRmaWorkOrderSave.js";
import {useRmaPurchaseTicket} from "@/views/erp/work/order/composables/useRmaPurchaseTicket.js";
import {useRmaApprove, useRmaClaimLinkage} from "@/views/erp/work/order/composables/useRmaClaimAndApprove.js";

/**
 * RMA 工单 - 订单管理内的新增弹窗（amazon/order/order_manager）。
 *
 * 入口：订单列表行操作「工单」，rowData 为当前订单行，打开后直接新增一张工单。
 * 与 add / edit / copy / details 共用同一套 composables 与 rma 组件，本弹窗的差异：
 * - 订单号/平台SKU 都从 rowData 带出，不需要搜索下拉（校验走 variant: 'dialog'）
 * - A-Z 索赔列可见性按 rowData.platform === 'AMAZON' 判断（页面版按 A-Z 账号列表判断）
 * - 不接 useRmaFormChangeHandlers：处理方式变更用下方本页 watch，
 *   地址由订单行拼出、切处理方式先清空退款金额、不做 SKU 数量判断
 * - 配件行统一过滤掉空 accessoriesSku（accessoriesFilter）
 * - 提交走 addWorkOrder，成功后刷新工单列表/索赔列表并关闭弹窗
 *
 * 新增共性逻辑请优先放进 composables 或 components/rma，不要在 5 个入口里再复制一份。
 */
const emitter = inject('emitter');

const state = reactive({
  dialogVisible: false,
  rowData: {},
  procurementOptions: {
    ownerName: '',
    deptManagerName: '',
    operatorName: '',
    lineName: '',
    productLineId: '',
    importCountry: '',
    materialSku: '',
  },
  priorityOptions: [
    {"label": "高", "value": "1"},
    {"label": "中", "value": "2"},
    {"label": "低", "value": "3"},
  ],
  loading: false,
  rmaForm: {
    handleType: "",
    // 投诉相关字段
    complaintType: '',
    problemType: null,
    problemTypes: [],
    problemDesc: '',
    attachments: [],
    // 退款处理字段
    refundAmount: null,
    reShipmentAmount: null,
    sku: '',
    country: '',
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    zipCode: '',
    reason: '',
    accessoriesSku: '',
    accessoriesWarehouse: '',
    accessoriesStatus: '',
    accessoriesSource: '',
    priority: '2',
    shippingNum: '',
    materialSkus: [],
    status: '0',
    problemQty: null,
    platform: '',
    warehouse: '',
    thirdBuyerId: '',
    approveUserId: '',
    approveStatus: 0,
    claimStatus: false,
    isSafeProblem: false,
    taskNo: '',
    handlerId: '',
    takingAmount: null,
    takingSource: '',
    takingDate: '',
    resendMaterialSkus: [],
    currency: '',
    buyerId: '',
  },
  accessoriesList: [],
  currency: '',
  azClaimStatus: false,
  templateUrls: ["https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/001.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/002.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/003.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/004.png"],
})
const {
  dialogVisible, rowData, rmaForm, procurementOptions, priorityOptions, loading,
  accessoriesList, azClaimStatus, templateUrls,
} = toRefs(state);
const emit = defineEmits(['close']);

const rmaFormRef = ref(null);
const accessoriesRef = ref(null);
const claimInfoRef = ref(null);
const azClaimInfoRef = ref();
const shippingInfoRef = ref();

// 弹窗每次打开都重新拉选项（resetBeforeFetch）；订单号/平台SKU 均来自订单行
const {
  handleTypes,
  statusOptions,
  warehouseOptions,
  approveUserOptions,
  serviceUserOptions,
  approveRules,
  skuOptions,
  resendOrderOptions,
  orderInfoList,
  complaintLevel1Options,
  complaintLevel2Options,
  safetyIssueLines,
  fetchHandleType,
  fetchStatusType,
  fetchWarehouseOptions,
  fetchCM,
  fetchServiceUsers,
  fetchApproveRules,
  fetchComplaintType,
  fetchSafetyIssueLines,
} = useRmaWorkOrderOptions({
  form: rmaForm,
  resetBeforeFetch: true,
  shouldSetDefaultHandler: () => true,
  getOrderId: () => rowData.value.orderId,
  getPlatformSku: () => rowData.value.sku,
  getMaterialSkus: () => rmaForm.value.materialSkus,
  alwaysFetchWarehouse: true,
});

// ===== 采购配件工单（逻辑与新增工单页一致）=====
// 弹窗保存只是暂存，随工单一起提交（不存在时为空对象）
const {
  purchaseDialogDefaults,
  purchaseDialogVisible,
  purchaseInfo,
  purchaseTicketExists,
  resetPurchaseTicket,
  handlePurchaseInfoSave,
} = useRmaPurchaseTicket({
  form: rmaForm,
  accessoriesRef,
  orderInfoList,
  getOrderId: () => rowData.value.orderId,
  // 初始化内容：订单号+仓库SKU由订单行带出，产品线/采购负责人/售后负责人由订单信息推出
  buildDefaults: (item) => ({
    orderId: rowData.value.orderId || '',
    materialSku: (rmaForm.value.materialSkus || []).join(','),
    materialSkus: rmaForm.value.materialSkus || [],
    lineName: item.lineName || state.procurementOptions.lineName || '',
    lineId: item.productLineId || state.procurementOptions.productLineId || '',
    purchaseManagerAccount: item.ownerName || state.procurementOptions.ownerName || '',
    purchaseManagerId: item.ownerId || '',
    afterSalesManagerAccount: item.afterSalesManagerName || '',
    afterSalesManagerId: item.afterSalesManagerId || '',
  }),
  saveMode: 'stage',
  resetMode: 'ticket',
  resetOnOrderChange: true,
});

// ===== 表单校验 =====
const dynamicRules = createWorkOrderRules({
  form: rmaForm,
  rmaFormRef,
  variant: 'dialog',
  safetyIssueLines,
  getLineName: () => procurementOptions.value.lineName || '',
});

// ===== 提交 =====
const {
  handleApprove,
  handleApproveStatusChange,
  handleSafeProblemStatusChange,
  changeAZClaimStatus,
  handleResendMaterialSkusChange,
} = useRmaApprove({
  form: rmaForm,
  rmaFormRef,
  accessoriesRef,
  approveUserOptions,
  approveRules,
  // A-Z 索赔状态变更时要同步修改对应索赔行的优先级
  azClaimInfoRef,
  resendOrderOptions,
  // 弹窗里配件行需要排除空 accessoriesSku
  accessoriesFilter: (i) => i.accessoriesSku !== '',
  getCountry: () => (rmaForm.value.country && rmaForm.value.country !== ''
      ? rmaForm.value.country
      : rowData.value.country),
  getOrderAmount: () => rowData.value.orderAmount,
  variant: 'dialog',
});

const {handleClaimStatusChange, handleAZClaimStatusChange} = useRmaClaimLinkage({
  form: rmaForm,
  claimInfoRef,
  azClaimInfoRef,
  getOrderId: () => rowData.value.orderId,
  getAzClaimStatus: () => azClaimStatus.value,
  claimRequiresOrderId: false,
  appendClaim: false,
  appendAzClaim: false,
});

const {submit} = useRmaWorkOrderSubmit({
  form: rmaForm,
  rmaFormRef,
  accessoriesRef,
  claimInfoRef,
  azClaimInfoRef,
  getAzClaimStatus: () => azClaimStatus.value,
  pageLoading: loading,
  loadingMode: 'page',
  closeLoadingAfterRequest: false,
});

// 弹窗是复用的、且选项跟当前订单行绑定，所以放到「打开时」拉取（并配合 resetBeforeFetch 先清空）
watch(dialogVisible, (newValue) => {
  if (newValue) {
    fetchHandleType();
    fetchStatusType();
    fetchOrderItem();
    fetchWarehouseOptions();
    fetchCM();
    fetchServiceUsers();
    fetchApproveRules();
    fetchSafetyIssueLines();
    // fetchResendOrders();
    rmaForm.value.thirdBuyerId = rowData.value.thirdBuyerId ? rowData.value.thirdBuyerId : rowData.value.name;
    rmaForm.value.buyerId = rowData.value.buyerId
    rmaForm.value.currency = rowData.value.currency
    state.currency = rowData.value.currency
  }
})

// 监听处理方式变化
// 弹窗与三个表单页的差异（地址取订单行、切换即清空退款金额、无 SKU 数量判断）保留在本页，
// 页面版由 useRmaFormChangeHandlers 承载
watch(() => rmaForm.value.handleType, (newValue) => {
  rmaForm.value.approveStatus = 0;
  // 切换处理方式时清除校验
  rmaFormRef.value && rmaFormRef.value.clearValidate();
  rmaForm.value.refundAmount = null;
  rmaForm.value.currency = ''
  if (newValue === '5' || newValue === '6') {
    ElMessage.warning("该处理方式可能需要选择所有仓库SKU")
    rmaForm.value.refundAmount = orderInfoList.value.reduce((acc, cur) => acc + cur.orderItemAmount, 0);
  }

  if (newValue === '1' || newValue === '2' || newValue === '5' || newValue === '6') {
    rmaForm.value.currency = state.currency
  }

  if (newValue === '4' || newValue === '7') {
    const name = rowData.value.name ? rowData.value.name + " " : "";
    const phone = rowData.value.phone ? "(" + rowData.value.phone + ") " : "";
    const province = rowData.value.province ? rowData.value.province + " " : "";
    const city = rowData.value.city ? rowData.value.city + " " : "";
    const street1 = rowData.value.street1 ? rowData.value.street1 + " " : "";
    const street2 = rowData.value.street2 ? rowData.value.street2 + " " : "";
    const houseNumber = rowData.value.houseNumber ? rowData.value.houseNumber + " " : "";
    const zipcode = rowData.value.zipcode ? rowData.value.zipcode : "";
    rmaForm.value.address = `${name}${phone}${street1}${street2}${houseNumber}${city}${province}${zipcode}`;
  }

  if (newValue === '1' || newValue === '3' || newValue === '5' || newValue === '6') {
    handleApprove()
  }

  if (newValue === '4' || newValue === '7') {
    if (accessoriesRef.value) {
      accessoriesRef.value.state.country = rmaForm.value.country;
    } else {
      // 如果组件尚未渲染，使用 nextTick 等待渲染完成后再设置
      nextTick(() => {
        if (accessoriesRef.value) {
          accessoriesRef.value.state.country = rmaForm.value.country;
        } else {
          console.warn('Accessories组件未渲染，无法设置国家信息');
        }
      });
    }
  }

  if (newValue === '3') {
    if (resendOrderOptions.value.length === 1) {
      rmaForm.value.resendMaterialSkus = [...resendOrderOptions.value];
    }
  }

}, {deep: true})

// 监听一级投诉类型变化，清空二级选择
watch(() => rmaForm.value.complaintType, (newValue) => {
  rmaForm.value.problemType = null;
  rmaForm.value.problemTypes = [];
});

/**
 * 关闭弹窗并清理现场。
 * 弹窗是复用的，不清理会出现「上一单的选项/SKU/配件/暂存采购单」带到下一单，
 * 所以这里除了重置表单，还要把字典选项、采购配件单、发货信息一起清掉。
 */
const handleClose = () => {
  state.loading = false;
  dialogVisible.value = false;
  procurementOptions.value = {
    ownerName: '',
    deptManagerName: '',
    operatorName: '',
    lineName: '',
    productLineId: '',
    importCountry: '',
    materialSku: '',
  };
  rmaForm.value = {
    handleType: "",
    refundAmount: null,
    reShipmentAmount: null,
    sku: '',
    country: '',
    buyer: '',
    phone: '',
    state: '',
    city: '',
    address: '',
    zipCode: '',
    reason: '',
    accessoriesSku: '',
    accessoriesWarehouse: '',
    accessoriesStatus: '',
    accessoriesSource: '',
    priority: '2',
    complaintType: '',
    problemType: null,
    problemTypes: [],
    problemDesc: '',
    attachments: [],
    shippingNum: '',
    materialSkus: [],
    status: '0',
    problemQty: null,
    platform: '',
    warehouse: '',
    thirdBuyerId: '',
    approveUserId: '',
    approveStatus: 0,
    claimStatus: false,
    isSafeProblem: false,
    taskNo: '',
    takingAmount: null,
    takingSource: '',
    takingDate: '',
    resendMaterialSkus: [],
    currency: '',
  };
  state.accessoriesList = []
  skuOptions.value = []
  resetPurchaseTicket()
  statusOptions.value = []
  handleTypes.value = []
  approveUserOptions.value = []
  serviceUserOptions.value = []
  resendOrderOptions.value = []
  shippingInfoRef.value.resetShippingInfoList()
  emit('close');
};

/**
 * 按订单行拉订单明细，算出可选仓库SKU（先查平台SKU 对应的物料SKU，查不到再回头查仓库SKU 列表）。
 * 与页面版差异：这里直接用 rowData.sku，不再走「平台SKU 下拉 → 查询」链路。
 */
async function fetchOrderItem() {
  skuOptions.value = []
  resendOrderOptions.value = []
  if (rowData.value.orderId) {
    getOrderInfo(rowData.value.orderId).then(res => {
      if (res.data && res.data.length > 0) {
        orderInfoList.value = res.data;
        let skuSet = new
        Set(res.data.filter(item => item.platformSku === rowData.value.sku && item.materialSku).map(item =>
            item.materialSku));
        if (skuSet.size === 0) {
          getWarehouseSkuList(rowData.value.sku).then(res => {
            skuSet = new Set(res.data);
            handleSkuOptions(skuSet)
          })
        } else {
          handleSkuOptions(skuSet)
        }
        const diffDate = Number(res.data[0].diffDate)
        const platform = res.data[0].platform
        if (platform === "EBAY" && diffDate > 90) {
          ElMessage.warning("订单超90天，需确认银行信息/PP账号")
        } else if (diffDate > 210) {
          ElMessage.warning("订单超7个月，请注意处理方式")
        }
      }
    })
  }
}

/**
 * 写入 SKU 选项；只有一个物料SKU 时直接选中，减少用户操作，
 * 同时保证后续审批、配件和索赔计算有值（与页面版行为一致）。
 */
function handleSkuOptions(skuSet) {
  if (skuSet.size > 0) {
    skuOptions.value = [...skuSet];
    resendOrderOptions.value = [...skuSet];
  }
  if (skuSet.size === 1) {
    rmaForm.value.materialSkus = [...skuOptions.value];
    if (rmaForm.value.handleType === '3')
      rmaForm.value.resendMaterialSkus = [...resendOrderOptions.value];
    handleMaterialSkuChange()
  }
}

/**
 * 由物料SKU 反推国家/产品线信息（弹窗自己实现，不走 composable）：
 * 优先从订单明细里找，找不到再用 getLineInfo 兜底，都取不到时回退到订单行的 country。
 * 国家是后续配件、采购、索赔金额计算的依据，必须填上。
 */
function handleMaterialSkuChange() {
  if (rmaForm.value.materialSkus && rmaForm.value.country === '') {
    const materialSku = skuOptions.value[0]
    const options = orderInfoList.value.find(item => item.materialSku === materialSku)
    if (options) {
      Object.assign(state.procurementOptions, options);
      rmaForm.value.country = options.importCountry || rowData.value.country;
    } else {
      getLineInfo(materialSku).then(res => {
        if (res.data && res.data.length > 0) {
          Object.assign(state.procurementOptions, res.data[0]);
          rmaForm.value.country = res.data[0].importCountry || rowData.value.country;
        }
      })
    }
  } else if (rmaForm.value.materialSkus.length === 0) {
    rmaForm.value.country = ''
  }
  if (rmaForm.value.materialSkus && rmaForm.value.materialSkus.length > 0) {
    fetchComplaintType()
  }
}

/**
 * 提交新建工单（弹窗入口）。
 * ctx 里的订单/买家/SKU/产品线信息全部来自 rowData 与 procurementOptions，
 * purchaseInfo 只在模板保存过采购单时才有值，未暂存必须传 undefined（JSON 中丢弃），
 * 否则空对象会被后端当成「有采购单」处理。
 */
function addNewWorkOrder() {
  submit({
    buildParams: () => buildWorkOrderParams({
      form: rmaForm,
      shippingInfoRef,
      accessoriesRef,
      // 弹窗提交时配件行只带已选择配件的行
      accessoriesFilter: (i) => i.accessoriesSku !== '',
      claimInfoRef,
      azClaimInfoRef,
      azClaimStatus: azClaimStatus.value,
      approveUserOptions,
      ctx: {
        orderId: rowData.value.orderId,
        buyerId: rowData.value.buyerId,
        platform: rowData.value.platform,
        sku: rowData.value.sku,
        phone: rmaForm.value.phone,
        ownerName: state.procurementOptions.ownerName,
        deptManagerName: state.procurementOptions.deptManagerName,
        operatorName: state.procurementOptions.operatorName,
        lineName: state.procurementOptions.lineName,
        productLineId: state.procurementOptions.productLineId,
        resource: 1,
        // 采购配件工单：弹窗保存只是暂存，随工单一起提交；
        // 未暂存时传 undefined（JSON 中丢弃），否则空对象会被后端当成"有采购单"处理
        purchaseInfo: purchaseTicketExists.value ? purchaseInfo.value : undefined,
      },
    }),
    request: (params, files) => addWorkOrder(params, files),
    onSuccess: () => {
      emitter.emit('refreshListPage');
      emitter.emit('refreshClaimListPage');
      handleClose();
    },
  });
}

defineExpose({
  state
})
</script>

<style scoped>

.form-section-card {
  margin-bottom: 20px;
}

/* 订单信息卡片固定定位 */
.form-section-card:first-child {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.rma-work-order-form {
  margin-top: 20px;
  position: relative;
  z-index: 1;
}

.upload-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.upload-tip p {
  margin: 2px 0;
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

/* 如果需要调整已上传文件列表的布局 */
:deep(.el-upload-list--picture-card) {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}

</style>
