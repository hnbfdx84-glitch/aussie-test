<template>
  <!--  头部搜索区域 -->
  <div class="con-header">
    <Header @getData="handleTableLoad" @addAZClaimRecords="azClaimEditDialogVisible = true" ref="headerRef"/>
    <div class="column-setting">
      <SetCol @getListValue="getColList" :columnList="colList" :storageKey="storageKey"/>
    </div>
  </div>
  <div class="con-table">
    <GlobalTable ref="globalTableRef"
                 @selectionChange='selectChange'
                 :tableData="tableData"
                 :size="50"
                 stripe="true"
                 border="true"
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
              <el-button type="warning" size="small" v-hasPerm="'erp:azClaimRecords:edit'" @click="editRow(scope.row)">
                编辑
              </el-button>
              <el-button size="small" @click="showLogs(scope.row)">日志</el-button>
            </div>
            <div class="operation-btn-wrap" style="margin-top: 5px">
              <el-button type="danger" size="small" v-hasPerm="'erp:azClaimRecords:del'" @click="delRow(scope.row)">删除
              </el-button>
              <el-button v-if="!scope.row.workOrderId" size="small" type="info" @click="toRelatedOrder(scope.row)">关联
              </el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>

  <el-dialog v-model="orderLogVisible" title="Amazon A-Z索赔记录日志" style="max-width: 600px">
    <div class="order_log">
      <el-timeline v-if="logData != null && logData.length > 0" style="max-width: 600px;">
        <el-timeline-item v-for="(item, index) in logData" :key="index" color="#0bbd87"
                          :timestamp="formatDate(item.createTime)" placement="top">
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

  <claim-edit-dialog v-model="azClaimEditDialogVisible" @handleClose="azClaimEditDialogVisible = false"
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
import {h, nextTick, onMounted, reactive, ref, toRefs, watch} from "vue";
import {useRoute, useRouter} from 'vue-router';
import Header from "./components/azHeader.vue"

import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {dayjs, ElMessage, ElTag} from "element-plus";
import SetCol from "@/components/Table/set_col.vue";
import {storage} from '@/utils/storage';
import {delRecords, getClaimRecordsList, getLog, relatedRecords, getAZAccounts} from "@/api/amazon/order/azClaimRecord";
import ClaimEditDialog from "@/views/erp/work/claim/components/azClaimEditDialog.vue";
import {getNotRelatedWorkerOrder} from "@/api/amazon/order/workOrder";
import {diffMinutes, diffSeconds, formatDate, formatDay} from "@/utils/formatDates.js";

const route = useRoute();
const router = useRouter();
const headerRef = ref();
const globalTableRef = ref();
const claimEditDialogRef = ref();
let state = reactive({
  storageKey: 'A_Z_claim_column_list',
  tableData: {records: [], total: 0},
  orderLogVisible: false,
  azClaimEditDialogVisible: false,
  relationVisible: false,
  logData: [],
  showColumns: [],
  relationWorkOrders: [],
  selectedWorkOrderId: null,
  currentId: null,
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
      prop: 'platformSku',
      label: '平台SKU',
      width: 120,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.platformSku) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.platformSku),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.platformSku),
                title: '复制平台SKU',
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
      prop: 'materialSku',
      label: '仓库SKU',
      width: 120,
      showOverflowTooltip: true,
      visible: false,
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
      prop: 'type',
      label: 'Type',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'account',
      label: 'Account',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'statement',
      label: 'Statement',
      width: 120,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'claimStatusName',
      label: 'Claim Status',
      width: 60,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'order_date',
      label: '下单日期',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.orderDate) {
            return h('span', formatDay(scope.row.orderDate));
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'claim_received',
      label: 'Claim Received',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.claimReceived) {
            return h('span', formatDay(scope.row.claimReceived));
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'granted_date',
      label: 'Granted Date',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.grantedDate) {
            return h('span', formatDay(scope.row.grantedDate));
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'appealStatus',
      label: 'Appeal or Not',
      width: 80,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.appealStatus) {
            return h(ElTag, {
              type: scope.row.appealStatus === 'Yes' ? 'danger' : 'success',
            }, scope.row.appealStatus)
          }
          return h('span', '-')
        }
      }
    },
    {
      prop: 'appeal_deadline',
      label: 'Appeal Deadline',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.appealDeadline) {
            const day = countDown(scope.row.appealDeadline)
            if (day === '') return h('span', formatDay(scope.row.appealDeadline));
            return h('div', [
              h('span', formatDay(scope.row.appealDeadline)),
              h('br'),
              h('span', {
                style: 'color:red;',
              }, day)
            ])
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'priority',
      label: '优先级',
      width: 60,
      visible: true,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          return h(ElTag, {
            type: scope.row.priority === '高' ? 'danger' : (scope.row.priority === '中' ? 'warning' : 'success'),
          }, scope.row.priority)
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
      prop: 'defectCounted',
      label: 'Defect Counted',
      width: 80,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.defectCounted) {
            return h(ElTag, {
              type: scope.row.defectCounted === 'Yes' ? 'danger' : 'success',
            }, scope.row.defectCounted)
          }
          return h('span', '-')
        }
      }
    },
    {
      prop: 'remark',
      label: '备注',
      width: 120,
      visible: false,
      showOverflowTooltip: true,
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
  azClaimEditDialogVisible, relationVisible,
  logData,
  showColumns, relationWorkOrders, selectedWorkOrderId,
  colList,
} = toRefs(state);

watch(() => azClaimEditDialogVisible.value, (newVal, oldVal) => {
  if (newVal) {
    fetchAZAccounts()
  }
})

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
    state.azClaimEditDialogVisible = true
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

function countDown(deadLine) {
  if (!deadLine) return ''
  if (dayjs().isAfter(dayjs(formatDay(deadLine)))) return ''
  const minutes = diffMinutes(dayjs(), dayjs(formatDay(deadLine)))
  const day = Math.floor(minutes / (60 * 24))
  if (day > 5) return ''
  const hour = Math.floor(minutes % (60 * 24) / 60)
  const minute = Math.floor(minutes % 60)
  return `倒计时：${day}天${hour}小时${minute}分`
}

async function fetchAZAccounts() {
  getAZAccounts().then(res => {
    if (res.code === '201') {
      claimEditDialogRef.value.state.azAccounts = res.data || []
    }
  })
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
