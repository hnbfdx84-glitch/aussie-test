<template>
  <div class="con-header">
    <LabelHeader
        ref="headerRef"
        :route-order-id="routeOrderId"
        @getData="handleTableLoad"
        @addRecords="openCreate"
        @export="exportList"
    />
    <div class="column-setting">
      <SetCol
          :storage-key="storageKey"
          :column-list="colList"
          @getListValue="getColList"
      />
    </div>
  </div>
  <div class="con-table">
    <GlobalTable
        @selectionChange='selectChange'
        ref="globalTableRef"
        :table-data="tableData"
        :size="50"
        stripe="true"
        border="true"
        height="calc(100vh - 350px)"
        @loadTable="loadTablesData"
    >
      <template #field>
        <el-table-column fixed type="selection" width="38"/>
        <el-table-column
            v-for="column in showColumns"
            :key="column.prop"
            :prop="column.prop"
            :label="column.label"
            :min-width="column.width"
            :sortable="column.sortable"
            :show-overflow-tooltip="column.showOverflowTooltip">
          <template v-if="column.render" #default="scope">
            <component :is="column.render(scope.row)"/>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="160" fixed="right">
          <template #default="scope">
            <el-button v-hasPerm="'erp:returnLabels:edit'" type="warning" size="small" @click="editRow(scope.row)">编辑
            </el-button>
            <el-button size="small" @click="showLogs(scope.row)">日志</el-button>
            <el-button v-hasPerm="'erp:returnLabels:del'" type="danger" size="small" @click="delRow(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </template>
    </GlobalTable>
  </div>
  <LabelEditDialog
      ref="returnEditDialogRef"
      v-model="state.returnEditDialogVisible"
      @refreshLabelsListPage="reload"
  />
  <el-dialog v-model="labelLogVisible" title="面单日志" style="max-width: 600px">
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
				<el-button @click="labelLogVisible = false">关闭</el-button>
			</span>
    </template>
  </el-dialog>
</template>

<script setup>
import {computed, h, onMounted, reactive, ref, toRefs} from "vue";
import {useRoute} from "vue-router";
import {ElMessage, ElMessageBox} from "element-plus";
import {Copy} from "@icon-park/vue-next";
import CopyText from "@/utils/copy_text";
import {formatDate, formatDay} from "@/utils/formatDates.js";
import {storage} from "@/utils/storage";
import downloadhandler from "@/utils/download-handler.js";
import {handleMaybeAsyncExport} from "@/utils/download-center-export.js";
import SetCol from "@/components/Table/set_col.vue";
import LabelHeader from "./components/labelHeader.vue";
import LabelEditDialog from "./components/labelEditDialog.vue";
import {
  delReturnLabel,
  exportReturnLabels,
  getReturnLabelsList,
  getLogs,
} from "@/api/amazon/order/returnLabel.js";

const route = useRoute();
const headerRef = ref();
const globalTableRef = ref();
const returnEditDialogRef = ref();
const state = reactive({
  storageKey: "work_return_labels_column_list",
  tableData: {records: [], total: 0},
  returnEditDialogVisible: false,
  showColumns: [],
  exportLoading: false,
  colList: [],
  selectRows: [],
  labelLogVisible: false,
  logData: [],
});
const {storageKey, tableData, showColumns, colList, labelLogVisible, logData} = toRefs(state);
const copyColumn = (prop, label) => ({
  prop,
  label,
  width: 110,
  showOverflowTooltip: true,
  visible: true,
  render: (row) =>
      h("div", {class: "cell-flex"}, [
        h("span", {class: "ellipsis-cell"}, row[prop] || "-"),
        row[prop]
            ? h(Copy, {
              class: "copy-icon",
              onClick: () => CopyText(row[prop]),
              title: `复制${label}`,
              theme: "outline",
              size: "12",
              fill: "#409EFF",
              strokeWidth: "3",
            })
            : null,
      ]),
});
state.colList = [
  copyColumn("orderId", "平台订单号"),
  {prop: "buyerId", label: "买家ID", width: 110, visible: true},
  {
    prop: "labelTypeCategory", label: "一级面单类型", width: 100, visible: true,
    render: (row) => h("span", labelCategoryLabel(row.labelTypeCategory)),
  },
  {prop: "labelTypeDetail", label: "二级面单类型", width: 100, visible: true},
  copyColumn("bookingRefNo", "预约参考编号"),
  {
    prop: "pickup_date", label: "取件日期", width: 100, visible: true, sortable: 'custom',
    render: (row) => h("span", formatDay(row.pickupDate) || "-"),
  },
  {
    prop: "second_pickup_date", label: "二次取件日期", width: 110, visible: true, sortable: 'custom',
    render: (row) => h("span", formatDay(row.secondPickupDate) || "-"),
  },
  copyColumn("warehouseSkus", "仓库SKU"),
  copyColumn("returnTrackingNos", "退货物流单号"),
  {prop: "returnFreight", label: "退货运费", width: 80, visible: true},
  copyColumn("returnWarehouse", "退货仓库"),
  {
    prop: "cancelReason", label: "是否取消", width: 80, visible: true,
    render: (row) => h("span", row.cancelReason ? cancelReasonLabel(row.cancelReason) : "未取消"),
  },
  {
    prop: "status", label: "面单状态", width: 90, visible: true,
    render: (row) => h("span", statusLabel(row.status)),
  },
  {prop: "handlerAccount", label: "处理人", width: 80, visible: true},
  {prop: "createUserName", label: "创建人", width: 80, visible: false},
  {
    prop: "createTime", label: "创建时间", width: 120, visible: false,
    render: (row) => h("span", row.createTime ? formatDate(row.createTime) : "-"),
  },
];

state.colList = state.colList.map((column) => ({
  id: column.prop,
  ...column,
}));
const defaultVisibleProps = new Set(
    state.colList.filter((column) => column.visible).map((column) => column.prop),
);

const routeOrderId = computed(() => {
  const value = route.query.wOrderId
  return Array.isArray(value) ? value[0] : (value || '')
})

function showLogs(row) {
  getLogs(row.id).then(res => {
    logData.value = res.data;
    labelLogVisible.value = true;
  })
}

function statusLabel(value) {
  return (
      {
        1: "待处理",
        2: "已完成",
      }[value] || "-"
  );
}

function labelCategoryLabel(value) {
  return (
      {
        1: "Pick up label",
        2: "Drop off Label",
        3: "Quote/报价",
      }[value] || "-"
  );
}

function cancelReasonLabel(value) {
  return (
      {
        "1": "客人未退货",
        "2": "客人不再需要退货",
        "3": "取件失败",
      }[value] || "-"
  );
}

onMounted(() => {
  getColList();
  const params = {
    ...headerRef.value.searchParams
  };
  Object.assign(headerRef.value.searchParams, params);
  handleTableLoad(params);
});

function getColList() {
  const saved = storage.getItem(storageKey.value);
  const currentColumns = new Map(
      state.colList.map((column) => [column.prop, column]),
  );
  const savedProps = Array.isArray(saved)
      ? [...new Set(saved.map((column) => column?.prop).filter(Boolean))]
      : [];
  const validSavedProps = savedProps.filter((prop) => currentColumns.has(prop));
  const defaultColumns = state.colList
      .filter((column) => defaultVisibleProps.has(column.prop))
      .map((column) => ({...column, visible: true}));

  if (validSavedProps.length) {
    state.showColumns = validSavedProps
        .map((prop) => currentColumns.get(prop))
        .filter(Boolean);
    storage.setItem(storageKey.value, state.showColumns);
    return;
  }

  state.colList.forEach((column) => {
    column.visible = defaultVisibleProps.has(column.prop);
  });
  state.showColumns = defaultColumns;
  storage.setItem(storageKey.value, defaultColumns);
}

function loadTablesData(params) {
  handleTableLoad({...headerRef.value.searchParams, ...params});
}

async function handleTableLoad(params = {}) {
  const table = globalTableRef.value;
  const requestParams = {
    ...params,
    currentpage: table?.state?.currentPage || 1,
    pagesize: table?.state?.pagesize || 50,
  };
  try {
    const res = await getReturnLabelsList(requestParams);
    state.tableData.records = Array.isArray(res?.data) ? res.data : [];
    state.tableData.total = res?.total ?? 0;
  } finally {
    if (headerRef.value) headerRef.value.searchLoading = false;
  }
}

function openCreate() {
  state.returnEditDialogVisible = true;
  returnEditDialogRef.value?.reset();
}

function editRow(row) {
  if (!row) return ElMessage.warning("当前不可编辑，请稍候重试");
  state.returnEditDialogVisible = true;
  returnEditDialogRef.value?.initRow(row);
}

async function delRow(row) {
  if (!row?.id) return ElMessage.warning("当前不可删除，请稍候重试");
  try {
    await ElMessageBox.confirm("确认删除这张退货面单吗？", "提示", {
      type: "warning",
    });
    const res = await delReturnLabel(row.id);
    if (res?.code === "201") {
      ElMessage.success("删除成功");
      reload();
    }
  } catch (error) {
    if (error !== "cancel" && error !== "close") ElMessage.error("删除失败");
  }
}

function selectChange(selection) {
  state.selectRows = [...selection]
}

async function exportList(params) {
  state.exportLoading = true;
  if (state.selectRows && state.selectRows.length > 0) {
    params.ids = state.selectRows.map(item => item.id);
  }
  await handleMaybeAsyncExport(exportReturnLabels(params), (blob) => {
    downloadhandler.downloadSuccess(blob, `退货面单_${Date.now()}.xlsx`);
  });
  state.exportLoading = false;
}

function reload() {
  handleTableLoad(headerRef.value?.searchParams || {});
}

defineExpose({globalTableRef});
</script>

<style scoped>
.con-header {
  margin-bottom: 16px;
  background: #fff;
  border-radius: 8px;
  padding: 16px 16px 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.column-setting {
  margin-bottom: 8px;
}

.con-table {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.cell-flex {
  display: flex;
  align-items: center;
  min-width: 0;
}

.ellipsis-cell {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.copy-icon {
  flex-shrink: 0;
  margin-left: 2px;
  cursor: pointer;
}
</style>
