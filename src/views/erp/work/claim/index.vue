<template>
  <!--  头部搜索区域 -->
  <div class="con-header">
    <Header @getData="handleTableLoad" @addClaimRecords="claimEditDialogVisible = true" ref="headerRef"/>
    <div class="column-setting">
      <SetCol @getListValue="getColList" :columnList="colList" :storageKey="storageKey"/>
    </div>
  </div>
  <div class="con-table">
    <GlobalTable ref="globalTableRef"
                 @selectionChange='selectChange'
                 :tableData="tableData"
                 :size="50"
                 @loadTable="loadTablesData"
                 height="calc(100vh - 350px)"
    >
      <template #field>
        <el-table-column fixed type="selection" width="38"/>
        <el-table-column
            v-for="column in showColumns"
            :sortable="column.sortable"
            :prop="column.prop"
            :label="column.label"
            :min-width="column.width"
            :show-overflow-tooltip="column.showOverflowTooltip"
        >
          <!-- 渲染 slot 内容 -->
          <template v-if="column.scopedSlots?.default" #default="scope">
            <component :is="column.scopedSlots.default(scope)"/>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="scope">
            <div class="operation-btn-wrap">
              <el-button type="warning" size="small" v-hasPerm="'erp:claimRecords:edit'" @click="editRow(scope.row)">编辑
              </el-button>
              <el-button size="small" @click="showLogs(scope.row)">日志</el-button>
            </div>
            <div class="operation-btn-wrap" style="margin-top: 5px">
              <el-button type="danger" size="small" v-hasPerm="'erp:claimRecords:del'" @click="delRow(scope.row)">删除
              </el-button>
              <el-button v-if="!scope.row.workOrderId" size="small" type="info" @click="toRelatedOrder(scope.row)">关联
              </el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>

  <el-dialog v-model="orderLogVisible" title="索赔记录日志" style="max-width: 600px">
    <div class="order_log">
      <el-timeline v-if="logData != null && logData.length > 0" style="max-width: 600px;">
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
    </div>
    <template #footer>
			<span class="dialog-footer">
				<el-button @click="orderLogVisible = false">关闭</el-button>
			</span>
    </template>
  </el-dialog>
  <claim-edit-dialog v-model="claimEditDialogVisible" @handleClose="claimEditDialogVisible = false"
                     ref="claimEditDialogRef"/>

  <el-dialog v-model="relationVisible" title="关联工单" style="width: 70%" @close="cancelRelation">
    <el-row :gutter="20" v-for="item in relationWorkOrders" :key="item.id" style="border: #fafafa 1px solid;
    background-color: #fafafa; margin-top: 10px; padding-top: 10px;">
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
    <template #footer>
			<span class="dialog-footer">
				<el-button type="danger" @click="cancelRelation">取消</el-button>
        <el-button :disabled="!selectedWorkOrderId" type="success" @click="submitRelation">保存</el-button>
			</span>
    </template>
  </el-dialog>
</template>

<script setup>
import {h, nextTick, onMounted, reactive, ref, toRefs} from "vue";
import {useRoute, useRouter} from 'vue-router';
import Header from "./components/header.vue"

import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {dayjs, ElMessage, ElTag} from "element-plus";
import SetCol from "@/components/Table/set_col.vue";
import {storage} from '@/utils/storage';
import {delRecords, getClaimRecordsList, getLog, relatedRecords} from "@/api/amazon/order/claimRecord";
import ClaimEditDialog from "@/views/erp/work/claim/components/claimEditDialog.vue";
import {getNotRelatedWorkerOrder, getWorkOrderList} from "@/api/amazon/order/workOrder";

const route = useRoute();
const router = useRouter();
const headerRef = ref();
const globalTableRef = ref();
const claimEditDialogRef = ref();
let state = reactive({
  storageKey: 'claim_records_column_list',
  tableData: {records: [], total: 0},
  orderLogVisible: false,
  claimEditDialogVisible: false,
  relationVisible: false,
  logData: [],
  showColumns: [],
  relationWorkOrders: [],
  selectedWorkOrderId: null,
  currentId: null,
  claimTypes: {
    1: '发错货',
    2: '妥投未收到',
    3: '在途丢件',
    4: '破损/少件',
    5: '超时无上网',
    6: '延迟发货',
  },
  returnTypes: {
    0: '否',
    1: '是',
    2: '待定'
  },
  labelOwners: {
    1: '我方label',
    2: '仓库label',
  },
  colList: [
    {
      prop: 'orderId',
      label: '订单号',
      width: 100,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            h('span', {class: 'ellipsis-cell'}, scope.row.orderId),
            h(Copy, {
              class: 'copy-icon',
              onClick: () => CopyText(scope.row.orderId),
              title: '复制订单号',
              theme: 'outline',
              size: '12',
              fill: '#409EFF',
              strokeWidth: '3',
            }),
          ]);
        }
      }
    },
    {
      prop: 'materialSku',
      label: '仓库SKU',
      width: 120,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.materialSku) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.materialSku),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.materialSku),
                title: '复制仓库SKU',
                theme: 'outline',
                size: '12',
                fill: '#409EFF',
                strokeWidth: '3',
              }),
            ]);
          } else {
            return h('span', '-');
          }
        }
      }
    },
    {
      prop: 'warehouse',
      label: '仓库',
      width: 80,
      visible: true,
    },
    {
      prop: 'warehouseOrderNum',
      label: '仓库单号',
      width: 100,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            h('span', {class: 'ellipsis-cell'}, scope.row.warehouseOrderNum),
            h(Copy, {
              class: 'copy-icon',
              onClick: () => CopyText(scope.row.warehouseOrderNum),
              title: '复制仓库单号',
              theme: 'outline',
              size: '12',
              fill: '#409EFF',
              strokeWidth: '3',
            }),
          ]);
        }
      }
    },
    {
      prop: 'trackingNum',
      label: '物流号',
      width: 100,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            h('span', {class: 'ellipsis-cell'}, scope.row.trackingNum),
            h(Copy, {
              class: 'copy-icon',
              onClick: () => CopyText(scope.row.trackingNum),
              title: '复制物流号',
              theme: 'outline',
              size: '12',
              fill: '#409EFF',
              strokeWidth: '3',
            }),
          ]);
        }
      }
    },
    {
      prop: 'claimType',
      label: '索赔类型',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('span', scope.row.claimType ? state.claimTypes[scope.row.claimType] : '-');
        }
      }
    },
    {
      prop: 'returnType',
      label: '是否需要退货',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('span', scope.row.returnType ? state.returnTypes[scope.row.returnType] : '-');
        }
      }
    },
    {
      prop: 'labelOwner',
      label: '退货面单归属',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('span', scope.row.labelOwner ? state.labelOwners[scope.row.labelOwner] : '-');
        }
      }
    },
    {
      prop: 'claimDetail',
      label: '索赔详情',
      width: 120,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'ullageAllowance',
      label: '赔付货值',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('span', scope.row.ullageAllowance ? scope.row.ullageAllowance + ' AUD' : '-');
        }
      }
    },
    {
      prop: 'handlerName',
      label: '处理人',
      width: 60,
      visible: true,
    },
    {
      prop: 'claimAmount',
      label: '索赔金额',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('span', scope.row.claimAmount ? scope.row.claimAmount : '-');
        }
      }
    },
    {
      prop: 'payFlowNum',
      label: '汇款流水号',
      width: 80,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.payFlowNum) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.payFlowNum),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.payFlowNum),
                title: '复制汇款流水号',
                theme: 'outline',
                size: '12',
                fill: '#409EFF',
                strokeWidth: '3',
              }),
            ]);
          } else {
            return h('span', '-');
          }
        }
      }
    },
    {
      prop: 'claim_date',
      label: '索赔日期',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.claimDate) {
            return h('span', scope.row.claimDate);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'actualAmount',
      label: '实际到账金额',
      width: 80,
      visible: true,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.actualAmount) {
            return h('span', scope.row.actualAmount);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'actualFinishTime',
      label: '最新到账日期',
      width: 80,
      visible: true,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.actualFinishTime) {
            return h('span', scope.row.actualFinishTime);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'claim_status',
      label: '赔付情况',
      width: 60,
      visible: true,
      sortable: 'custom',
      scopedSlots: {
        default: (scope) => {
          return h(ElTag, {
            type: scope.row.claimStatus === 1 ? 'success' : (scope.row.claimStatus === 2 ? 'danger' : 'default'),
          }, scope.row.claimStatus === 1 ? '赔付成功' : (scope.row.claimStatus === 2 ? '赔付失败' : '待确认'))
        }
      }
    },
    {
      prop: 'work_order_id',
      label: '关联状态',
      width: 60,
      visible: true,
      sortable: 'custom',
      scopedSlots: {
        default: (scope) => {
          return h(ElTag, {
            type: scope.row.workOrderId ? 'success' : 'danger',
          }, scope.row.workOrderId ? '已关联工单' : '未关联工单')
        }
      }
    },
    {
      prop: 'create_time',
      label: '创建时间',
      width: 80,
      showOverflowTooltip: true,
      visible: false,
      sortable: 'custom',
      scopedSlots: {
        default: (scope) => {
          if (scope.row.createTime) {
            return h('span', formatDate(scope.row.createTime));
          }
          return h('span', '-');
        }
      }
    },
  ],
});
let {
  storageKey,
  tableData,
  orderLogVisible,
  claimEditDialogVisible, relationVisible,
  logData,
  showColumns, relationWorkOrders, selectedWorkOrderId,
  colList,
} = toRefs(state);

onMounted(() => {
  handleTableLoad({orderId: route.query.orderId})
  headerRef.value.searchParams.orderId = route.query.orderId
  getColList()
})

async function getColList() {
  let cols = storage.getItem(storageKey.value)
  if (cols) {
    showColumns.value = cols.map(col => {
      const newCol = colList.value.find(i => i.prop === col.prop)
      return {
        ...col,
        scopedSlots: newCol.scopedSlots,
      }
    })
  } else {
    showColumns.value = colList.value.filter(i => i.visible === true);
    storage.setItem(storageKey.value, showColumns.value)
  }
}

function selectChange(selection) {
  headerRef.value.selectRows = selection;
}

function loadTablesData(params) {
  handleTableLoad({...headerRef.value.searchParams, ...params})
}

function handleTableLoad(params) {
  params.currentpage = globalTableRef.value?.state?.currentPage ?? 1;
  params.pagesize = globalTableRef.value?.state?.pagesize ?? 50;
  getClaimRecordsList(params).then(res => {
    if (res.code === '201') {
      state.tableData.records = res.data;
      state.tableData.total = res.total;
    }
  }).finally(() => {
    headerRef.value.searchLoading = false;
  })
}

function editRow(row) {
  if (!row) {
    ElMessage.warning("当前不可编辑，请稍候重试")
  } else {
    state.claimEditDialogVisible = true
    nextTick(() => {
      claimEditDialogRef.value.state.row = {...row}
    })
  }
}

function delRow(row) {
  if (!row) {
    ElMessage.warning("当前不可删除，请稍候重试")
  } else {
    delRecords(row.id).then(res => {
      if (res.code === '201') {
        ElMessage.success("删除成功")
        handleTableLoad(headerRef.value.searchParams)
      }
    })
  }
}

function showLogs(row) {
  getLog(row.id).then(res => {
    logData.value = res.data;
    orderLogVisible.value = true;
  })
}

function toRelatedOrder(row) {
  getNotRelatedWorkerOrder(row.orderId).then(res => {
    if (res.code === '201' && res.data.length > 0) {
      relationWorkOrders.value = res.data
      relationVisible.value = true
      state.currentId = row.id
    } else {
      ElMessage.warning("当前没有可以关联的工单")
    }
  })
}

function cancelRelation() {
  relationVisible.value = false
  state.selectedWorkOrderId = null
  state.currentId = null
}

function submitRelation() {
  if (state.selectedWorkOrderId && state.currentId) {
    const params = {
      workOrderId: state.selectedWorkOrderId,
      ids: [state.currentId]
    }
    relatedRecords(params).then(res => {
      if (res.code === '201') {
        ElMessage.success("关联成功")
        handleTableLoad(headerRef.value.searchParams)
        cancelRelation()
      }
    })
  }
}

// 格式化日期
function formatDate(timestamp) {
  if (!timestamp) return '';
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss')
}

defineExpose({
  globalTableRef,
})
</script>

<style scoped>
.con-header {
  margin-bottom: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 16px 16px 0 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between; /* 添加：两端对齐 */
  align-items: flex-end; /* 添加：底部对齐 */
}

.column-setting {
  margin-bottom: 8px; /* 添加：与底部保持一点距离 */
}

.con-table {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.el-table .el-button + .el-button {
  margin-left: 8px;
}

.attachments-scroll {
  display: flex;
  overflow-x: auto;
  min-width: 120px;
  max-width: 100%;
  min-height: 60px;
  white-space: nowrap;
}

.attachments-scroll .el-image {
  flex: 0 0 auto;
}

.cell-flex {
  display: flex;
  align-items: center;
  min-width: 0; /* 关键，防止flex子项溢出 */
}

.ellipsis-cell {
  flex: 1 1 0%;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.el-link.ellipsis-cell {
  text-align: left !important;
  justify-content: flex-start !important;
}

.copy-icon {
  flex-shrink: 0;
  margin-left: 2px;
  cursor: pointer;
}
</style>
