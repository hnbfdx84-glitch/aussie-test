<template>
  <!--  头部搜索区域 -->
  <div class="con-header">
    <Header @getData="handleTableLoad" @addWorkerOrder="addOrder" :route-order-id="routeOrderId" ref="headerRef"
            type="workOrder"/>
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
                 :border="true"
                 :cell-class-name="getCellClassName"
    >
      <template #field>
        <el-table-column fixed type="selection" width="38"/>
        <el-table-column
            v-for="column in showColumns"
            :prop="column.prop"
            :label="column.label"
            :min-width="column.width"
            :sortable="column.sortable"
            :show-overflow-tooltip="column.showOverflowTooltip"
        >
          <!-- 渲染 slot 内容 -->
          <template v-if="column.scopedSlots?.default" #default="scope">
            <component :is="column.scopedSlots.default(scope)"/>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="230" fixed="right">
          <template #default="scope">
            <el-button type="success" size="small" @click="detailsRow(scope.row)">详情</el-button>
            <el-button v-if="scope.row.status !== 2" type="warning" size="small" v-hasPerm="'erp:workOrder:edit'"
                       @click="editRow(scope.row)">编辑
            </el-button>
            <el-button v-if="scope.row.status === 2" type="warning" size="small" v-hasPerm="'erp:workOrder:edit:new'"
                       @click="editRow(scope.row)">
              编辑
            </el-button>
            <el-button size="small" @click="showLogs(scope.row)">日志</el-button>
            <el-dropdown style="margin-left: 8px;" size="small">
              <el-button type="danger" size="small">
                <el-icon>
                  <More/>
                </el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="copyRow(scope.row)">复制</el-dropdown-item>
                  <el-dropdown-item v-if="hasPermission('erp:workOrder:del')" divided
                                    style="color: red;"
                                    @click="deleteRow(scope.row)">删除
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>

  <el-dialog v-model="orderLogVisible" title="工单日志" style="max-width: 600px">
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
  <!-- 添加预览功能 -->
  <el-dialog
      v-model="videoDialogVisible"
      title="视频预览"
      append-to-body
      width="60%"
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
</template>

<script setup>
import {computed, h, nextTick, onMounted, reactive, ref, toRefs} from "vue";
import {useRoute, useRouter} from 'vue-router';
import Header from "./components/header.vue"

import {copyNewRow, deleteWorkOrder, getLogs, getWorkOrderList,} from "@/api/amazon/order/workOrder.js";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {dayjs, ElImage, ElLink, ElMessage, ElMessageBox, ElTag, ElText, ElTooltip} from "element-plus";
import SetCol from "@/components/Table/set_col.vue";
import {storage} from '@/utils/storage';
import {More} from "@element-plus/icons-vue";
import {hasPermission} from "@/utils/permission.js";

const route = useRoute();
const router = useRouter();
const headerRef = ref();
const globalTableRef = ref();
const videoRef = ref();
let state = reactive({
  storageKey: 'work_order_column_list',
  tableData: {records: [], total: 0},
  orderLogVisible: false,
  logData: [],
  showColumns: [],
  colList: [
    {
      prop: 'thirdBuyerId',
      label: 'BuyerID',
      width: 70,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {class: 'cell-flex'}, [
            h('span', {class: 'ellipsis-cell'}, scope.row.thirdBuyerId),
            h(Copy, {
              class: 'copy-icon',
              onClick: () => CopyText(scope.row.thirdBuyerId),
              title: '复制BuyerID',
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
      prop: 'orderId',
      label: '订单号',
      width: 100,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('div', {
            class: 'cell-flex',
          }, [
            scope.row.orderId && scope.row.resource
                ? h(ElLink, {
                  class: 'ellipsis-cell',
                  type: scope.row.isRepeated ? 'danger' : 'default',
                  underline: true,
                  onClick: () => jumpToOrderList(scope.row.orderId, scope.row.resource),
                }, scope.row.orderId)
                : h(ElText, {
                  class: 'ellipsis-cell',
                  type: scope.row.isRepeated ? 'danger' : 'default'
                }, scope.row.orderId
                    ? scope.row.orderId : '-'),
            h(Copy, {
              class: 'copy-icon',
              onClick: (event) => {
                event?.stopPropagation?.()
                CopyText(scope.row.orderId)
              },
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
      prop: 'buyerId',
      label: '归属',
      width: 70,
      showOverflowTooltip: true,
      visible: true,
    },
    {
      prop: 'sku',
      label: 'SKU',
      width: 120,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          return h(ElTooltip,
              {
                class: 'item',
                effect: "dark",
                content: scope.row.handleType === 4 ? scope.row.accessoriesSku + ' ' + scope.row.accessoriesStatusName : scope.row.sku,
                placement: "top"
              },
              [
                h('div', {class: 'cell-flex'}, [
                  h('span', {
                    class: 'ellipsis-cell',
                    style: {
                      color: getAccessoriesStatusColor(scope.row.accessoriesStatus, scope.row.status),
                    }
                  }, scope.row.sku),
                  h(Copy, {
                    class: 'copy-icon',
                    onClick: () => CopyText(scope.row.sku),
                    title: '复制SKU',
                    theme: 'outline',
                    size: '12',
                    fill: '#409EFF',
                    strokeWidth: '3',
                  }),
                ]),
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
      prop: 'resendMaterialSku',
      label: '重发仓库SKU',
      width: 120,
      showOverflowTooltip: true,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.resendMaterialSku) {
            return h('div', {class: 'cell-flex'}, [
              h('span', {class: 'ellipsis-cell'}, scope.row.resendMaterialSku),
              h(Copy, {
                class: 'copy-icon',
                onClick: () => CopyText(scope.row.resendMaterialSku),
                title: '复制重发仓库SKU',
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
      prop: 'attachments',
      label: '附件',
      width: 120,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          if (!scope.row.attachments || scope.row.attachments.length === 0) {
            return h('span', '-'); // 无附件时显示 "-"
          }
          const images = scope.row.attachments.map((item, i) => {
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
                hideOnClickModal: true,
                initialIndex: i,
                previewSrcList: scope.row.attachments,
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
      prop: 'complaintType',
      label: '投诉类型一级',
      width: 90,
      visible: true,
    },
    {
      prop: 'problemType',
      label: '投诉类型二级',
      width: 90,
      showOverflowTooltip: true,
      visible: true,
    },
    {
      prop: 'problemDesc',
      label: '问题描述',
      width: 100,
      visible: false,
      showOverflowTooltip: true,
    },
    {
      prop: 'handleTypeName',
      label: '处理方式',
      width: 90,
      visible: true,
    },
    {
      prop: 'handler',
      label: '处理人',
      width: 60,
      showOverflowTooltip: true,
      visible: true,
    },
    {
      prop: 'approveStatus',
      label: '审核状态',
      width: 80,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.approveStatus === 0) {
            return h('span', '-');
          }
          return h(ElTag, {
            type: scope.row.approveStatus === 1 ? 'warning' : (scope.row.approveStatus === 2 ? 'success' : 'danger'),
          }, scope.row.approveStatus === 1 ? '等待' + scope.row.approveAccount + '审核' :
              (scope.row.approveStatus === 2 ? '已通过' : '已拒绝'))
        }
      }
    },
    {
      prop: 'statusName',
      label: '状态',
      width: 80,
      visible: true,
    },
    {
      prop: 'priority',
      label: '优先级',
      width: 60,
      visible: true,
      scopedSlots: {
        default: (scope) => {
          return h('span', {style: {color: getPriorityColor(scope.row.priority)}}, priorityText(scope.row.priority));
        }
      }
    },
    {
      prop: 'accessoriesWarehouse',
      label: '配件仓库',
      width: 60,
      showOverflowTooltip: true,
      visible: true,
    },
    {
      prop: 'accessoriesSourceName',
      label: '配件来源',
      width: 60,
      showOverflowTooltip: true,
      visible: false,
    },
    {
      prop: 'accessoriesBatchNo',
      label: '配件批次号',
      width: 60,
      showOverflowTooltip: true,
      visible: false,
    },
    {
      prop: 'shippingNum',
      label: '追踪号',
      width: 120,
      showOverflowTooltip: true,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.shippingNum) {
            return h('div', {class: 'cell-flex'}, [
              getElinks(scope.row.shippingNums, scope.row.shippingNum),
            ]);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'refundAmount',
      label: '退款金额',
      width: 70,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.refundAmount) {
            return h('span', scope.row.refundAmount + " " + (scope.row.currency ? scope.row.currency : ""));
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'refundTime',
      label: '退款时间',
      width: 80,
      visible: false,
      showOverflowTooltip: true,
      scopedSlots: {
        default: (scope) => {
          if (scope.row.refundTime) {
            return h('span', scope.row.refundTime);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'handle_time',
      label: '完成时间',
      width: 80,
      showOverflowTooltip: true,
      visible: false,
      sortable: 'custom',
      scopedSlots: {
        default: (scope) => {
          if (scope.row.handleTime) {
            return h('span', scope.row.handleTime);
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'create_time',
      label: '创建时间',
      width: 100,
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
    {
      prop: 'update_time',
      label: '最后更新时间',
      width: 100,
      showOverflowTooltip: true,
      visible: false,
      sortable: 'custom',
      scopedSlots: {
        default: (scope) => {
          if (scope.row.updateTime) {
            return h('span', formatDate(scope.row.updateTime));
          }
          return h('span', '-');
        }
      }
    },
    {
      prop: 'isSafeProblem',
      label: 'Safety Issue',
      width: 80,
      visible: false,
      scopedSlots: {
        default: (scope) => {
          return h(ElTag, {
            type: scope.row.isSafeProblem === 1 ? 'danger' : 'success',
          }, scope.row.isSafeProblem === 1 ? '是' : '否')
        }
      }
    },
    {
      prop: 'reason',
      label: '最新备注',
      width: 120,
      showOverflowTooltip: true,
      visible: false,
    },
  ],
  currentVideo: null,
  videoDialogVisible: false,
});
let {
  storageKey,
  tableData,
  orderLogVisible,
  logData,
  showColumns,
  colList,
  currentVideo,
  videoDialogVisible
} = toRefs(state);

const routeOrderId = computed(() => {
  const value = route.query.wOId
  return Array.isArray(value) ? value[0] : (value || '')
})

const getCellClassName = ({row, column, rowIndex, columnIndex}) => {
  let classNames = []
  if (row.resource === 1 && column.label === '订单号') {
    classNames.push('class_order_erp')
  }
  if (row.resource === 2 && column.label === '订单号') {
    classNames.push('class_order_history')
  }

  if (row.isRepeated) {
    classNames.push('class_repeated_order')
  }
  return classNames.join(' ')
}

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

function getElinks(shippingNums, shipNum) {
  let links = []
  if (shippingNums && shippingNums.length > 0) {
    shippingNums.forEach(s => {
      if (s.shippingStatus) {
        links.push(h('div', {class: 'cell-flex', style: 'margin-bottom: 5px'}, h(ElLink, {
          href: s.href ? s.href : `https://www.track718.us/zh-CN/detail?nums=${s.shippingNum}`,
          target: '_blank',
          type: 'primary',
        }, s.shippingNum), h(Copy, {
          class: 'copy-icon',
          onClick: () => CopyText(s.shippingNum),
          title: '复制追踪号',
          theme: 'outline',
          size: '12',
          fill: '#409EFF',
          strokeWidth: '3',
        })))
        links.push(h('div', h(ElTag, {type: 'success'}, s.shippingStatus)))
      } else {
        links.push(h('div', {class: 'cell-flex', style: 'margin-bottom: 5px'}, h(ElLink, {
          href: s.href ? s.href : `https://www.track718.us/zh-CN/detail?nums=${s.shippingNum}`,
          target: '_blank',
          type: 'primary',
        }, s.shippingNum), h(Copy, {
          class: 'copy-icon',
          onClick: () => CopyText(s.shippingNum),
          title: '复制追踪号',
          theme: 'outline',
          size: '12',
          fill: '#409EFF',
          strokeWidth: '3',
        })))
      }
    })
  } else if (shipNum) {
    const shipNums = new Set(shipNum.replace(/[,，\n\/]+/g, ' ').split(' '))
    shipNums.forEach(s => links.push(h('div', {class: 'cell-flex', style: 'margin-bottom: 5px'}, h(ElLink, {
      href: `https://www.track718.us/zh-CN/detail?nums=${s}`,
      target: '_blank',
      type: 'primary',
    }, s), h(Copy, {
      class: 'copy-icon',
      onClick: () => CopyText(s),
      title: '复制追踪号',
      theme: 'outline',
      size: '12',
      fill: '#409EFF',
      strokeWidth: '3',
    }))))
  }
  return h('div', {style: 'margin-right: 5px'}, links)
}

const handleVideoClick = (src) => {
  currentVideo.value = src;
  videoDialogVisible.value = true;
}

const handleVideoClose = () => {
  if (videoRef.value) {
    videoRef.value.pause();
    videoRef.value.src = '';
  }
  currentVideo.value = null;
}

function selectChange(selection) {
  headerRef.value.selectRows = selection;
}

function loadTablesData(params) {
  handleTableLoad({...headerRef.value.searchParams, ...params})
}

function handleTableLoad(param) {
  nextTick(() => {
    let params = {...param}
    params.currentpage = globalTableRef.value?.state?.currentPage ?? 1;
    params.pagesize = globalTableRef.value?.state?.pagesize ?? 50;
    getWorkOrderList(params).then(res => {
      tableData.value.records = res.data;
      tableData.value.total = res.total;
    }).finally(() => {
      headerRef.value.searchLoading = false;
    })
  })
}

function priorityText(type) {
  const map = {1: '高', 2: '中', 3: '低'};
  return map[type] || type;
}

function getAccessoriesStatusColor(status, type) {
  // 根据不同的状态返回不同的颜色
  if (type === 2)
    return 'black';
  switch (status) {
    case 2:
      return 'red'; // 暂时无货显示红色
    default:
      return 'black'; // 默认黑色
  }
}

function getPriorityColor(priority) {
  // 根据不同的优先级返回不同的颜色
  switch (priority) {
    case 1:
      return 'red'; // 高优先级显示红色
    case 2:
      return 'orange'; // 中优先级显示橙色
    case 3:
      return 'green'; // 低优先级显示绿色
    default:
      return 'black'; // 默认黑色
  }
}

function detailsRow(row) {
  router.push({
    path: '/work/order/details',
    query: {
      title: "工单详情：" + row.orderId + ":" + row.id,
      details: row.id,
      type: "workOrder",
      path: '/work/order/details',
    }
  })
}

function copyRow(row) {
  router.push({
    path: '/work/order/copy',
    query: {
      title: "复制工单：" + row.orderId,
      details: row.id,
      type: "workOrder",
      path: '/work/order/copy',
    }
  })
}

const jumpToOrderList = (wOrderId, resource) => {
  if (!wOrderId) return

  router.push({
    path: resource === 1 ? '/amazon/sale/order/list' : '/amazon/sale/orderbak/list',
    query: {
      title: resource === 1 ? '订单列表' : '归档订单',
      path: resource === 1 ? '/amazon/sale/order/list' : '/amazon/sale/orderbak/list',
      closable: true,
      scrolltop: 0,
      wOrderId,
    }
  })
}

function addOrder() {
  router.push({
    path: '/work/order/add',
    query: {
      title: "新增工单",
      type: "add",
      path: '/work/order/add',
    }
  })
}

function editRow(row) {
  if (!row) {
    ElMessage.warning("当前不可编辑，请稍候重试")
  } else {
    router.push({
      path: '/work/order/editInfo',
      query: {
        title: "工单编辑：" + row.orderId + ":" + row.id,
        details: row.id,
        type: "edit",
        path: '/work/order/editInfo',
      }
    })
  }
}

function deleteRow(row) {
  ElMessageBox.confirm(h('div', {style: {color: 'red'}}, '确定删除工单么？'), '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteWorkOrder(row.id).then(res => {
      ElMessage.success('删除成功');
      handleTableLoad(headerRef.value.searchParams);
    })
  })
}

function showLogs(row) {
  getLogs(row.id).then(res => {
    logData.value = res.data;
    orderLogVisible.value = true;
  })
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

:deep(.class_order_erp) {
  background-color: #DDEBF7 !important;
}

:deep(.class_order_history) {
  background-color: #D8D8D8 !important;
}
</style>
