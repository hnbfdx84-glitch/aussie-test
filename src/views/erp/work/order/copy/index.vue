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
                  <el-input v-model="rmaForm.orderId" disabled
                            style="border: none; box-shadow: none;"/>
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
                <el-input v-model="rmaForm.sku" disabled
                          style="border: none; box-shadow: none;"/>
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
              <el-form-item label="附件">
                <rma-attachment-field mode="readonly" :saved-urls="attachmentUrls"
                                      @video-click="handleVideoClick" @remove-saved="removeAttachmentUrl"/>
              </el-form-item>
            </el-col>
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
                           :is-edit="editId !== null" :acc-list="accessoriesList"
                           :is-purchase="rmaForm.handleType === '7'"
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
            <el-col :span="24" v-if="historyReasons.length > 0">
              <el-form-item label="历史备注：" prop="reason">
                <el-scrollbar height="200px">
                  <p v-for="item in historyReasons" :key="item.id">{{ item.createDate + '：' + item.remark }}</p>
                </el-scrollbar>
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
              <el-form-item label="是否修改处理人" prop="handlerId">
                <el-radio-group v-model="handlerStatus" @change="handlerStatusChange">
                  <el-radio :label="0">否</el-radio>
                  <el-radio :label="1">是</el-radio>
                </el-radio-group>
                <el-select v-if="handlerStatus"
                           v-model="rmaForm.handlerId" placeholder="请选择处理人"
                           style="width: 60%;margin-left: 10px;" filterable>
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
                <el-select
                    v-if="rmaForm.approveStatus === 1 || (rmaForm.approveUserId !== null && rmaForm.approveUserId !== '')"
                    v-model="rmaForm.approveUserId" placeholder="请选择审核人"
                    style="width: 60%; margin-left: 10px;" filterable
                    clearable>
                  <el-option v-for="item in approveUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="审核备注：" prop="approveRemark">
                <el-scrollbar height="200px" v-if="approveRemarks.length > 0">
                  <p v-for="item in approveRemarks" :key="item">{{ item }}</p>
                </el-scrollbar>
                <span v-else>-</span>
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
import {inject, nextTick, onMounted, reactive, ref, toRef, toRefs, watch} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {Document, Edit, Location, QuestionFilled, Warning} from '@element-plus/icons-vue';
import {ElLoading, ElMessage} from 'element-plus';
import {addWorkOrder, getDetail} from "@/api/amazon/order/workOrder.js";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import Accessories from "@/views/erp/work/order/components/accessories.vue";
// 导入storage工具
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
  useRmaAttachments,
  useRmaFormChangeHandlers,
  useRmaVideoPreview,
  useRmaWorkOrderOptions,
} from "@/views/erp/work/order/composables/useRmaWorkOrderForm.js";
import {buildWorkOrderParams, useRmaWorkOrderSubmit} from "@/views/erp/work/order/composables/useRmaWorkOrderSave.js";
import {useRmaPurchaseTicket} from "@/views/erp/work/order/composables/useRmaPurchaseTicket.js";
import {useRmaApprove, useRmaClaimLinkage} from "@/views/erp/work/order/composables/useRmaClaimAndApprove.js";

/**
 * RMA 工单 - 复制/再次创建页（work/order/copy?details=源工单id）。
 *
 * 入口：工单列表点「复制」，先用 loadWorkOrderData 拉源工单，再洗掉不能复用的字段、
 * 提交时走 addWorkOrder 创建一张新工单。
 * 与 add / edit / rma_dialog 共用同一套 composables 与 rma 组件，本页保留的差异：
 * - loadWorkOrderData 会把审批/备注/状态/处理方式等清空（复制只带业务数据，不带审批结果）
 * - 配件明细复制时要把 workOrderId / id 置空，否则会被后端当成更新已存记录
 * - 源工单已完成（status === '2'）时重置为待处理
 * - 收款信息只在 problemType === '购买配件' 时提交；重发SKU 只在 handleType === '3' 时提交
 * - 不提交退款日期（refundDate: undefined，保持改造前口径）
 * - 采购配件工单与新增页一致：saveMode='stage'，随本次提交一起落库
 *
 * 代码分区（往下依次）：字典与选项 → 附件与视频 → 采购配件工单 → 索赔/审批联动
 * → 表单联动 → 提交/加载源工单 → 页面关闭与跳转
 *
 * 新增共性逻辑请优先放进 composables 或 components/rma，不要在四个页面里再复制一份。
 */
const route = useRoute();
const router = useRouter();
const emitter = inject('emitter');

// 数据持久化的key（当前页面只负责清理，不再写入）
const STORAGE_KEY = 'workOrderCopyFormData_' + route.query.details;

const state = reactive({
  priorityOptions: [
    {"label": "高", "value": "1"},
    {"label": "中", "value": "2"},
    {"label": "低", "value": "3"},
  ],
  attachmentUrls: [],
  editId: null,
  loading: false,
  saveLoading: false,
  orderList: [],
  platformSkuList: [],
  maxQty: 20,
  rmaForm: {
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
    shippingNum: '',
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
    resendMaterialSku: '',
    resendMaterialSkus: [],
    currency: '',
    buyerId: '',
  },
  // 视频相关字段由 useRmaVideoPreview 提供
  historyReasons: [],
  accessoriesList: [],
  // 采购配件工单暂存内容由 useRmaPurchaseTicket 提供
  lineInfo: null,                 // 订单不在系统内时 getLineInfo 返回的产品线信息
  approveRemarks: [],
  handlerStatus: 0,
  currency: '',
  azClaimVisible: false,
  azClaimStatus: false,
  resource: null,
  templateUrls: ["https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/001.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/002.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/003.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/004.png"],
})

const {
  rmaForm,
  editId,
  loading, saveLoading,
  priorityOptions,
  attachmentUrls,
  historyReasons,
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
  fetchCM, fetchServiceUsers, fetchAzAccounts, fetchSafetyIssueLines, fetchApproveRules, fetchWarehouseSkus,
  fetchComplaintType,
} = useRmaWorkOrderOptions({
  form: rmaForm,
  getOrderId: () => state.rmaForm.orderId,
  getResource: () => state.resource,
  getPlatformSku: () => state.rmaForm.sku,
  getMaterialSkus: () => state.rmaForm.materialSkus,
  getResendMaterialSkus: () => state.rmaForm.resendMaterialSkus,
  getExistingResendSkuString: () => state.rmaForm.resendMaterialSku,
  mergeExistingResend: true,
});

const dynamicRules = createWorkOrderRules({
  form: rmaForm,
  rmaFormRef,
  variant: 'page',
  safetyIssueLines,
});

// ===== 附件与视频预览 =====
const {removeAttachmentUrl} = useRmaAttachments({form: rmaForm, attachmentUrls});

const {currentVideo, videoDialogVisible, videoRef, handleVideoClick, handleVideoClose} = useRmaVideoPreview();

// ===== 采购配件工单（逻辑与新增工单页一致）=====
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
      buildDefaults: (item) => {
        const materialSkus = state.rmaForm.materialSkus || [];
        return {
          orderId: state.rmaForm.orderId || '',
          materialSku: materialSkus.join(','),
          materialSkus: materialSkus,
          lineName: item.lineName || state.rmaForm.lineName || '',
          lineId: item.productLineId || '',
          purchaseManagerAccount: item.ownerName || state.rmaForm.ownerName || '',
          purchaseManagerId: item.ownerId || '',
          afterSalesManagerAccount: item.afterSalesManagerName || '',
          afterSalesManagerId: item.afterSalesManagerId || '',
        };
      },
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
  appendAzClaim: true,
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

watch(() => state.azClaimStatus, (newVal, oldVal) => {
  if (newVal) {
    nextTick(() => {
      azClaimInfoRef.value.state.azAccounts = azAccounts.value || []
    })
  }
})

// A-Z 账号列表可能比订单/工单详情晚返回，加载完成后按原规则（归属在 A-Z 账号列表内）补判一次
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
  state.editId = route.query.details;
  loadWorkOrderData(state.editId);
  fetchServiceUsers();
  fetchAzAccounts();
  fetchSafetyIssueLines();
});

/**
 * 重置表单为「空工单」状态，并丢弃暂存的采购配件单。
 * 复制页在保存成功后也会调到这里，保证下一张复制单不会带着上一张的数据。
 */
function resetForm() {
  Object.assign(state.rmaForm, {
    "handleType": "",
    "complaintType": null,
    "problemType": null,
    "problemTypes": [],
    "problemDesc": "",
    "attachments": [],
    "refundAmount": null,
    "reShipmentAmount": null,
    "sku": "",
    "buyer": "",
    "phone": "",
    "state": "",
    "city": "",
    "address": "",
    "zipCode": "",
    "reason": null,
    "accessoriesSku": "",
    "accessoriesWarehouse": "",
    "accessoriesStatus": "",
    "accessoriesSource": "",
    "priority": "2",
    "shippingNum": "",
    "materialSkus": [],
    "refundTime": null,
    "status": "0",
    "approveUserId": "",
    "approveStatus": 0,
    "claimStatus": false,
    "isSafeProblem": false,
    "taskNo": "",
    "warehouse": "",
    "orderId": "",
    "buyerId": "",
    "thirdBuyerId": "",
    "platform": "",
    "country": "",
    "lineName": "",
    "ownerName": "",
    "takingAmount": null,
    "takingSource": "",
    "takingDate": "",
    "resendMaterialSku": "",
    "resendMaterialSkus": [],
    "currency": "",
  });
  resetPurchaseTicket();
}

/**
 * 提交复制出来的新工单（走 addWorkOrder，不是 editWorkOrder）。
 * ctx 里有几处按业务口径的裁剪，改动时要对照 add 页一起看：
 * - 收款信息（takingSource/Amount/Date）仅 problemType === '购买配件' 时提交
 * - 重发SKU 仅 handleType === '3' 时提交
 * - refundDate 不传，保持复制页改造前的口径
 * - purchaseInfo 只在用户暂存过采购单时才有值，未暂存传 undefined，避免空对象落库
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
        // 收款信息仅在「购买配件」时提交，其余情况置空
        takingSource: rmaForm.value.problemType === '购买配件' ? rmaForm.value.takingSource : '',
        takingAmount: rmaForm.value.problemType === '购买配件' ? rmaForm.value.takingAmount : '',
        takingDate: rmaForm.value.problemType === '购买配件' ? rmaForm.value.takingDate : '',
        // 重发SKU 仅在「重发」时提交
        resendMaterialSku: rmaForm.value.handleType === '3' ? rmaForm.value.resendMaterialSkus.join(',') : '',
        // 复制页不提交退款日期，保持改造前口径
        refundDate: undefined,
        resource: state.resource ?? 3,
        // 采购配件工单：只在用户暂存过采购单时提交（未暂存时丢弃，避免空对象落库）
        purchaseInfo: purchaseTicketExists.value ? purchaseInfo.value : undefined,
      },
    }),
    request: (params, files) => addWorkOrder(params, files),
    onSuccess: () => {
      goBack();
      removeFormData()
    },
  });
}

const disabledRefundDate = (date) => {
  return date.getTime() > Date.now();
};

/**
 * 拉取源工单详情，作为复制模板回填表单。
 *
 * 与 edit 页的 loadWorkOrderData 区别：这里是在「洗数据」——
 * 1. 数字型枚举转字符串（accessoriesStatus / accessoriesSource / priority）
 * 2. reason / approveRemark / approveStatus / handleType / approveUserId / status /
 *    resendMaterialSku 全部清空，复制单不能继承审核结果与处理结论
 * 3. 配件明细的 id / workOrderId 置空，提交时才会新增而不是更新原记录
 * 4. 源工单已完成（status === '2'）时改为待处理（'0'）
 * 5. attachments 移到 attachmentUrls，表单里留空数组
 */
async function loadWorkOrderData(id) {
  const loading = ElLoading.service({
    lock: true,
    text: '加载中...',
    background: 'rgba(0, 0, 0, 0.7)',
  });

  getDetail(id).then(res => {
    if (typeof res.data.accessoriesStatus === 'number')
      res.data.accessoriesStatus = res.data.accessoriesStatus.toString();
    if (typeof res.data.accessoriesSource === 'number')
      res.data.accessoriesSource = res.data.accessoriesSource.toString();
    if (typeof res.data.priority === 'number')
      res.data.priority = res.data.priority.toString();

    res.data.reason = '' // 初始化备注为空字符串
    res.data.approveRemark = '' // 初始化审核备注为空字符串
    res.data.approveStatus = 0 // 初始化审核状态为0
    res.data.handleType = '' // 初始化处理类型为空字符串
    res.data.approveUserId = '' // 初始化审核用户ID为空字符串
    res.data.status = '0' // 初始化状态为0
    res.data.resendMaterialSku = '' // 初始化重发SKU为空
    res.data.attachments = [];
    Object.assign(state.rmaForm, res.data);
    state.rmaForm.materialSkus = res.data.materialSku.split(',');
    state.rmaForm.problemTypes = res.data.problemType.split(',');
    state.rmaForm.problemDesc = ''
    state.rmaForm.currency = res.data.currency || ''
    state.currency = res.data.currency || ''
    state.resource = res.data.resource || null
    state.historyReasons = JSON.parse(res.data.reason || '[]')
    state.historyReasons = state.historyReasons.length > 0 ? state.historyReasons.reverse() : []
    state.rmaForm.lineName = res.data.lineName
    if (res.data.accessoriesList && res.data.accessoriesList.length > 0) {
      res.data.accessoriesList.forEach(a => {
        a.workOrderId = null
        a.id = null
      })
      state.accessoriesList = [...res.data.accessoriesList]
    }
    if (res.data.status === '2') {
      state.rmaForm.status = '0'
    }
    state.approveRemarks = res.data.approveRemark ? res.data.approveRemark.split('<br>') : []
    state.rmaForm.handlerId = localStorage.getItem('x-id')
  }).finally(() => {
    fetchComplaintType();
    fetchWarehouseSkus()
    loading.close();
  });
}

/**
 * 关闭当前标签页（不保存）：重置表单 → 通知列表刷新并回退 → 移除标签。
 */
function closePage() {
  resetForm()
  goBack()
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

/**
 * 「是否修改处理人」联动：选「是」(1) 时默认带出服务人里 isDefault === '1' 的那个人，
 * 选「否」(0) 时把 handlerId 置空，由后端保留原处理人。
 */
function handlerStatusChange() {
  if (state.handlerStatus === 1) {
    state.rmaForm.handlerId = serviceUserOptions.value.find(i => i.isDefault === "1")?.id
  } else {
    state.rmaForm.handlerId = null
  }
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
