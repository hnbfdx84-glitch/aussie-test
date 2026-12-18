<template>
  <!--  头部搜索区域 -->
  <div class="con-header">
    <Header @getData="handleTableLoad" @addPurchase="state.purchaseEditDialogVisible = true" :route-details="routeDetails"
            ref="headerRef"/>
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
        <el-table-column label="操作" min-width="150" fixed="right">
          <template #default="scope">
            <div class="operation-btn-wrap">
              <el-button type="warning" size="small" v-hasPerm="'erp:purchaseTickets:edit'" @click="editRow(scope.row)">
                编辑
              </el-button>
              <el-button size="small" @click="showLogs(scope.row)">日志</el-button>
              <el-button type="danger" size="small" v-hasPerm="'erp:purchaseTickets:del'" @click="delRow(scope.row)">删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>

  <purchaseEditDialog v-model="state.purchaseEditDialogVisible" @handleClose="state.purchaseEditDialogVisible = false"
                      ref="purchaseEditDialogRef"/>

  <el-dialog v-model="recordsLogVisible" title="采购配件工单日志" style="max-width: 600px">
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
				<el-button @click="recordsLogVisible = false">关闭</el-button>
			</span>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, h, nextTick, onMounted, reactive, ref, toRefs} from "vue";
import {useRoute, useRouter} from 'vue-router';
import Header from "./components/header.vue"

import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {ElImage, ElLink, ElMessage, ElTag, ElText} from "element-plus";
import SetCol from "@/components/Table/set_col.vue";
import {storage} from '@/utils/storage';
import {getList, delPurchaseTicket, getLogs} from "@/api/amazon/order/purchaseTicket.js";
import purchaseEditDialog from "@/views/erp/work/purchase/components/purchaseEditDialog.vue";

const route = useRoute();
const router = useRouter();
const headerRef = ref();
const globalTableRef = ref();
const purchaseEditDialogRef = ref();
let state = reactive({
  storageKey: 'work_purchase_tickets_column_list',
  tableData: {records: [], total: 0},
  purchaseEditDialogVisible: false,
  recordsLogVisible: false,
  showColumns: [],
  currentId: null,
  colList: [
    {
      prop: 'id',
      label: '唯一标识',
      width: 55,
      visible: false,
      showOverflowTooltip: true,
    },
    {
      prop: 'orderId',
      label: '平台订单号',
      width: 120,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            scope.row.orderId && scope.row.orderId !== '备件'
                ? h(ElLink, {
                  class: 'ellipsis-cell',
                  underline: true,
                  onClick: () => jumpToWorkOrderList(scope.row.orderId),
                }, scope.row.orderId)
                : h(ElText, {
                  class: 'ellipsis-cell',
                }, scope.row.orderId
                    ? scope.row.orderId : '-'),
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
      prop: 'lineName',
      label: '产品线',
      width: 100,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            h('span', {class: 'ellipsis-cell'}, scope.row.lineName),
            h(Copy, {
              class: 'copy-icon',
              onClick: () => CopyText(scope.row.lineName),
              title: '复制产品线',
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
      prop: 'accessoriesSku',
      label: '配件SKU',
      width: 120,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.accessoriesSku) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.accessoriesSku),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.accessoriesSku),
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
      prop: 'purchaseManagerAccount',
      label: '采购负责人',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'afterSalesManagerAccount',
      label: '售后负责人',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'detail',
      label: '配件内容&数量',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'handlerAccount',
      label: '客服处理人',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'createAccount',
      label: '登记人',
      width: 100,
      visible: false,
      showOverflowTooltip: true,
    },
    {
      prop: 'registration_time',
      label: '登记日期',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.registrationTime) {
            return h('span', scope.row.registrationTime);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'accessoriesBatchNo',
      label: '配件批次号',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'selectionOrderNo',
      label: '选仓订单号',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'warehouse',
      label: '配件入库仓库',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'eta_date',
      label: '配件ETA日期',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.etaDate) {
            return h('span', scope.row.etaDate);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'statusName',
      label: '配件状态',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'remark',
      label: '备注',
      width: 120,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'delayDays',
      label: '工单待定时长（天）',
      width: 120,
      visible: true,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.delayDays) {
            return h(ElTag, {type: scope.row.delayDays > 2 ? 'danger' : 'success',}, scope.row.delayDays)
          }
          return h('span', '-');
        }
      }
    },
  ],
  currentVideo: null,
  videoDialogVisible: false,
  logData: [],
});
let {
  storageKey,
  tableData,
  showColumns,
  colList,
  recordsLogVisible, logData
} = toRefs(state);

const routeDetails = computed(() => {
  const value = route.query.path === '/purchase/tickets/listing' ? route.query.details : ''
  return Array.isArray(value) ? value[0] : (value || '')
})

onMounted(() => {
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

async function showLogs(row) {
  getLogs(row.id).then(res => {
    logData.value = res.data;
    recordsLogVisible.value = true;
  })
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
  getList(params).then(res => {
    if (res.code === '201') {
      state.tableData.records = res.data;
      state.tableData.total = res.total;
    }
  }).finally(() => {
    if (headerRef.value)
      headerRef.value.searchLoading = false;
  })
}

function editRow(row) {
  if (!row) {
    ElMessage.warning("当前不可编辑，请稍候重试")
  } else {
    state.purchaseEditDialogVisible = true
    nextTick(() => {
      // 拷贝后再塞进弹窗，避免弹窗编辑污染表格缓存行
      purchaseEditDialogRef.value.state.row = {
        ...row,
        accessoriesInfosList: Array.isArray(row.accessoriesInfosList)
            ? row.accessoriesInfosList.map(item => ({...item}))
            : row.accessoriesInfosList,
      }
    })
  }
}

function delRow(row) {
  if (!row) {
    ElMessage.warning("当前不可删除，请稍候重试")
  } else {
    delPurchaseTicket(row.id).then(res => {
      if (res.code === '201') {
        ElMessage.success("删除成功")
        handleTableLoad(headerRef.value.searchParams)
      }
    })
  }
}

function jumpToWorkOrderList(orderId) {
  router.push({
    path: '/erp/work/order',
    query: {
      title: '工单管理',
      path: '/erp/work/order',
      wOId: orderId,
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

</style>
