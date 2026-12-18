<template>
  <div class="work-order-edit-page">
    <div class="work-order-edit">
      <el-form :model="rmaForm" :rules="dynamicRules" ref="rmaFormRef" class="rma-work-order-form">
        <!-- 基本信息区域 -->
        <el-card class="form-section-card">
          <template #header>
            <rma-section-header title="订单信息" :icon="Document"/>
          </template>
          <el-row :gutter="20">
            <el-col :span="6">
              <el-row>
                <el-form-item label="订单号" prop="orderId">
                  <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                  <el-select v-model="rmaForm.orderId" filterable allow-create remote
                             :remote-method="fetchOrderList"
                             placeholder="请输入订单号并选择" clearable style="width: 100%"
                             @change="handleOrderNumChange" @clear="handleClear1" :loading="loading">
                    <el-option v-for="item in orderList" :key="item" :label="item" :value="item"/>
                  </el-select>
                </el-form-item>
                <copy v-if="rmaForm.orderId && rmaForm.orderId !== ''" class="" @click.stop="CopyText(rmaForm.orderId)"
                      title='复制订单号'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3"/>
              </el-row>
            </el-col>
            <el-col :span="6">
              <el-form-item label="平台SKU" prop="sku">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-select v-model="rmaForm.sku" placeholder="请选择或输入平台SKU" clearable style="width: 100%"
                           @change="handlePlatformSkuChange" @clear="handleClear2" filterable
                           allow-create>
                  <el-option v-for="item in platformSkuList" :key="item.platformSku" :label="item"
                             :value="item"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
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
                <el-select v-model="rmaForm.materialSkus"
                           @change="handleMaterialSkuChange"
                           multiple collapse-tags collapse-tags-tooltip
                           :max-collapse-tags="1" placeholder="请选择或输入仓库SKU" filterable allow-create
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
            <el-col :span="6">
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
                <el-input v-model="rmaForm.thirdBuyerId" style="border: none; box-shadow: none;"/>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="归属" prop="buyerId">
                <el-select v-model="rmaForm.buyerId" @change="handleBuyerIdChange"
                           placeholder="请选择归属" filterable
                           style="width: 100%">
                  <el-option
                      v-for="item in buyerIdList"
                      :key="item"
                      :label="item"
                      :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6" v-if="false">
              <el-form-item label="平台">
                <el-select v-model="rmaForm.platform"
                           placeholder="请选择平台" filterable
                           style="width: 100%">
                  <el-option
                      v-for="item in platformList"
                      :key="item"
                      :label="item"
                      :value="item"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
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
                <el-select v-model="rmaForm.country"
                           @change="handleApprove"
                           placeholder="请选择国家" filterable
                           style="width: 100%">
                  <el-option
                      v-for="item in countryCodeOptions"
                      :key="item.code"
                      :label="item.name"
                      :value="item.code"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="产品线">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-input v-model="rmaForm.lineName" style="border: none; box-shadow: none;"/>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="采购负责人">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-input v-model="rmaForm.ownerName" style="border: none; box-shadow: none;"/>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="采购主管">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-input v-model="rmaForm.deptManagerName" style="border: none; box-shadow: none;"/>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="运营负责人">
                <!-- 使用 el-input 展示订单编号，设置为禁用状态 -->
                <el-input v-model="rmaForm.operatorName" style="border: none; box-shadow: none;"/>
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
                :complaint-level2-options="complaintLevel2Options"
                @handle-type-change="handleTypeChange"
                @complaint-change="handleComplaintType"/>
            <rma-problem-fields
                :form="rmaForm"
                :warehouse-options="warehouseOptions"
                :template-urls="templateUrls"/>
            <rma-taking-fields :form="rmaForm" @approve="handleApprove"/>
            <rma-claim-switches
                v-model:az-claim-status="azClaimStatus"
                :form="rmaForm"
                :az-claim-visible="azClaimVisible"
                :safety-issue-lines="safetyIssueLines"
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
                <rma-attachment-field v-model="rmaForm.attachments" :saved-urls="attachmentUrls"/>
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <el-card v-if="rmaForm.claimStatus" class="form-section-card">
          <template #header>
            <rma-section-header title="仓库索赔" :icon="Edit"/>
          </template>
          <claim-info ref="claimInfoRef" :country="rmaForm.country" :order-id-prop="rmaForm.orderId"/>
        </el-card>

        <el-card v-if="azClaimStatus" class="form-section-card">
          <template #header>
            <rma-section-header title="A-Z仓库索赔" :icon="Edit"/>
          </template>
          <az-claim-info ref="azClaimInfoRef" :order-id-prop="rmaForm.orderId"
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
                <el-input v-model="rmaForm.address" placeholder="请输入地址" style="width: 100%"/>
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
                <ShippingInfo ref="shippingInfoRef"/>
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
                    style="width: 60%;margin-left: 10px;" filterable>
                  <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
                </el-select>
                <!--                <el-radio-group v-model="handlerStatus" @change="handlerStatusChange">-->
                <!--                  <el-radio :label="0">否</el-radio>-->
                <!--                  <el-radio :label="1">是</el-radio>-->
                <!--                </el-radio-group>-->
                <!--                <el-select v-if="handlerStatus"-->
                <!--                    v-model="rmaForm.handlerId" placeholder="请选择处理人"-->
                <!--                           style="width: 60%;margin-left: 10px;" filterable>-->
                <!--                  <el-option v-for="item in serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>-->
                <!--                </el-select>-->
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="是否需要审核" prop="approveUserId">
                <el-tag type="success" v-if="rmaForm.approveStatus === 2">已通过</el-tag>
                <el-radio-group v-if="rmaForm.approveStatus !== 2" v-model="rmaForm.approveStatus"
                                @change="handleApproveStatusChange">
                  <el-radio :label="0">否</el-radio>
                  <el-radio :label="1">是</el-radio>
                </el-radio-group>
                <el-select
                    v-if="rmaForm.approveStatus === 1"
                    v-model="rmaForm.approveUserId" placeholder="请选择审核人"
                    style="width: 60%; margin-left: 10px;" filterable
                    clearable>
                  <el-option v-for="item in approveUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-card>

        <div class="form-actions">
          <el-button @click="closePage">取消</el-button>
          <el-button type="primary" @click="saveOrder" :loading="saveLoading">保存</el-button>
        </div>
      </el-form>
    </div>
  </div>
  <!-- 添加预览功能 -->
  <el-dialog
      v-model="videoDialogVisible"
      title="视频预览"
      width="80%"
      append-to-body
      @close="handleVideoClose"
  >
    <div style="display:flex;justify-content:center;align-items:center;height:400px;max-height:600px;">
      <video
          ref="videoRef"
          :src="currentVideo"
          controls
          style="max-width:100%;max-height:100%;"
          autoplay
      />
    </div>
  </el-dialog>
  <!-- 采购配件工单弹窗 -->
  <purchase-dialog v-model="purchaseDialogVisible" :initial-info="purchaseDialogDefaults"
                   @savePurchaseInfo="handlePurchaseInfoSave"/>
</template>

<script setup>
import {inject, nextTick, onBeforeUnmount, onMounted, reactive, ref, toRef, toRefs, watch} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {Document, Edit, Location, QuestionFilled, Warning} from '@element-plus/icons-vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {
  getOrderIdItem,
  getOrderInfo,
  getProgressingWorkOrderCount,
  getWarehouseSkuList,
  addWorkOrder,
} from "@/api/amazon/order/workOrder.js";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import Accessories from "@/views/erp/work/order/components/accessories.vue";
import {storage} from '@/utils/storage';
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
  useRmaFormChangeHandlers,
  useRmaVideoPreview,
  useRmaWorkOrderOptions,
} from "@/views/erp/work/order/composables/useRmaWorkOrderForm.js";
import {buildWorkOrderParams, useRmaWorkOrderSubmit} from "@/views/erp/work/order/composables/useRmaWorkOrderSave.js";
import {useRmaPurchaseTicket} from "@/views/erp/work/order/composables/useRmaPurchaseTicket.js";
import {useRmaApprove, useRmaClaimLinkage} from "@/views/erp/work/order/composables/useRmaClaimAndApprove.js";

/**
 * RMA 工单 - 新增页（work/order/add）。
 *
 * 与 edit / copy / rma_dialog 共用同一套 composables 与 rma 组件，本页保留的差异：
 * - 订单号、平台SKU 是可搜索下拉，需要额外必填规则（createWorkOrderRules 的 extraBaseRules）
 * - 有 localStorage 暂存（离开页面保存、提交/关标签时清除），其他页没有
 * - 采购配件工单只能暂存（saveMode='stage'），随工单一起提交
 * - 提交走 addWorkOrder，成功后关当前标签页并刷新列表/索赔列表
 *
 * 代码分区（往下依次）：字典与选项 → 表单联动 → 审批/索赔联动 → 采购配件工单
 * → 视频预览 → 提交 → 本地暂存恢复 → 订单/SKU 查询
 *
 * 新增共性逻辑请优先放进 composables 或 components/rma，不要在四个页面里再复制一份。
 */
const route = useRoute();
const router = useRouter();
const emitter = inject('emitter');
const TAB_NAME = route.query.title;
let shouldPersistFormData = true;
// 数据持久化的key
const STORAGE_KEY = 'workOrderAddFormData';
const emptyForm = () => ({
  orderId: '',
  handleType: '',
  // 投诉相关字段
  complaintType: null,
  problemType: null,
  problemTypes: [],
  problemDesc: '',
  attachments: [],
  // 退款处理字段
  refundAmount: null,
  reShipmentAmount: null,
  sku: '',
  buyer: '',
  phone: '',
  state: '',
  city: '',
  address: '',
  zipCode: '',
  reason: null,
  accessoriesSku: '',
  accessoriesWarehouse: '',
  accessoriesStatus: '',
  accessoriesSource: '',
  priority: '2',
  materialSkus: [],
  refundTime: null,
  status: '0',
  approveUserId: '',
  approveStatus: 0,
  claimStatus: false,
  isSafeProblem: false,
  taskNo: '',
  warehouse: '',
  thirdBuyerId: '',
  country: '',
  handlerId: '',
  takingAmount: null,
  takingSource: '',
  takingDate: '',
  resendMaterialSkus: [],
  currency: '',
  buyerId: '',
})
const state = reactive({
  priorityOptions: [
    {"label": "高", "value": "1"},
    {"label": "中", "value": "2"},
    {"label": "低", "value": "3"},
  ],
  attachmentUrls: [],
  loading: false,
  saveLoading: false,
  orderList: [],
  orderListRes: [],
  platformSkuList: [],
  maxQty: 20,
  rmaForm: emptyForm(),
  accessoriesList: [],
  approveRemarks: [],
  handlerStatus: 0,
  currency: '',
  azClaimVisible: false,
  azClaimStatus: false,
  templateUrls: ["https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/001.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/002.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/003.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/004.png"],
  lineInfo: null,                 // 订单不在系统内时 getLineInfo 返回的产品线信息
})

const {
  rmaForm,
  orderList, orderListRes,
  platformSkuList,
  loading, saveLoading,
  priorityOptions,
  attachmentUrls,
  approveRemarks,
  accessoriesList, handlerStatus, azClaimVisible, azClaimStatus, templateUrls,
} = toRefs(state);

const emit = defineEmits(['close']);

const rmaFormRef = ref(null);
const accessoriesRef = ref(null);
const claimInfoRef = ref();
const azClaimInfoRef = ref();
const shippingInfoRef = ref();

// ===== 字典与选项 =====
const {
  handleTypes, statusOptions, countryCodeOptions, platformList, buyerIdList,
  approveUserOptions, serviceUserOptions, azAccounts, approveRules, warehouseOptions,
  skuOptions, resendOrderOptions, orderInfoList,
  complaintLevel1Options, complaintLevel2Options, safetyIssueLines,
  fetchHandleType, fetchStatusType, fetchCountryCode, fetchPlatformList, fetchBuyerIdList,
  fetchCM, fetchServiceUsers, fetchAzAccounts, fetchSafetyIssueLines, fetchApproveRules, fetchWarehouseOptions,
  fetchComplaintType, fetchResendOrders,
} = useRmaWorkOrderOptions({
  form: rmaForm,
  // 只有从列表直接新增时才自动带出默认处理人
  shouldSetDefaultHandler: () => route.query.details === null,
  getOrderId: () => state.rmaForm.orderId,
  getResource: () => state.orderListRes.find(item => item.orderId === state.rmaForm.orderId)?.resource,
  getPlatformSku: () => state.rmaForm.sku,
  getMaterialSkus: () => state.rmaForm.materialSkus,
  getResendMaterialSkus: () => state.rmaForm.resendMaterialSkus,
  dedupeBuyerId: true,
});

const dynamicRules = createWorkOrderRules({
  form: rmaForm,
  rmaFormRef,
  variant: 'page',
  extraBaseRules: true,
  safetyIssueLines,
});

// ===== 视频预览 =====
const {currentVideo, videoDialogVisible, videoRef, handleVideoClose} = useRmaVideoPreview();

// ===== 采购配件工单 =====
const {
  purchaseDialogDefaults,
  purchaseDialogVisible,
  purchaseInfo,
  purchaseTicketExists,
  resetPurchaseTicket,
  handlePurchaseInfoSave
} =
    useRmaPurchaseTicket({
      form: rmaForm,
      accessoriesRef,
      orderInfoList,
      getOrderId: () => state.rmaForm.orderId,
      // 初始化内容：只需要订单号+仓库SKU，产品线/采购负责人/售后负责人由订单信息推出
      buildDefaults: (item) => ({
        orderId: state.rmaForm.orderId || '',
        materialSku: state.rmaForm.materialSkus.join(','),
        materialSkus: state.rmaForm.materialSkus,
        lineName: item.lineName || state.rmaForm.lineName || '',
        lineId: item.productLineId || '',
        purchaseManagerAccount: item.ownerName || state.rmaForm.ownerName || '',
        purchaseManagerId: item.ownerId || '',
        afterSalesManagerAccount: item.afterSalesManagerName || '',
        afterSalesManagerId: item.afterSalesManagerId || '',
      }),
      fallbackItem: () => state.lineInfo,
      saveMode: 'stage',
      resetMode: 'ticket',
      resetOnOrderChange: true,
      resetLineInfo: toRef(state, 'lineInfo'),
    });

// ===== 索赔联动 =====
const {handleClaimStatusChange, handleAZClaimStatusChange} = useRmaClaimLinkage({
  form: rmaForm,
  claimInfoRef,
  azClaimInfoRef,
  getOrderId: () => state.rmaForm.orderId,
  getAzClaimStatus: () => state.azClaimStatus,
  claimRequiresOrderId: true,
  appendClaim: false,
  appendAzClaim: false,
});

// ===== 审批规则 =====
const {
  handleApprove, handleApproveStatusChange, handleSafeProblemStatusChange,
  changeAZClaimStatus, handleResendMaterialSkusChange, handleBuyerIdChange,
} = useRmaApprove({
  form: rmaForm,
  rmaFormRef,
  accessoriesRef,
  orderInfoList,
  approveUserOptions,
  approveRules,
  azAccounts,
  azClaimVisible,
  azClaimStatus,
  azClaimInfoRef,
  resendOrderOptions,
  getOrderAmount: () => orderInfoList.value[0]?.orderAmount,
  variant: 'add',
});

// ===== 表单联动 =====
const {handleTypeChange, handleMaterialSkuChange, handleClear2, handleClear3} = useRmaFormChangeHandlers({
  form: rmaForm,
  rmaFormRef,
  orderInfoList,
  skuOptions,
  resendOrderOptions,
  accessoriesRef,
  azAccounts,
  azClaimVisible,
  currency: toRef(state, 'currency'),
  onApprove: handleApprove,
  onLineInfo: (row) => {
    state.lineInfo = row;
  },
  fetchComplaintType,
  fetchComplaintTypeOnChange: true,
});

// ===== 提交 =====
const {submit} = useRmaWorkOrderSubmit({
  form: rmaForm,
  rmaFormRef,
  accessoriesRef,
  claimInfoRef,
  azClaimInfoRef,
  getAzClaimStatus: () => state.azClaimStatus,
  saveLoading,
});

const handleComplaintType = () => {
  rmaForm.value.problemTypes = [];
  rmaForm.value.problemType = null;
}

// 保存数据到localStorage
const saveFormData = () => {
  storage.setItem(STORAGE_KEY, state.rmaForm);
};

// 从localStorage恢复数据
const restoreFormData = () => {
  try {
    const savedData = storage.getItem(STORAGE_KEY);
    if (savedData) {
      // 恢复表单数据
      Object.assign(state.rmaForm, savedData);
      // fetchResendOrders()
      // 清除已保存的数据
      storage.removeItem(STORAGE_KEY);
    }
  } catch (error) {
    console.error('恢复表单数据失败:', error);
  }
};

const handleBeforeRemoveTab = (tabName) => {
  if (tabName === TAB_NAME) {
    shouldPersistFormData = false;
    removeFormData();
  }
};

emitter.on('beforeRemoveTab', handleBeforeRemoveTab);

watch(() => state.rmaForm.orderId, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    fetchOrderInfo()
  }
})

watch(() => state.azClaimStatus, (newVal, oldVal) => {
  if (newVal) {
    nextTick(() => {
      azClaimInfoRef.value.state.azAccounts = azAccounts.value || []
    })
  }
})

// A-Z 账号列表可能比订单/物料数据晚返回，加载完成后按原规则（归属在 A-Z 账号列表内）补判一次，
// 避免先选了订单和物料、账号列表后到而导致 A-Z 索赔列一直不显示
watch(azAccounts, (list) => {
  if (list && list.length && list.indexOf(rmaForm.value.buyerId) !== -1) {
    azClaimVisible.value = true
  }
})

onMounted(() => {
  fetchStatusType();
  fetchHandleType();
  fetchCM();
  fetchCountryCode();
  fetchPlatformList();
  fetchBuyerIdList();
  fetchApproveRules();
  restoreFormData();
  fetchServiceUsers();
  fetchAzAccounts();
  fetchSafetyIssueLines();
});

onBeforeUnmount(() => {
  emitter.off('beforeRemoveTab', handleBeforeRemoveTab);
  if (shouldPersistFormData) {
    saveFormData();
  }
});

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
  handleClear1()
  fetchWarehouseOptions({fallbackWarehouse: state.rmaForm.warehouse})

  if (state.rmaForm.orderId !== '') {
    state.rmaForm.orderId = state.rmaForm.orderId.trim()
    try {
      getProgressingWorkOrderCount(state.rmaForm.orderId).then(res => {
        if (res.data && Object.keys(res.data).length > 0) {
          let msg = ''
          if (res.data[0] > 0) {
            msg = '当前订单存在待处理的工单，是否继续创建？'
          } else if (res.data[1] > 0) {
            msg = '当前订单存在处理中的工单，是否继续创建？'
          } else if (res.data[3] > 0) {
            msg = '当前订单存在不了了之的工单，是否继续创建？'
          } else if (res.data[2] > 0) {
            msg = '当前订单存在已完成的工单，是否继续创建？'
          } else if (res.data[4] > 0) {
            msg = '当前订单存在待退款的工单，是否继续创建？'
          } else if (res.data[5] > 0) {
            msg = '当前订单存在待补发配件的工单，是否继续创建？'
          }
          ElMessageBox.confirm(msg, '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }).then(() => {
            // fetchResendOrders()
          }).catch(() => {
            closePage()
          });
        } else {
          // fetchResendOrders()
        }
      })
    } catch (error) {
      console.error('查询RMA工单数量失败:', error)
    }
  }
  if (claimInfoRef.value) {
    claimInfoRef.value.resetClaimInfoList()
  }
}

function handlePlatformSkuChange() {
  if (state.rmaForm.sku === undefined || state.rmaForm.sku === '') {
    return
  }
  let skuSet = new Set(orderInfoList.value.filter(item => item.platformSku === state.rmaForm.sku && item.materialSku)
      .map(item => item.materialSku));
  if (skuSet.size === 0) {
    getWarehouseSkuList(state.rmaForm.sku).then(res => {
      if (res.data && res.data.length > 0) {
        skuSet = new Set(res.data)
        handleSkuOptions(skuSet)
      }
    })
  } else {
    handleSkuOptions(skuSet)
  }
}

function handleSkuOptions(skuSet) {
  Object.assign(skuOptions.value, [...skuSet]);
  Object.assign(resendOrderOptions.value, [...skuSet]);
  if (skuSet.size === 1) {
    state.rmaForm.materialSkus = [...skuOptions.value.values()];
    if (state.rmaForm.handleType === '3')
      state.rmaForm.resendMaterialSkus = [...resendOrderOptions.value.values()];
    handleMaterialSkuChange()
  }
}

function handleClear1() {
  state.rmaForm.sku = '';
  state.rmaForm.thirdBuyerId = '';
  state.platformSkuList = []
  skuOptions.value = []
  state.orderList = []
  resendOrderOptions.value = []
  state.rmaForm.resendMaterialSkus = []
  handleClear2()
}

function resetForm() {
  state.rmaForm = emptyForm()
  resetPurchaseTicket()
}

/**
 * 按订单号拉订单行，回填平台SKU 列表、外部买家号与币种；只有一个平台SKU 时直接选中。
 * 订单行的字段（buyerId / platform / warehouse / lineName 等）由 handleMaterialSkuChange 再回填表单。
 */
function fetchOrderInfo() {
  if (state.rmaForm.orderId && state.rmaForm.orderId !== '') {
    const resource = state.orderListRes.find(item => item.orderId === state.rmaForm.orderId)?.resource
    getOrderInfo(state.rmaForm.orderId, resource).then(res => {
      if (res.data && res.data.length > 0) {
        orderInfoList.value = res.data;
        const skuSet = new Set(orderInfoList.value.map(item => item.platformSku))
        state.platformSkuList = [...skuSet]
        state.rmaForm.thirdBuyerId = res.data[0].thirdBuyerId ? res.data[0].thirdBuyerId : res.data[0].buyer;
        state.rmaForm.currency = res.data[0].currency || ''
        state.currency = res.data[0].currency || ''
        if (state.platformSkuList.length === 1) {
          state.rmaForm.sku = state.platformSkuList[0]
          handlePlatformSkuChange()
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
    fetchOrderItem()
  }
}

/**
 * 订单不在系统内（orderInfoList 为空）时，用已填的物料 SKU 当作 SKU 选项，
 * 保证下游的下拉框不空；采购单/产品线的兜底由 handleMaterialSkuChange 里的 getLineInfo 完成。
 */
function fetchOrderItem() {
  if (orderInfoList.value.length === 0) {
    Object.assign(skuOptions.value, [...state.rmaForm.materialSkus]);
    Object.assign(resendOrderOptions.value, [...state.rmaForm.materialSkus]);
  }
}

/**
 * 提交新增工单。
 * ctx 里的 purchaseInfo 只在用户暂存过采购单时才有值，未暂存必须传 undefined
 * （JSON.stringify 会丢弃该键），否则后方会把空对象当成「有采购单」而插入脏数据。
 */
function saveOrder() {
  submit({
    buildParams: () => buildWorkOrderParams({
      form: rmaForm,
      shippingInfoRef,
      attachmentUrls,
      accessoriesRef,
      claimInfoRef,
      azClaimInfoRef,
      azClaimStatus: state.azClaimStatus,
      approveUserOptions,
      ctx: {
        resource: state.orderListRes.find(item => item.orderId === rmaForm.value.orderId)?.resource ?? 3,
        // 采购配件工单：只在用户暂存过采购单时提交；未暂存时传 undefined（JSON 中丢弃），
        // 避免空对象被后端当成「有采购单」而落入脏数据
        purchaseInfo: purchaseTicketExists.value ? purchaseInfo.value : undefined,
      },
    }),
    request: (params, files) => addWorkOrder(params, files),
    onSuccess: () => closePage(),
  });
}

const disabledRefundDate = (date) => {
  return date.getTime() > Date.now();
};

function closePage() {
  resetForm()
  goBack()
  removeFormData()
  emitter.emit('removeTab');
}

function goBack() {
  emitter.emit('refreshListPage');
  emitter.emit('refreshClaimListPage');
  router.go(-1);
  // router.push({
  //   path: '/work/order',
  //   query: {
  //     orderId: orderId,
  //     title: '工单管理'
  //   }
  // })
}

function removeFormData() {
  storage.removeItem(STORAGE_KEY);
}

defineExpose({
  state
})
</script>

<style scoped>
.work-order-edit-page {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  background: #fff;
  padding: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.page-header h2 {
  margin: 0 0 0 16px;
  color: #303133;
}

.work-order-edit {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.form-section-card {
  margin-bottom: 20px;
}

.form-actions {
  text-align: center;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.form-actions .el-button {
  margin: 0 10px;
}

.upload-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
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
