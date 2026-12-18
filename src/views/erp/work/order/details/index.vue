<template>
  <div class="work-order-detail-page">
    <div class="work-order-detail">
      <!-- 基本信息区域 -->
      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="订单信息" :icon="Document">
            <template #extra>
              <el-button v-if="workOrderData.status !== 2"
                         type="danger" size="small"
                         v-hasPerm="'erp:workOrder:edit'"
                         style="margin-left: auto;"
                         @click="editRow">编辑
              </el-button>
            </template>
          </rma-section-header>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="订单号">
              <el-link v-if="workOrderData.resource"
                       :type="workOrderData.isRepeated ? 'danger' : 'default'"
                       @click="jumpToOrderList"
                       :style="{backgroundColor: workOrderData.resource === 1 ? '#DDEBF7' : workOrderData.resource
                       === 2 ? '#D8D8D8' : '', paddingLeft: '5px', paddingRight: '5px'}">
                {{ workOrderData.orderId }}
              </el-link>
              <span v-else>{{ workOrderData.orderId }}</span>
              <copy v-if="workOrderData.orderId" class="" @click.stop="CopyText(workOrderData.orderId)"
                    title='复制订单号'
                    theme="outline" size="14" style="margin-left: 5px;"
                    fill="#409EFF" :strokeWidth="3"/>
              <el-button v-if="workOrderData.recordCount > 0"
                         type="danger" size="small" circle
                         style="margin-left: 10px;"
                         @click="returnRecord">退
              </el-button>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="平台SKU">
              <el-input v-model="workOrderData.sku" disabled style="border: none; box-shadow: none;" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="问题件仓库SKU">
              <el-input v-model="workOrderData.materialSku" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="BuyerID">
              <el-input v-model="workOrderData.thirdBuyerId" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="归属">
              <el-input v-model="workOrderData.buyerId" disabled style="border: none; box-shadow: none;" />
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="false">
            <el-form-item label="平台">
              <el-input v-model="workOrderData.platform" disabled style="border: none; box-shadow: none;" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="国家">
              <el-input v-model="workOrderData.country" disabled style="border: none; box-shadow: none;" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="仓库">
              <el-input v-model="workOrderData.warehouse" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="产品线">
              <el-input v-model="workOrderData.lineName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="采购负责人">
              <el-input v-model="workOrderData.ownerName" disabled style="border: none; box-shadow: none;" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="采购主管">
              <el-input v-model="workOrderData.deptManagerName" disabled style="border: none; box-shadow: none;" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="运营负责人">
              <el-input v-model="workOrderData.operatorName" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="下单时间">
              <el-input v-model="workOrderData.orderCreateTime" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>

      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="RMA问题明细" :icon="Edit"/>
        </template>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="投诉类型（一级）">
              <el-input v-model="workOrderData.complaintType" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="投诉类型（二级）">
              <el-input v-model="workOrderData.problemType" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="问题产品数量">
              <el-input v-model="workOrderData.problemQty" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="问题描述">
              <el-input
                  v-model="workOrderData.problemDesc"
                  type="textarea"
                  :autosize="{ minRows: 3, maxRows: 6 }"
                  disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="workOrderData.problemType === '购买配件'">
            <el-form-item label="收款金额">
              <el-input v-model="workOrderData.takingAmount" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="workOrderData.problemType === '购买配件'">
            <el-form-item label="收款来源">
              <el-input v-model="workOrderData.takingSource" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="workOrderData.problemType === '购买配件'">
            <el-form-item label="收款日期">
              <el-input v-model="workOrderData.takingDate" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="处理方式" prop="handleType">
              <el-input v-model="workOrderData.handleTypeName" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="是否需要索赔" prop="claim">
              <el-checkbox disabled v-model="claimStatus"/>
            </el-form-item>
          </el-col>
          <el-col :span="3" v-if="azClaimStatus">
            <el-form-item label="A-Z索赔" prop="azClaim">
              <el-checkbox disabled v-model="azClaimStatus"/>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="Safety Issue" prop="isSafeProblem">
              <el-checkbox disabled v-model="workOrderData.isSafeProblem"/>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="workOrderData.isSafeProblem">
            <el-form-item label="Task No." prop="taskNo">
              <el-input v-model="workOrderData.taskNo" disabled style="border: none; box-shadow: none;"/>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="workOrderData.handleType === 1 || workOrderData.handleType === 5
            || workOrderData.handleType === 2 || workOrderData.handleType === 6">
            <el-form-item label="退款金额">
              <el-input v-model="workOrderData.refundAmount" disabled style="width: 70%"/>
              -
              <el-input v-model="workOrderData.currency" disabled style="width: 28%"/>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="workOrderData.handleType === 1 || workOrderData.handleType === 5
            || workOrderData.handleType === 2 || workOrderData.handleType === 6">
            <el-form-item label="退款时间">
              <el-input v-model="workOrderData.refundTime" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="workOrderData.handleType === 3">
            <el-form-item label="重发仓库SKU">
              <el-input v-model="workOrderData.resendMaterialSku" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="workOrderData.attachments && workOrderData.attachments.length > 0">
              <div class="attachments-display">
                <span v-if="imgList.length > 0">图片：</span>
                <el-image
                    v-for="(img, idx) in imgList"
                    :key="idx"
                    :src="img"
                    :preview-src-list="imgList"
                    :initial-index="idx"
                    fit="cover"
                    hide-on-click-modal
                    style="width:80px;height:80px;margin-right:12px;border-radius:4px;cursor:pointer;"
                    :z-index="2000"
                    preview-teleported
                />
                <span v-if="videoList.length > 0">视频：</span>
                <video
                    v-for="(video, idx) in videoList"
                    :key="idx"
                    :src="video"
                    style="width:80px;height:80px;margin-right:12px;border-radius:4px;cursor:pointer;"
                    @click="handleVideoClick(video, idx)"
                />
              </div>
          </el-col>
        </el-row>
      </el-card>

      <rma-claim-cards :claim-status="claimStatus" :az-claim-status="azClaimStatus">
        <template #claim>
          <claim-info ref="claimInfoRef" :is-disabled="true"/>
        </template>
        <template #azClaim>
          <az-claim-info ref="azClaimInfoRef" :is-disabled="true"/>
        </template>
      </rma-claim-cards>

      <el-card v-if="workOrderData.handleType === 4 || workOrderData.handleType === 7" class="form-section-card">
        <template #header>
          <rma-section-header :title="workOrderData.handleType === 4 ? '补发配件' : '购买配件'" :icon="Location">
            <template #extra>
              <span v-if="workOrderData.handleType === 4 && purchaseTicketExists" class="purchase-ticket-badge"
                    title="该工单存在采购配件工单，点击查看/编辑" @click="openPurchaseTicket">配</span>
            </template>
          </rma-section-header>
        </template>
        <el-row :gutter="20">
          <el-col :span="24">
            <Accessories ref="accessoriesRef" :country="workOrderData.country" :is-detail="true"
                         :is-edit="true" :is-purchase="workOrderData.handleType === 7"
                         :acc-list="workOrderData.accessoriesList"/>
          </el-col>
        </el-row>

        <el-row :gutter="20" v-if="workOrderData.handleType === 4 && purchaseTicketExists">
          <el-col :span="8">
            <el-form-item label="配件批次号" prop="accessoriesBatchNo">
              <el-input v-model="workOrderData.accessoriesBatchNo" placeholder="暂无配件批次号" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="选仓订单号" prop="selectionOrderNo">
              <el-input v-model="workOrderData.selectionOrderNo" placeholder="暂无选仓订单号" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="配件ETA日期" prop="etaDate">
              <el-input v-model="workOrderData.etaDate" placeholder="暂无配件ETA日期" style="width: 100%" disabled/>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="地址">
              <el-input v-model="workOrderData.address" disabled/>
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
            <el-form-item label="退件/补发等跟踪号">
              <div v-if="shippingNums.some(item => item.shippingNum)">
                <div v-for="item in shippingNums" :key="item.shippingNum">
                  <el-link
                      v-if="item.shippingNum"
                      :href="item.href ? item.href : `https://www.track718.us/zh-CN/detail?nums=${item.shippingNum}`"
                      target="_blank"
                      type="primary"
                  >
                    {{ item.shippingNum }}
                  </el-link>
                  <el-tag v-if="item.shippingStatus" style="margin-left: 5px;" type="success">{{ item.shippingStatus }}</el-tag>
                </div>
              </div>
              <div v-else-if="shipNums && shipNums.length > 0">
                <div v-for="s in shipNums" :key="s">
                  <el-link
                      v-if="s"
                      :href="`https://www.track718.us/zh-CN/detail?nums=${s}`"
                      target="_blank"
                      type="primary"
                  >
                    {{ s }}
                  </el-link>
                </div>
              </div>
              <span v-else>-</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="历史备注：" prop="historyReasons">
              <el-scrollbar height="200px" v-if="historyReasons.length > 0">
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
            <el-form-item label="状态">
              <el-input v-model="workOrderData.statusName" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="优先级">
              <el-input :model-value="priorityText(workOrderData.priority)" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="处理人">
              <el-input :model-value="workOrderData.handler" disabled/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="审核人：" prop="approveUserId">
              <el-text v-if="workOrderData.approveStatus !== 0" type="danger">{{
                  workOrderData.approveAccount
                }}
              </el-text>
              <span v-else>-</span>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="审核结果：" prop="approveStatus">
              <el-text v-if="workOrderData.approveStatus === null ||workOrderData.approveStatus === 0">-</el-text>
              <el-text v-else :type="workOrderData.approveStatus === 1 ? 'warning' : (workOrderData.approveStatus === 2 ?
              'success' : 'danger')">{{
                  workOrderData.approveStatus === 1 ? '待审核' : (workOrderData.approveStatus === 2 ? '已通过' : '已拒绝')
                }}
              </el-text>
              <el-button v-if="workOrderData.approveStatus !== 0"
                         v-hasPerm="'erp:workOrder:approve'" type="primary"
                         @click="approveDialogVisible = true"
                         style="margin-left: 20px">审核
              </el-button>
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
      <el-card class="form-section-card">
        <template #header>
          <rma-section-header title="操作日志" :icon="Edit"/>
        </template>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-scrollbar max-height="300px">
              <el-timeline v-if="logData != null && logData.length > 0">
                <el-timeline-item v-for="(item, index) in logData" :key="index" color="#0bbd87"
                                  :timestamp="item.createTime" placement="top">
                  <el-card>
                    <h4>{{ item.opName }} -- {{ item.content }}</h4>
                    <div v-if="item.keyword" style="margin-top: 8px">{{ item.keyword }}</div>
                  </el-card>
                </el-timeline-item>
              </el-timeline>
              <div style="text-align: center;font-size: 14px" v-else>
                <p>暂无日志</p>
              </div>
            </el-scrollbar>
          </el-col>
        </el-row>
      </el-card>
    </div>
  </div>
  <!-- 添加预览功能 -->
  <rma-video-dialog v-model="dialogVisible" ref="videoDialogRef"/>
  <el-dialog
      v-model="approveDialogVisible"
      title="审批操作"
      width="40%"
      append-to-body
  >
    <el-form-item label="备注">
      <el-input
          v-model="state.approveRemark"
          type="textarea"
          :autosize="{ minRows: 3, maxRows: 6 }"
          placeholder="请输入审批备注（最多500字）"
          maxlength="500"
          show-word-limit
          style="width: 100%"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="success" @click="approveWorkOrder(2)" :loading="approveLoading"
                 style="margin-left: 20px">Approved
      </el-button>
      <el-button type="danger" @click="approveWorkOrder(3)" :loading="approveLoading">Not Approved</el-button>
    </el-form-item>
  </el-dialog>
  <!-- 采购配件工单弹窗 -->
  <purchase-dialog v-model="purchaseDialogVisible" :initial-info="purchaseDialogInitialInfo"
                   @savePurchaseInfo="handlePurchaseInfoSave"/>
</template>

<script setup>
import {computed, inject, nextTick, onActivated, onMounted, reactive, ref, toRefs} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {Document, Edit, Location, QuestionFilled, Warning} from '@element-plus/icons-vue';
import {ElLoading, ElMessage} from 'element-plus';
import {approveWorkerOrder, getDetail, getLogs} from "@/api/amazon/order/workOrder.js";
import {onDeactivated} from "@vue/runtime-core";
import Accessories from "@/views/erp/work/order/components/accessories.vue";
import PurchaseDialog from "@/views/erp/work/order/components/purchaseDialog.vue";
import ClaimInfo from "@/views/erp/work/order/components/claimInfo.vue";
import AzClaimInfo from "@/views/erp/work/claim/components/azClaimInfo.vue";
import RmaSectionHeader from "@/views/erp/work/order/components/rma/RmaSectionHeader.vue";
import RmaClaimCards from "@/views/erp/work/order/components/rma/RmaClaimCards.vue";
import RmaVideoDialog from "@/views/erp/work/order/components/rma/RmaVideoDialog.vue";
import {normalizeAzClaimList} from "@/views/erp/work/order/composables/useRmaClaimAndApprove.js";
import {normalizePurchaseInfo, useRmaPurchaseTicket} from "@/views/erp/work/order/composables/useRmaPurchaseTicket.js";
import CopyText from "@/utils/copy_text.js";
import {Copy} from "@icon-park/vue-next";

/**
 * RMA 工单 - 详情页（work/order/details?id=xxx）。
 *
 * 入口：工单列表点「详情」，工单 id 放在 route.query.details。
 * 与 add / edit / copy / rma_dialog 共用一套 composables 与 rma 组件，本页的差异：
 * - 纯展示 + 审核，不维护可提交的表单，因此没有接 useRmaWorkOrderSubmit /
 *   useRmaFormChangeHandlers，只复用 normalizeAzClaimList / normalizePurchaseInfo 等
 * - 采购配件工单只在这里查看/修改：autoPopup=false（不自动弹）+ saveMode='immediate'
 * - 生命周期用 onActivated 而不是 onMounted：页面是 kept-alive 的，
 *   每次从列表进入都要重新拉详情与日志；onDeactivated 清空数据，避免下一条工单闪出旧内容
 *
 * 代码分区（往下依次）：采购配件工单 → 生命周期 → 审核 → 详情加载 → 页面跳转
 */
const route = useRoute();
const router = useRouter();

const emitter = inject('emitter');
const accessoriesRef = ref(null);
const claimInfoRef = ref();
const azClaimInfoRef = ref();
const videoDialogRef = ref();

// ===== 采购配件工单 =====
// 详情页只看/改采购单：不自动弹出，点保存直接调接口
const {
  purchaseInfo,
  purchaseTicketExists,
  purchaseDialogVisible,
  purchaseDialogInitialInfo,
  openPurchaseTicket,
  handlePurchaseInfoSave,
} = useRmaPurchaseTicket({
  form: ref({handleType: '', materialSkus: []}),
  accessoriesRef,
  getOrderId: () => state.workOrderData.orderId,
  autoPopup: false,
  saveMode: 'immediate',
});

const state = reactive({
  approveLoading: false,
  approveDialogVisible: false,
  workOrderData: {},
  imgList: [],
  videoList: [],
  dialogVisible: false,
  currentVideo: '',
  historyReasons: [],
  approveRemarks: [],
  approveStatus: 0,
  accessoriesList: [],
  approveRemark: '',
  logData: [],
  claimStatus: false,
  azClaimStatus: false,
  shippingNums: [],
  shipNums: [],
});

const {
  workOrderData,
  imgList,
  videoList,
  dialogVisible,
  approveDialogVisible,
  currentVideo,
  historyReasons, approveRemarks,
  approveLoading,
  approveStatus,
  accessoriesList,
  logData,
  claimStatus, azClaimStatus, shippingNums, shipNums
} = toRefs(state);

const loading = ElLoading.service({
  lock: true,
  text: '加载中...',
  background: 'rgba(0, 0, 0, 0.7)',
});

onActivated(() => {
  const detailsId = route.query.details;
  if (detailsId) {
    loadWorkOrderDetails(detailsId);
    fetchLogs(detailsId);
  } else {
    ElMessage.error('缺少工单ID参数');
  }
})

onDeactivated(() => {
  state.workOrderData = {};
})

// onMounted(() => {
//   const detailsId = route.query.details;
//   if (detailsId) {
//     loadWorkOrderDetails(detailsId);
//   } else {
//     ElMessage.error('缺少工单ID参数');
//   }
// });

/**
 * 打开视频预览。
 * 视频预览放在 RmaVideoDialog 子组件里（由它控制弹窗关闭），
 * 与 add / edit 页的 useRmaVideoPreview + videoRef 方案不同，这里不接 composable。
 * @param {string} video 视频 url
 */
const handleVideoClick = (video) => {
  videoDialogRef.value?.open(video);
};

/**
 * 优先级编码转文案（详情页只做展示，字典不同步后端）。
 */
function priorityText(type) {
  // 处理方式映射，可根据实际字典调整
  const map = { 1: '高', 2: '中', 3: '低'};
  return map[type] || type;
}

/**
 * 提交审核（status：0 = 拒绝，1 = 同意）。
 * 拒绝时必须填备注，后端会把「【拒绝】/【同意】+ 备注」整串写进 approveRemark，
 * 所以每次审核完都要重拉详情，拿回服务端拼接后的结果。
 */
function approveWorkOrder(status) {
  if (status === 3 && state.approveRemark === '') {
    ElMessage.error('请输入备注');
    return;
  }
  state.approveLoading = true;
  const params = {
    approveRemark: "【" + (status === 3 ? '拒绝' : '同意') + "】" + state.approveRemark,
    approveStatus: status,
    ids: [state.workOrderData.id]
  }
  approveWorkerOrder(params).then(res => {
    ElMessage.success('审核成功');
    loadWorkOrderDetails(state.workOrderData.id);
    emitter.emit('refreshListPage');
  }).finally(() => {
    state.approveLoading = false
    state.approveDialogVisible = false
    state.approveRemark = ''
  });
}

/**
 * 拉取工单详情并铺开详情页数据（详情页唯一的数据源）。
 *
 * 几个必须按顺序处理的点：
 * 1. purchaseInfo 用 normalizePurchaseInfo 归一化，兼容后端返回数组/对象两种形状
 * 2. attachments 按扩展名拆成 imgList / videoList，视频走 RmaVideoDialog 预览
 * 3. claimStatus / azClaimStatus 仅由「是否有对应索赔明细」决定，用于控制索赔卡片显隐
 * 4. 索赔明细要等卡片渲染完（nextTick）再写子组件 state，否则子组件 ref 为空
 * 5. shipNums 由 shippingNum 字符串按逗号/顿号/斜线/换行拆分后去重（详情页只展示）
 */
function loadWorkOrderDetails(id) {
  getDetail(id).then(res => {
    state.workOrderData = res.data;
    // 采购配件工单：详情接口返回（兼容数组返回）
    const info = res.data.purchaseInfo
    purchaseInfo.value = normalizePurchaseInfo(info)
    state.approveStatus = Number(res.data.approveStatus) > 0 ? 1 : 0;
    state.historyReasons = res.data.remarkList
    state.approveRemarks = res.data.approveRemark ? res.data.approveRemark.split('<br>') : []
    if (res.data.attachments && res.data.attachments.length > 0) {
      state.imgList = res.data.attachments.filter(item => {
        let type = item.split('.').pop().toLowerCase();
        return type !== 'mp4' && type !== 'avi' && type !== 'mov';
      }) || [];
      state.videoList = res.data.attachments.filter(item => {
        let type = item.split('.').pop().toLowerCase();
        return type === 'mp4' || type === 'avi' || type === 'mov';
      }) || [];
    }
    state.claimStatus = res.data.claimInfoList && res.data.claimInfoList.length > 0;
    state.azClaimStatus = res.data.azClaimInfoList && res.data.azClaimInfoList.length > 0;
    state.workOrderData.isSafeProblem = res.data.isSafeProblem === 1;
    state.shippingNums = Array.isArray(res.data.shippingNums) ? res.data.shippingNums : []
    state.shipNums = res.data.shippingNum ? [...new Set(res.data.shippingNum.replace(/[,，\n\/]+/g, ' ').split(' '))] : []
    if (res.data.claimInfoList && res.data.claimInfoList.length > 0) {
      nextTick(() => {
        if (claimInfoRef.value) {
          claimInfoRef.value.state.claimInfoList = res.data.claimInfoList
        } else {
          console.warn('claimInfo组件未渲染，无法设置仓库索赔信息');
        }
        if (azClaimInfoRef.value) {
          azClaimInfoRef.value.state.azClaimInfoList = res.data.azClaimInfoList
        } else {
          console.warn('azClaimInfo组件未渲染，无法设置仓库索赔信息');
        }
      })
    }
    if (res.data.azClaimInfoList && res.data.azClaimInfoList.length > 0) {
      nextTick(() => {
        if (azClaimInfoRef.value) {
          res.data.azClaimInfoList = normalizeAzClaimList(res.data.azClaimInfoList)
          azClaimInfoRef.value.state.azClaimInfoList = res.data.azClaimInfoList
        } else {
          console.warn('azClaimInfo组件未渲染，无法设置仓库索赔信息');
        }
      })
    }
  }).finally(() => loading.close());
}

/**
 * 拉取工单操作日志（详情页底部日志区）。
 */
function fetchLogs(id) {
  getLogs(id).then(res => {
    logData.value = res.data;
  })
}

/**
 * 跳转编辑页。带上 wRefresh: true，编辑保存后回到本页时由
 * edit 页的 onActivated 重新拉详情，保证详情与编辑结果一致。
 */
function editRow() {
  const details = state.workOrderData.id ? state.workOrderData.id : route.query.details;
  router.push({
    path: '/work/order/editInfo',
    query: {
      title: "工单编辑：" + state.workOrderData.orderId + ":" + details,
      details: details,
      type: "edit",
      path: '/work/order/editInfo',
      wRefresh: true,
    }
  })
}

/**
 * 跳订单列表：按资源类型分实时库/归档库（resource === 1 为实时订单，其余为归档）。
 * 带 wOrderId 过去做预筛。
 */
function jumpToOrderList() {
  router.push({
    path: state.workOrderData.resource === 1 ? '/amazon/sale/order/list' : '/amazon/sale/orderbak/list',
    query: {
      title: state.workOrderData.resource === 1 ? '订单列表' : '归档订单',
      path: state.workOrderData.resource === 1 ? '/amazon/sale/order/list' : '/amazon/sale/orderbak/list',
      closable: true,
      scrolltop: 0,
      wOrderId: state.workOrderData.orderId,
    }
  })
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
      wOrderId: state.workOrderData.orderId,
    }
  })
}

</script>

<style scoped>
.work-order-detail-page {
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
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.page-header h2 {
  margin: 0 0 0 16px;
  color: #303133;
}

.work-order-detail {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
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

.attachments-display {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
