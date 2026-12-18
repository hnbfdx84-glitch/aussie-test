<template>
  <!--  头部搜索区域 -->
  <div class="con-header">
    <ActualHeader @getData="handleTableLoad" @addClaimRecords="addClaimActualRecords" ref="headerRef"/>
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
        <el-table-column label="仓库" prop="warehouse" min-width="80"/>
        <el-table-column label="仓库单号" prop="warehouseOrderId" min-width="100">
          <template #default="scope">
            <div>
              <span>{{ scope.row.warehouseOrderId }}</span>
              <copy class="copy-icon" @click.stop="CopyText(scope.row.warehouseOrderId)" title='复制仓库单号' size="14"
                    fill="#2094F3"
                    :strokeWidth="3"/>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="到账金额" prop="amount" min-width="80"/>
        <el-table-column label="币种" prop="currency" min-width="60"/>
        <el-table-column label="到账时间" prop="finishTime" min-width="80"/>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="scope">
            <div class="operation-btn-wrap">
              <el-button type="warning" size="small" v-hasPerm="'erp:claimActualRecords:edit'"
                         @click="editRow(scope.row)">编辑
              </el-button>
              <el-button type="danger" size="small" v-hasPerm="'erp:claimActualRecords:del'" @click="delRow(scope.row)">
                删除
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
  <ActualEditDialog v-model="actualEditDialogVisible" ref="actualEditDialogRef" @handleClose="handleClose"/>
</template>

<script setup>
import {h, inject, nextTick, onMounted, reactive, ref, toRefs} from "vue";
import ActualHeader from "./components/actualHeader.vue"

import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {ElMessage, ElTag} from "element-plus";
import {delClaimActualRecords, getClaimActualRecordsList} from "@/api/amazon/order/claimActualRecord";
import ActualEditDialog from "@/views/erp/work/claim/components/actualEditDialog.vue";

const headerRef = ref();
const globalTableRef = ref();
const actualEditDialogRef = ref();
const emitter = inject('emitter');

let state = reactive({
  tableData: {records: [], total: 0},
  actualEditDialogVisible: false,
  currentId: null,
});
let {
  tableData,
  orderLogVisible,
  actualEditDialogVisible,
  logData,
} = toRefs(state);

onMounted(() => {
  handleTableLoad(null)
})

function selectChange(selection) {
  headerRef.value.selectRows = selection;
}

function loadTablesData(params) {
  handleTableLoad({...headerRef.value.searchParams, ...params})
}

function handleTableLoad(params) {
  if (params === null) {
    params = {}
  }
  params.currentpage = globalTableRef.value?.state?.currentPage ?? 1;
  params.pagesize = globalTableRef.value?.state?.pagesize ?? 50;
  getClaimActualRecordsList(params).then(res => {
    if (res.code === '201') {
      state.tableData.records = res.data;
      state.tableData.total = res.total;
    }
  }).finally(() => {
    headerRef.value.searchLoading = false;
  })
}

function addClaimActualRecords() {
  state.actualEditDialogVisible = true
  nextTick(() => {
    actualEditDialogRef.value.state.warehouseOptions = headerRef.value.warehouses
  })
}

function editRow(row) {
  if (!row) {
    ElMessage.warning("当前不可编辑，请稍候重试")
  } else {
    state.actualEditDialogVisible = true
    nextTick(() => {
      actualEditDialogRef.value.state.row = row
    })
  }
}

function delRow(row) {
  if (!row) {
    ElMessage.warning("当前不可删除，请稍候重试")
  } else {
    delClaimActualRecords(row.id).then(res => {
      if (res.code === '201') {
        ElMessage.success("删除成功")
        handleTableLoad(headerRef.value.searchParams)
        emitter.emit('refreshClaimListPage');
      }
    })
  }
}

function handleClose() {
  state.actualEditDialogVisible = false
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

.con-table {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.el-table .el-button + .el-button {
  margin-left: 8px;
}

.attachments-scroll .el-image {
  flex: 0 0 auto;
}

.copy-icon {
  flex-shrink: 0;
  margin-left: 2px;
  cursor: pointer;
}
</style>
