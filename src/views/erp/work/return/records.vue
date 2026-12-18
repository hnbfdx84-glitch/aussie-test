<template>
  <!--  头部搜索区域 -->
  <div class="con-header">
    <Header @getData="handleTableLoad" @addRecords="returnEditDialogVisible = true" :route-order-id="routeOrderId"
            :route-order-item-id="routeOrderItemId"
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
        <el-table-column label="操作" min-width="120" fixed="right">
          <template #default="scope">
            <div class="operation-btn-wrap">
              <el-button type="warning" size="small" v-hasPerm="'erp:returnRecords:edit'" @click="editRow(scope.row)">
                编辑
              </el-button>
              <el-button size="small" @click="showLogs(scope.row)">日志</el-button>
              <el-button type="danger" size="small" v-hasPerm="'erp:returnRecords:del'" @click="delRow(scope.row)">删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>

  <edit-dialog v-model="returnEditDialogVisible" @handleClose="returnEditDialogVisible = false"
                     ref="returnEditDialogRef"/>
  <!-- 添加预览功能 -->
  <el-dialog
      v-model="videoDialogVisible"
      title="视频预览"
      append-to-body
      width="60%"
  >
    <div style="display:flex;justify-content:center;align-items:center;height:400px;max-height:600px;">
      <video
          :src="currentVideo"
          controls
          style="max-width:100%;max-height:100%;"
          autoplay
      />
    </div>
  </el-dialog>
  <el-dialog v-model="recordsLogVisible" title="退件记录日志" style="max-width: 600px">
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
import {useRoute} from 'vue-router';
import Header from "./components/header.vue"

import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {ElImage, ElMessage, ElTag} from "element-plus";
import SetCol from "@/components/Table/set_col.vue";
import {storage} from '@/utils/storage';
import {delReturnRecords, getReturnRecordsList} from "@/api/amazon/order/returnRecord";
import EditDialog from "@/views/erp/work/return/components/editDialog.vue";
import {formatDate, formatDay} from "@/utils/formatDates.js";
import {getLogs} from "@/api/amazon/order/returnRecord.js";

const route = useRoute();
const headerRef = ref();
const globalTableRef = ref();
const returnEditDialogRef = ref();
let state = reactive({
  storageKey: 'work_return_records_column_list',
  tableData: {records: [], total: 0},
  returnEditDialogVisible: false,
  recordsLogVisible: false,
  showColumns: [],
  currentId: null,
  statusMap: {
    1: '外箱完好',
    2: '外箱破损',
    3: '无原包装箱',
  },
  handleTypeMap: {
    1: '原SKU 上架',
    3: '留作配件',
    4: '销毁',
    5: '二手商保留',
    6: '二手SKU待创建/绑定',
    7: '换SKU转正常销售',
    8: '二手折价上架',
  },
  colList: [
    {
      prop: 'orderId',
      label: '平台订单号',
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
      prop: 'orderItemId',
      label: 'ERP订单号',
      width: 100,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            h('span', {class: 'ellipsis-cell'}, scope.row.orderItemId),
            h(Copy, {
              class: 'copy-icon',
              onClick: () => CopyText(scope.row.orderItemId),
              title: '复制ERP订单号',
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
      prop: 'secondSku',
      label: '二手SKU',
      width: 120,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.secondSku) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.secondSku),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.secondSku),
                title: '复制二手SKU',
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
      prop: 'trackingNum',
      label: '退件跟踪号',
      width: 120,
      showOverflowTooltip: true,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.trackingNum) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.trackingNum),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.trackingNum),
                title: '复制退件跟踪号',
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
      prop: 'buyerId',
      label: '买家ID',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'warehouse',
      label: '退达仓库',
      width: 100,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'fromType',
      label: '原仓发出',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.fromType !== null && scope.row.fromType !== undefined) {
            return h(ElTag, {
              type: scope.row.fromType === 0 ? 'danger' : 'success',
            }, scope.row.fromType === 1 ? 'Y' : 'N')
          }
          return h('span', '-')
        }
      }
    },
    {
      prop: 'arrived_time',
      label: '退达时间',
      width: 80,
      visible: true,
      sortable: 'custom',
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.arrivedTime) {
            return h('span', formatDay(scope.row.arrivedTime));
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'status',
      label: '退件状态',
      width: 80,
      visible: false,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.status) {
            return h('span', state.statusMap[scope.row.status]);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'handleType',
      label: '处理方式',
      width: 80,
      visible: false,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.handleType) {
            return h('span', state.handleTypeMap[scope.row.handleType]);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'reason',
      label: '退件原因',
      width: 120,
      visible: true,
      showOverflowTooltip: true,
    },
    {
      prop: 'remark',
      label: '备注',
      width: 120,
      visible: false,
      showOverflowTooltip: true,
    },
    {
      prop: 'attachments',
      label: '附件',
      width: 120,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          if (!scope.row.pictureUrls || scope.row.pictureUrls.length === 0) {
            return h('span', '-'); // 无附件时显示 "-"
          }
          const images = scope.row.pictureUrls.map((item, i) => {
            if (!item) {
              return h('span', '-');
            }
            let type = item.split('.').pop().toLowerCase()
            if (type === 'mp4' || type === 'avi' || type === 'mov') {
              return h('video', {
                key: i,
                src: item,
                style: {
                  width: '60px',
                  height: '60px',
                  marginRight: '8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                },
                onClick: () => handleVideoClick(item),
              })
            } else {
              return h(ElImage, {
                key: i,
                src: item,
                fit: 'cover',
                initialIndex: i,
                previewSrcList: scope.row.pictureUrls,
                zIndex: 2000,
                style: {
                  width: '60px',
                  height: '60px',
                  marginRight: '8px',
                  borderRadius: '4px',
                  cursor: 'pointer',
                },
                previewTeleported: true
              })
            }
          });
          return h('div', {class: 'attachments-scroll'}, images);
        }
      }
    },
    {
      prop: 'createUserName',
      label: '创建人',
      width: 50,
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
  currentVideo: null,
  videoDialogVisible: false,
  logData: [],
});
let {
  storageKey,
  tableData,
  returnEditDialogVisible,
  showColumns,
  colList,
  currentVideo,
  videoDialogVisible, recordsLogVisible, logData
} = toRefs(state);

onMounted(() => {
  handleTableLoad({orderId: route.query.wOrderId, orderItemId: route.query.rOId})
  headerRef.value.searchParams.orderId = route.query.wOrderId
  headerRef.value.searchParams.orderItemId = route.query.rOId
  getColList()
})

const routeOrderId = computed(() => {
  const value = route.query.wOrderId
  return Array.isArray(value) ? value[0] : (value || '')
})

const routeOrderItemId = computed(() => {
  const value = route.query.rOId
  return Array.isArray(value) ? value[0] : (value || '')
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

const handleVideoClick = (src) => {
  currentVideo.value = src;
  videoDialogVisible.value = true;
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
  getReturnRecordsList(params).then(res => {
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
    state.returnEditDialogVisible = true
    nextTick(() => {
      returnEditDialogRef.value.state.row = row
    })
  }
}

function delRow(row) {
  if (!row) {
    ElMessage.warning("当前不可删除，请稍候重试")
  } else {
    delReturnRecords(row.id).then(res => {
      if (res.code === '201') {
        ElMessage.success("删除成功")
        handleTableLoad(headerRef.value.searchParams)
      }
    })
  }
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
