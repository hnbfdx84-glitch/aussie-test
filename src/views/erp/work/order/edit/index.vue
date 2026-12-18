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
                <el-button v-if="rmaForm.recordCount > 0"
                           type="danger" size="small" circle
                           style="margin-left: 10px;"
                           @click="returnRecord">退
                </el-button>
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
                :template-urls="templateUrls" @approve="handleApprove"/>
            <rma-taking-fields :form="rmaForm" @approve="handleApprove"/>
            <rma-claim-switches
                v-model:az-claim-status="azClaimStatus"
                :form="rmaForm"
                :az-claim-visible="azClaimVisible"
                :claim-disabled="claimIsDisabled"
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
            <rma-section-header
                :title="rmaForm.handleType === '4' ? '补发配件' : '购买配件'"
                :icon="Location">
              <template #extra>
                <span v-if="rmaForm.handleType === '4' && purchaseTicketExists" class="purchase-ticket-badge"
                      title="该工单存在采购配件工单，点击查看/编辑" @click="openPurchaseTicket">配</span>
              </template>
            </rma-section-header>
          </template>
          <el-row :gutter="20">
            <el-col :span="24">
              <Accessories ref="accessoriesRef" :country="rmaForm.country"
                           :is-edit="true" :acc-list="accessoriesList" :is-purchase="rmaForm.handleType === '7'"
                           @handleApprove="handleApprove"/>
            </el-col>
          </el-row>

          <el-row :gutter="20" v-if="rmaForm.handleType === '4' && purchaseTicketExists">
            <el-col :span="8">
              <el-form-item label="配件批次号" prop="accessoriesBatchNo">
                <el-input v-model="rmaForm.accessoriesBatchNo" placeholder="暂无配件批次号" style="width: 100%" disabled/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="选仓订单号" prop="selectionOrderNo">
                <el-input v-model="rmaForm.selectionOrderNo" placeholder="暂无选仓订单号" style="width: 100%" disabled/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="配件ETA日期" prop="etaDate">
                <el-input v-model="rmaForm.etaDate" placeholder="暂无配件ETA日期" style="width: 100%" disabled/>
              </el-form-item>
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
              <el-form-item label="历史备注：" prop="historyReasons">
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
          <el-button type="primary" @click="saveWorkOrder" :loading="saveLoading">保存</el-button>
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
  <purchase-dialog v-model="purchaseDialogVisible" :initial-info="purchaseDialogInitialInfo"
                   @savePurchaseInfo="handlePurchaseInfoSave"/>
</template>

<script setup>
import {
  inject,
  nextTick,
  onActivated,
  onMounted,
  reactive,
  ref,
  toRef,
  toRefs, watch,
} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {Document, Edit, Location, QuestionFilled, Warning} from '@element-plus/icons-vue';
import {ElLoading, ElMessage, ElMessageBox} from 'element-plus';
import {editWorkOrder, getDetail, getLineInfo} from "@/api/amazon/order/workOrder.js";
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
  createRmaForm,
  createWorkOrderRules,
  useRmaAttachments,
  useRmaFormChangeHandlers,
  useRmaVideoPreview,
  useRmaWorkOrderOptions,
} from "@/views/erp/work/order/composables/useRmaWorkOrderForm.js";
import {buildWorkOrderParams, useRmaWorkOrderSubmit} from "@/views/erp/work/order/composables/useRmaWorkOrderSave.js";
import {normalizePurchaseInfo, useRmaPurchaseTicket} from "@/views/erp/work/order/composables/useRmaPurchaseTicket.js";
import {
  normalizeAzClaimList,
  useRmaApprove,
  useRmaClaimLinkage,
} from "@/views/erp/work/order/composables/useRmaClaimAndApprove.js";

/**
 * RMA 工单 - 编辑页（work/order/edit?id=xxx）。
 *
 * 入口：工单列表点「编辑」，工单 id 放在 route.query.details。
 * 与 add / copy / rma_dialog 共用同一套 composables 与 rma 组件，本页保留的差异：
 * - 初始处理方式固定为「部分退款」（createRmaForm({handleType: '1'})）
 * - 打开时用 loadWorkOrderData 回填全量详情，并把数字型枚举转成字符串
 *   （handleType / status / priority 等下游都按字符串比较）
 * - A-Z 账号要等 fetchAzAccounts 返回后再算一次显隐（fetchAzAccountsWithVisibility）
 * - 采购配件工单 saveMode='immediate' + stageNewTicket：已有采购单改动即时落库，
 *   原本没有采购单时先暂存，随工单一起提交（见 useRmaPurchaseTicket）
 * - 提交走 editWorkOrder，且保存前会确认「是否更新处理人」
 *
 * 代码分区（往下依次）：字典与选项 → 附件与视频 → 采购配件工单 → 索赔/审批联动
 * → 表单联动 → 提交/加载详情 → 页面关闭与跳转
 *
 * 新增共性逻辑请优先放进 composables 或 components/rma，不要在四个页面里再复制一份。
 */
const route = useRoute();
const router = useRouter();
const emitter = inject('emitter');

// 数据持久化的key（当前页面只负责清理，不再写入，保留常量便于兼容历史遗留数据）
const STORAGE_KEY = 'workOrderEditFormData_' + route.query.details;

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
  approveStatus: null,
  orderList: [],
  platformSkuList: [],
  maxQty: 20,
  // 编辑页初始处理方式为部分退款
  rmaForm: createRmaForm({handleType: '1'}),
  historyReasons: [],
  accessoriesList: [],
  approveRemarks: [],
  handlerStatus: 0,
  defaultHandlerId: '',
  claimIsDisabled: false,
  currency: '',
  azClaimVisible: false,
  azClaimStatus: false,
  resource: null,
  lineInfo: null, // 订单行拿不到时 getLineInfo 兜底，供采购配件弹窗回填 id
  templateUrls: ["https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/001.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/002.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/003.png",
    "https://aussie-resource.oss-cn-hongkong.aliyuncs.com/image/template/004.png"],
})

const {
  rmaForm,
  editId,
  orderList,
  platformSkuList,
  loading, saveLoading,
  priorityOptions,
  attachmentUrls,
  historyReasons,
  approveRemarks,
  accessoriesList,
  handlerStatus,
  claimIsDisabled,
  azClaimVisible,
  azClaimStatus,
  resource,
  templateUrls,
} = toRefs(state);

const emit = defineEmits(['close']);

const rmaFormRef = ref();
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
  fetchComplaintType, fetchResendOrders,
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

// 编辑页：A-Z 账户加载完成后需要重新算一次 A-Z 索赔区块的显隐（新增/复制页没有这个动作）
async function fetchAzAccountsWithVisibility() {
  await fetchAzAccounts();
  azClaimVisible.value = azAccounts.value.indexOf(state.rmaForm.buyerId) !== -1;
}

// ===== 附件与视频预览 =====
const {removeAttachmentUrl} = useRmaAttachments({form: rmaForm, attachmentUrls});

const {currentVideo, videoDialogVisible, videoRef, handleVideoClick, handleVideoClose} = useRmaVideoPreview();

// ===== 采购配件工单 =====
const {
  purchaseDialogVisible, purchaseDialogInitialInfo, purchaseInfo, purchaseTicketExists,
  purchaseInfoForSubmit, purchaseTicketStaged, openPurchaseTicket, handlePurchaseInfoSave, takeAccessoriesSnapshot,
} = useRmaPurchaseTicket({
  form: rmaForm,
  accessoriesRef,
  orderInfoList,
  getOrderId: () => state.rmaForm.orderId,
  // 初始化内容：只需要订单号+仓库SKU，产品线/采购负责人/售后负责人由订单信息推出
  buildDefaults: (item) => ({
    workOrderId: state.editId || null,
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
  saveMode: 'immediate',
  // 工单原本没有采购单时先暂存，随工单编辑一起提交；已有采购单的修改仍然保存即落库
  stageNewTicket: true,
  syncNotice: true,
  resetMode: 'dismissed',
  resetLineInfo: toRef(state, 'lineInfo'),
  manualOpenWhenExists: true,
});

// ===== 索赔联动 =====
const {handleClaimStatusChange, handleAZClaimStatusChange} = useRmaClaimLinkage({
  form: rmaForm,
  claimInfoRef,
  azClaimInfoRef,
  getOrderId: () => state.rmaForm.orderId,
  getAzClaimStatus: () => state.azClaimStatus,
  appendClaim: true,
  appendAzClaim: true,
});

// ===== 审批规则 =====
const {
  handleApprove, handleApproveStatusChange, handleSafeProblemStatusChange,
  changeAZClaimStatus, handleResendMaterialSkusChange, handleBuyerIdChange,
  editSaveApprove,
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
  variant: 'edit',
});

// ===== 表单联动 =====
const {handleTypeChange, handleMaterialSkuChange} = useRmaFormChangeHandlers({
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
  onAfterTypeChange: () => {
    // 处理方式不再是补发配件但仍有采购配件单时，提醒去取消
    if (purchaseTicketExists.value && state.rmaForm.handleType !== '4') {
      ElMessageBox.alert('该工单存在采购配件工单，请到采购配件工单列表取消对应的采购配件单', '提示', {
        confirmButtonText: '知道了',
        type: 'warning',
      }).catch(() => {
      });
    }
  },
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

onMounted(() => {
  resetForm();
  fetchStatusType();
  fetchHandleType();
  fetchCM();
  fetchCountryCode();
  fetchPlatformList();
  fetchBuyerIdList();
  fetchApproveRules();
  fetchServiceUsers();
  fetchAzAccountsWithVisibility();
  fetchSafetyIssueLines();
  state.editId = route.query.details;
  if (state.editId) {
    loadWorkOrderData(state.editId);
  }
});

onActivated(() => {
  if (route.query.wRefresh) {
    loadWorkOrderData(state.editId);
    resetRouter()
  }
})

watch(() => state.azClaimStatus, (newVal, oldVal) => {
  if (newVal) {
    nextTick(() => {
      azClaimInfoRef.value.state.azAccounts = azAccounts.value || []
    })
  }
})

/**
 * 去掉 URL 上的 wRefresh 标记。
 * onActivated 判断到 wRefresh 后会重拉详情，重拉完必须把标记清掉，
 * 否则返回本页时 kept-alive 的激活钩子会反复触发详情加载。
 */
function resetRouter() {
  const nextQuery = {...router.currentRoute.value.query}
  if (nextQuery.wRefresh) {
    delete nextQuery.wRefresh
    router.replace({
      path: router.currentRoute.value.path,
      query: nextQuery,
    })
  }
}

/**
 * 重置表单为「空工单」状态（处理方式回到部分退款）。
 * 只重置表单字段，不清 historyReasons / accessoriesList 等详情回填出来的数据——
 * 那些值由 loadWorkOrderData 覆盖。
 */
function resetForm() {
  Object.assign(state.rmaForm, {
    "handleType": "1",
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
  });
}

/**
 * 保存入口：先处理「处理人是否变更」的确认，再真正提交。
 * 用户在确认框点「否」时把处理人还原成详情里的原值（defaultHandlerId），
 * 无论确认与否 finally 里都会继续保存，不会因为取消确认而丢掉本次编辑。
 */
function saveWorkOrder() {
  if (state.editId !== null) {
    if (state.defaultHandlerId && state.defaultHandlerId !== state.rmaForm.handlerId) {
      ElMessageBox.confirm('是否更新处理人？', '处理人变更提醒', {
        confirmButtonText: '是',
        cancelButtonText: '否',
        confirmButtonClass: 'my-confirm-btn',
        cancelButtonClass: 'my-cancel-btn',
        type: 'warning'
      }).then(() => {
      }).catch((action) => {
        if (action !== 'confirm')
          state.rmaForm.handlerId = state.defaultHandlerId
      }).finally(() => saveOrder());
    } else {
      saveOrder()
    }
  } else {
    ElMessage.error('工单id为空，无法保存编辑')
  }
}

/**
 * 提交编辑工单。
 * ctx.purchaseInfo 用 purchaseInfoForSubmit：只有本次新增、尚未落库的采购单才会带出；
 * 已有采购单的修改在采购弹窗保存时就已经落库，这里不能重复提交。
 */
function saveOrder() {
  const approveStatus = editSaveApprove();
  if (state.approveStatus === 3 && state.rmaForm.approveStatus === 0 && approveStatus === 1) {
    ElMessageBox.confirm('达到审核标准，是否需要二次审核？', '审核提醒', {
      confirmButtonText: '是',
      cancelButtonText: '否',
      confirmButtonClass: 'my-confirm-btn',
      cancelButtonClass: 'my-cancel-btn',
      type: 'warning'
    }).then(() => {
      state.rmaForm.approveStatus = approveStatus
      handleApproveStatusChange()
      submitOrder()
    }).catch(() => submitOrder())
  } else {
    submitOrder()
  }
}

function submitOrder() {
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
        id: route.query.details,
        resource: state.resource ?? 3,
        // 采购配件工单：只提交本次新增、还没落库的那份；已有采购单的修改已在弹窗保存时落库
        purchaseInfo: purchaseInfoForSubmit.value,
      },
    }),
    request: (params, files) => editWorkOrder(params, files),
    onSuccess: () => {
      goBack();
      removeFormData();
      loadWorkOrderData(route.query.details)
    },
  });
}

const disabledRefundDate = (date) => {
  return date.getTime() > Date.now();
};

/**
 * 拉取工单详情并回填整页表单（编辑页最核心的数据入口）。
 *
 * 处理顺序上有几处强依赖，调整时注意：
 * 1. 数字型枚举统一转字符串，否则 el-select / 条件判断（handleType === '4'）会失配
 * 2. attachments 移到 attachmentUrls，表单里留空数组，避免附件组件重复渲染已存文件
 * 3. 索赔/A-Z 索赔要等卡片渲染完（nextTick）再调子组件 initWithClaimInfoList
 * 4. 配件列表要等 orderInfoList / lineInfo 就绪后再赋值：补发配件+暂时无货会立刻弹出采购弹窗，
 *    若此时订单行还没回来，buildDefaults 只能靠 rmaForm 的 name 兜底，id 会空
 * 5. takeAccessoriesSnapshot 必须放在配件赋值之后：配件子组件初始化完成后拍快照，
 *    后面才能通过快照差异判断用户有没有动过配件信息
 * 6. purchaseTicketStaged 每次加载都要重置，否则换工单时会把上一单的暂存标记带过来
 */
async function ensurePurchaseLineInfo() {
  const materialSkus = state.rmaForm.materialSkus || [];
  const sku = materialSkus[0];
  if (!sku) {
    return;
  }
  const matched = (orderInfoList.value || []).find(i => materialSkus.includes(i.materialSku));
  if (matched?.productLineId && matched?.ownerId && matched?.afterSalesManagerId) {
    return;
  }
  const res = await getLineInfo(sku);
  if (res.data?.[0]) {
    state.lineInfo = res.data[0];
  }
}

async function loadWorkOrderData(id) {
  const loading = ElLoading.service({
    lock: true,
    text: '加载中...',
    background: 'rgba(0, 0, 0, 0.7)',
  });

  try {
    const res = await getDetail(id);
    if (typeof res.data.handleType === 'number')
      res.data.handleType = res.data.handleType.toString();
    if (typeof res.data.accessoriesStatus === 'number')
      res.data.accessoriesStatus = res.data.accessoriesStatus.toString();
    if (typeof res.data.accessoriesSource === 'number')
      res.data.accessoriesSource = res.data.accessoriesSource.toString();
    if (typeof res.data.priority === 'number')
      res.data.priority = res.data.priority.toString();
    if (typeof res.data.status === 'number')
      res.data.status = res.data.status.toString();
    Object.assign(state.attachmentUrls, res.data.attachments);
    res.data.attachments = [];
    Object.assign(state.rmaForm, res.data);
    state.rmaForm.isSafeProblem = res.data.isSafeProblem === 1
    state.rmaForm.materialSkus = res.data.materialSku ? res.data.materialSku.split(',') : [];
    state.rmaForm.currency = res.data.currency || ''
    state.currency = res.data.currency || ''
    state.approveStatus = res.data.approveStatus || null
    state.historyReasons = res.data.remarkList
    state.rmaForm.lineName = res.data.lineName
    state.rmaForm.reason = ''
    state.lineInfo = null
    // 采购配件工单：详情接口返回（兼容数组返回）
    purchaseInfo.value = normalizePurchaseInfo(res.data.purchaseInfo)
    // 换了一个工单，上一单的暂存标记不能带过来（否则会把空对象当成待提交的采购单）
    purchaseTicketStaged.value = false
    state.approveRemarks = res.data.approveRemark ? res.data.approveRemark.split('<br>') : []
    state.defaultHandlerId = res.data.handlerId || ''
    state.azClaimVisible = azAccounts.value.indexOf(state.rmaForm.buyerId) !== -1
    state.resource = res.data.resource || null
    if (res.data.claimInfoList && res.data.claimInfoList.length > 0) {
      state.claimIsDisabled = true
      state.rmaForm.claimStatus = true
      nextTick(() => {
        if (claimInfoRef.value) {
          claimInfoRef.value.initWithClaimInfoList(res.data.claimInfoList)
        } else {
          console.warn('claimInfo组件未渲染，无法设置仓库索赔信息');
        }
      })
    }
    handleClaimStatusChange()

    if (res.data.azClaimInfoList && res.data.azClaimInfoList.length > 0) {
      state.azClaimVisible = true
      state.azClaimStatus = true
      nextTick(() => {
        if (azClaimInfoRef.value) {
          azClaimInfoRef.value.initWithClaimInfoList(normalizeAzClaimList(res.data.azClaimInfoList))
        } else {
          console.warn('azClaimInfo组件未渲染，无法设置仓库索赔信息');
        }
      })
    }
    handleAZClaimStatusChange()

    nextTick(() => {
      if (shippingInfoRef.value) {
        shippingInfoRef.value.initWithShippingInfoList(res.data.shippingNums || [], res.data.shippingNum || '')
      }
    })

    if (res.data.resendMaterialSku) {
      state.rmaForm.resendMaterialSkus = res.data.resendMaterialSku.split(',')
    }

    // 先拉订单行 / 产品线 id，再赋配件列表，避免采购弹窗自动弹出时 id 为空
    await fetchWarehouseSkus()
    await ensurePurchaseLineInfo()
    state.accessoriesList = res.data.accessoriesList

    // 配件子组件初始化完成后再拍快照，用于判断用户后续是否改动过配件信息
    takeAccessoriesSnapshot()
  } finally {
    fetchComplaintType();
    loading.close();
  }
}

/**
 * 关闭当前标签页：重置表单 → 通知列表刷新并回退 → 移除标签。
 * 与 saveOrder 成功后走的 goBack 区别是本函数会 resetForm，
 * 用于「取消/关闭」这类不保存的场景。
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
 * 跳到退件记录页，并把当前工单的订单号作为 wOrderId 带过去做预筛。
 */
function returnRecord() {
  router.push({
    path: '/return/records',
    query: {
      title: '退件记录',
      path: '/return/records',
      wOrderId: state.rmaForm.orderId,
    }
  })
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

/* 存在采购配件工单时的「配」标识 */
.purchase-ticket-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-left: 8px;
  border-radius: 50%;
  background-color: #f56c6c;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  user-select: none;
}

.purchase-ticket-badge:hover {
  background-color: #f78989;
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

<style>
/* 深度选择器突破scoped限制，修改自定义按钮类的样式 */
.my-confirm-btn {
  background-color: #fff !important; /* 自定义确认按钮颜色 */
  border-color: #dcdfe6 !important;
  color: #000 !important;
}

.my-confirm-btn:hover {
  background-color: #fcf0dd !important; /* hover状态颜色 */
  border-color: #fcf0dd !important;
  color: #ff7315 !important;
}

.my-cancel-btn {
  background-color: #ff7315 !important; /* 自定义取消按钮颜色 */
  border-color: #ff7315 !important;
  color: #fff !important;
}

.my-cancel-btn:hover {
  background-color: #ffc59e !important;
  border-color: #ffc59e !important;
}
</style>
