<template>
  <div class="main-sty el-white-bg">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">

      <el-form-item prop="name" label="SKU">
        <div class="search-wrapper">
          <el-input class="search-input" v-model="queryParams.search" style="min-width: 280px" clearable
                    placeholder="多个以,(逗号)或者回车分割">
            <!-- 右侧提醒按钮 -->
            <template #append>
              <el-tooltip content="多个关键字时，仅支持精确查询，并且已选择的查询类型不纳入查询条件" placement="top"
                          effect="dark">
                <el-icon style="width: auto; cursor: help;">
                  <QuestionFilled/>
                </el-icon>
              </el-tooltip>
            </template>
          </el-input>
        </div>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleQuery" :icon="Search">搜索</el-button>
        <el-button type="success" @click="openAddDialog" :icon="Plus">新增</el-button>
        <el-button type="info" @click="openUpload" :icon="Upload">上传</el-button>
      </el-form-item>
    </el-form>


    <div class="nested-table" style="height: 780px;overflow-y: scroll">
      <el-row :ref="'tableRef' + index">
        <el-table :data="state.tableData" :border="true">
          <el-table-column prop="hrnSku" label="HRN SKU" width="100"/>
          <el-table-column prop="logiName" label="Freight" width="80"/>
          <el-table-column label="操作" width="100" align="center">
            <template #default="scope">
              <el-button 
                link 
                type="danger" 
                size="small" 
                @click="handleDeleteRow(scope.row)"
                class="delete-btn"
              >
                <el-icon style="margin-right: 4px"><Delete /></el-icon>
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-row>
    </div>
    <el-row style="margin-top: 5px">
      <el-col :span="24">
        <el-pagination :current-page="state.queryParams.currentpage" :page-size="state.queryParams.pagesize"
                       :total="state.tnwTotal" @current-change="handlePageChange" @size-change="handleSizeChange"
                       layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]"
                       background/>
      </el-col>
    </el-row>

    <el-dialog v-model="tnwStockPriorityVisible" title="TNW库存优先" width="400"
               :before-close="handleTnwStockPriorityClose">
      <el-form label-width="auto">
        <el-form-item label="库存优先数量">
          <el-input v-model="currentRow.tnwPriorityCount"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="tnwStockPriorityVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTnwStockPriority">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="tnwPresaleVisible" title="TNW预售库存" width="400" :before-close="handleTnwPreSaleClose">
      <el-form label-width="auto">
        <el-form-item label="预售数量">
          <el-input v-model="currentRow.tnwPresaleCount"/>
        </el-form-item>
        <el-form-item label="预售时间">
          <el-date-picker v-model="currentRow.tnwPresaleDate" type="date" :disabled-date="disabledDate"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="tnwPresaleVisible = false">取消</el-button>
          <el-button type="primary" @click="submitTnwPreSale">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>


    <el-dialog v-model="platformExclusiveVisible" title="独家平台" width="400"
               :before-close="handlePlatformExclusiveClose">
      <el-form label-width="auto" style="max-width: 400px">
        <el-form-item label="平台">
          <el-select v-model="tnwExclusive" placeholder="选择平台" clearable filterable>
            <el-option v-for="(val, key) in platformList" :key="key"
                       :label="val.platformName + '(' + val.platformCode + ')'"
                       :value="val.platformCode"/>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="platformExclusiveVisible = false">取消</el-button>
          <el-button type="primary" @click="submitPlatformExclusive">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>

  <el-dialog v-model="downloadInvFileVisible" title="" width="1000" style="height: 800px;" center>

    <el-tabs type="border-card" style="height: 660px;overflow: hidden">
      <el-tab-pane label="操作历史">
        <el-form label-width="auto" size="default">
          <el-form-item label="时间">
            <el-col :span="6">
              <el-date-picker v-model="state.queryOperationLogDto.createDate" type="date" aria-label="Pick a date"
                              placeholder="start date" style="width: 100%"/>
            </el-col>

            <el-col :span="8">
              <el-input v-model="state.queryOperationLogDto.account" clearable style="width: 180px;margin-left: 5px"
                        placeholder="操作人"/>
              <el-button style="margin-left: 5px" @click="searchOperateLog">查询</el-button>
            </el-col>
          </el-form-item>
        </el-form>
        <el-table :data="state.operateLogList" stripe style="width: 100%" max-height="470">
          <el-table-column prop="time" label="操作时间" width="180"/>
          <el-table-column prop="username" label="操作人" width="180"/>
          <el-table-column :show-overflow-tooltip="true" prop="description" label="日志"/>
        </el-table>
        <el-pagination :current-page="state.queryOperationLogDto.currentpage"
                       :page-size="state.queryOperationLogDto.pagesize" :total="state.operateLogtotal"
                       @current-change="opLogHandlePageChange" @size-change="opLogHandleSizeChange"
                       layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]"
                       background/>
      </el-tab-pane>
      <el-tab-pane label="库存文件">
        <el-form style="max-width: 600px" label-width="auto" size="default">
          <el-form-item label="时间">
            <el-col :span="8">
              <el-date-picker v-model="state.queryInventoryHistory.startTime" type="Date" aria-label="Pick a date"
                              placeholder="start date" style="width: 100%"/>
            </el-col>
            <el-col class="text-center" :span="1" style="margin: 0 0.5rem">-</el-col>
            <el-col :span="8">
              <el-date-picker v-model="state.queryInventoryHistory.endTime" type="date" aria-label="end time"
                              placeholder="end time" style="width: 100%"/>
            </el-col>
            <el-col :span="6">
              <el-button style="margin-left: 10px" @click="searchHistory">查询</el-button>
            </el-col>
          </el-form-item>
        </el-form>
        <el-table :data="state.inventoryHistoryList" max-height="470">
          <el-table-column property="createTime" label="创建时间" width="200"/>
          <el-table-column property="fileName" label="文件名" width="200"/>
          <el-table-column property="address" label="下载">
            <template #default="scope">
              <a style="text-decoration: none;color: #3c8bfa" :href="scope.row.url">下载</a>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination :current-page="state.queryInventoryHistory.currentpage"
                       :page-size="state.queryInventoryHistory.pagesize" :total="state.inventoryHistorytotal"
                       @current-change="histoeryHandlePageChange" @size-change="histoeryHandleSizeChange"
                       layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]"
                       background/>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="downloadInvFileVisible = false">Cancel</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 导入高库龄优先弹窗 -->
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>

  <!-- 批量新增对话框 -->
  <el-dialog v-model="addDialogVisible" title="批量新增SKU和物流模版" width="600px">
    <el-form label-width="auto">
      <el-form-item label="数据列表">
        <div class="add-row-container">
          <el-button type="primary" plain size="small" @click="addNewRow" class="add-row-btn">
            <el-icon style="margin-right: 4px"><Plus /></el-icon>
            添加一行
          </el-button>
        </div>
        <el-table :data="addDataList" border style="width: 100%">
          <el-table-column prop="name" label="SKU" width="200">
            <template #default="scope">
              <el-input v-model="scope.row.hrnSku" clearable placeholder="请输入SKU" />
            </template>
          </el-table-column>
          <el-table-column prop="code" label="模版" width="200">
            <template #default="scope">
              <el-select v-model="scope.row.logiId" placeholder="请选择物流模版" clearable filterable style="width: 100%">
                <el-option
                  v-for="item in logisticsList"
                  :key="item.id"
                  :label="item.logiName"
                  :value="item.id"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="scope">
              <el-button link type="danger" size="small" @click="removeRow(scope.$index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddData">
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default {name: "仓库库存管理"};
</script>
<script setup>
// Vue依赖
import {onMounted, reactive, ref, toRefs, cloneVNode, nextTick} from 'vue';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import materialApi from '@/api/erp/material/materialApi';
import {selectPlatformList} from '@/api/amazon/platform/platform'
import logisticsApi from '@/api/erp/logistics/index.js'

import {
  inventoryList,
  inventoryTnwList,
  handleAgePriority,
  inventoryInfoExport,
  importAgePriority,
  uploadSkuFreight,
  inventoryTnwWarehouse,
  getTnwInventoryLog,
  hrnSkuLogisticsPage,
  deleteHrnSkuLogistics,
  addHrnSkuLogistics
} from '@/api/erp/warehouse/inventoryApi.js';
import inventoryAPI from '@/api/erp/inventory/inventoryApi.js';

// 组件依赖
import {Search, Edit, Refresh, Delete, Upload} from '@element-plus/icons-vue';
import {Plus, Help} from '@icon-park/vue-next';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";

import WarehouseDialog from "@/views/erp/warehouse/base/warehouseDialog.vue"
import downloadFile from "@/utils/download-handler";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import {isInt} from "@/utils";

const queryFormRef = ref(ElForm);
const dataFormRef = ref(ElForm);
const downloadInvFileVisible = ref(false);
const uploadDialogRef = ref();
const addDialogVisible = ref(false);
const addDataList = ref([]);
const logisticsList = ref([]);
const tableRef1 = ref(null);
const defaultTime = ref<[Date, Date]>([
  new Date(2000, 1, 1, 0, 0, 0),
  new Date(2000, 2, 1, 23, 59, 59),
])
const state = reactive({
  // 选中ID数组
  ids: [],
  // 非单个禁用
  single: true,
  queryInventoryHistory: {
    currentpage: 1,
    pagesize: 10,
    fileType: 'TNW_STOCK_TYPE_KEY',
    startTime: null,
    endTime: null,
  },
  queryOperationLogDto: {
    currentpage: 1,
    pagesize: 10,
    createDate: null,
    account: null,
  },
  inventoryHistoryList: [],
  inventoryHistorytotal: 0,
  downloadLoading: false,
  tnwTotal: 0,
  syncStockLoading: false,
  uploadLoading: false,
  defaultTime: [],
  currentRow: null,
  currentDetails: [],
  platformList: [],
  tnwStockPriorityVisible: false,
  tnwPresaleVisible: false,
  platformExclusiveVisible: false,
  tnwExclusive: null,
  handlerid: "",
  // 表格树数据
  tableData: [],
  operateLogList: [],
  operateLogtotal: [],
  // 弹窗属性
  dialog: {visible: false},
  warehouseDailog: {visible: false},
  // 查询参数
  queryParams: {
    skuQueryType: '1',
    status: 1,
    name: '',
    search: "",
    hasStock: 0,
    warehouseIdList: [],
    currentpage: 1,
    pagesize: 10
  },
  // 表单数据
  formData: {},
  warehouseList: [],
  warehouses: [],
  selection: [],
});
const getTableDataWithTotal = (details) => {
  const totalRow = {
    isTotal: true,
    name: '产品小计',
    quantity: `${getProductTotal(details, 'quantity')}`,
    waitOutQty: `${getProductTotal(details, 'waitOutQty')}`,
    total: getProductTotal(details, 'quantity')
  }
  return [...details, totalRow]
}

function disabledDate(time) {
  return time.getTime() <= Date.now()
}

function handlePlatformExclusiveClose() {
  platformExclusiveVisible.value = false
}

function opLogHandlePageChange(page) {
  state.queryOperationLogDto.currentpage = page
  searchOperateLog();
}

function opLogHandleSizeChange(pageSize) {
  state.queryOperationLogDto.currentpage = 1
  state.queryOperationLogDto.pagesize = pageSize
  searchOperateLog();
}

function histoeryHandlePageChange(page) {
  state.queryInventoryHistory.currentpage = page
  searchHistory()
}

function histoeryHandleSizeChange(pageSize) {
  state.queryInventoryHistory.currentpage = 1
  state.queryInventoryHistory.pagesize = pageSize
  searchHistory();
}


function handlePageChange(page) {
  state.queryParams.currentpage = page
  handleQuery()
}

// .queryParams.currentpage
function handleSizeChange(pageSize) {
  state.queryParams.currentpage = 1
  state.queryParams.pagesize = pageSize
  handleQuery()
}

function handleTnwPreSaleClose() {
  tnwPresaleVisible.value = false
}

function setTnwExclusive(row) {
  let tnwEx = !row.tnwExclusive
  let sku = row.materialSku;
  inventoryAPI.updateSkuTnwExclusive({tnwExclusive: tnwEx, sku: sku}).then(res => {
    handleQuery()
  })

}

function handleTnwStockPriorityClose() {
  tnwStockPriorityVisible.value = false
}

function changeStockPriority(row, details) {
  currentRow.value = row
  currentDetails.value = details
  if (row.tnwStockPriority) {
    handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwStockPriority", ['tnwPriorityCount', 'sku']);
  } else {
    //判断是否有预售的库存，有则无法设置优先库存
    let len = details.length
    for (let i = 0; i < len; i++) {
      let detail = details[i]['inventoryDetailVOS']
      for (let j = 0; j < detail.length; j++) {
        if (detail[j]['tnwPresale']) {
          //已存在预售无法设置优先库存
          ElMessage.error(detail[j].sku + " 已设置预售库存，无法设置优先库存");
          return
        }
      }

    }
    tnwStockPriorityVisible.value = true
  }
}


function searchHistory() {
  inventoryAPI.inventoryHistoryList(state.queryInventoryHistory).then(res => {
    state.inventoryHistoryList = res.data.data.records
    state.inventoryHistorytotal = res.data.data.total
  })
}

function searchOperateLog() {
  getTnwInventoryLog(state.queryOperationLogDto).then(res => {
    state.operateLogList = res.data.records
    state.operateLogtotal = res.data.total
  })
}

function submitPlatformExclusive() {
  if (!tnwExclusive.value) {
    ElMessage.error("请选择需要独家的平台");
    return
  }
  let matertialIds = []
  for (let i = 0; i < state.selection.length; i++) {
    matertialIds.push(state.selection[i]['id'])
  }
  let obj = {
    materialList: matertialIds,
    tnwExclusive: tnwExclusive.value
  }
  materialApi.platformExclusive(obj).then(res => {
    platformExclusiveVisible.value = false
    if (res.code == 201) {
      handleQuery()
      ElMessage.success("操作成功 ！");
    } else {
      ElMessage.success("操作失败 ！");
    }
  })

}

function changePreSale(row, details) {
  currentRow.value = row
  currentDetails.value = details
  if (row.tnwPresale) {
    handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwPresale", ['tnwPresaleCount', 'tnwPresaleDate', 'sku']);
  } else {
    tnwPresaleVisible.value = true
    handleQuery()
  }
}

function submitTnwStockPriority() {
  // if (!currentRow.value['tnwPriorityCount'] || currentRow.value['tnwPriorityCount'] < 1){
  //   ElMessage.error("请输入优先售卖的库存数量");return
  // }
  if (!isInt(currentRow.value['tnwPriorityCount'])) {
    ElMessage.error("优先售卖库存必须为整数");
    return
  }
  handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwStockPriority", ['tnwPriorityCount', 'sku']);
}

function submitTnwPreSale() {
  if (!currentRow.value['tnwPresaleCount'] || currentRow.value['tnwPresaleCount'] < 1) {
    ElMessage.error("请输入预售的库存数量");
    return
  }
  if (!isInt(currentRow.value['tnwPresaleCount'])) {
    ElMessage.error("预售库存数量必须为整数");
    return
  }
  if (!currentRow.value['tnwPresaleDate']) {
    ElMessage.error("请选择预售日期");
    return
  }
  handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwPresale", ['tnwPresaleCount', 'tnwPresaleDate', 'sku']);
}

function syncWarehouseStock() {

  if (!state.selection || state.selection.length < 1) {
    ElMessage.error("请先选择要同步的SKU");
    return
  }
  let skuList = [];
  for (let i = 0; i < state.selection.length; i++) {
    skuList.push(state.selection[i].sku)
  }
  state.syncStockLoading = true;
  materialApi.sysncWarehouseStock(skuList).then(res => {
    var data = res.data;
    if (data.success) {
      ElMessage.success("同步成功");
    } else {
      ElMessage.error(data.msg)
    }
    state.syncStockLoading = false;
    handleQuery();
  }).catch(e => {
    state.syncStockLoading = false;
  })


}

const getProductTotal = (details, field) => {
  return details.reduce((sum, item) => {
    const value = typeof item[field] === 'string' ?
        parseInt(item[field]) || 0 :
        (typeof item[field] === 'number' ? item[field] : 0)
    return sum + value
  }, 0)
}


const {
  single,
  queryParams,
  formData,
  rules,
  dialog,
  tnwStockPriorityVisible,
  currentRow,
  platformList,
  currentDetails,
  tnwPresaleVisible,
  platformExclusiveVisible,
  tnwExclusive,
  warehouseDailog,
} = toRefs(state);


//切换仓库
function warehouseChange(val) {
  handleQuery();
}



/**
 * 查询
 */
function handleQuery() {
  loadtableData(state.queryParams)
}

function warehouseList() {

  // warehouseAPI.getTnwWarehouseList({}).then(res=>{
  //   state.warehouseList = res.data
  // })

  inventoryTnwWarehouse({}).then(res => {
    state.warehouseList = res.data
  })
}

function handleClose() {
  state.warehouseDailog.visible = false;
}

function handleBound(row) {
  state.warehouseDailog.visible = true;
  state.handlerid = row.id;
}

function unboundAddress(addressid, warehouseid) {
  warehouseAddressApi.unboundWarehouseAddress(addressid, {"warehouseids": warehouseid}).then(res => {
    ElMessage.success('解绑成功');
    handleQuery();
  })
}

function dataChange(ids) {
  state.warehouseDailog.visible = false;
  var myids = "";
  ids.forEach(item => {
    if (myids == "") {
      myids = item;
    } else {
      myids = myids + "," + item;
    }
  })
  warehouseAddressApi.bindWarehouseAddress(state.handlerid, {"warehouseids": myids}).then(res => {
    ElMessage.success('绑定成功');
    handleQuery();
  })
}

function loadtableData(params) {
  //请求库存数据
  hrnSkuLogisticsPage(params).then(res => {
    state.tableData = res.data
    state.tnwTotal = res.total
  });
}

/**
 * 重置查询
 */
function resetQuery() {
  queryFormRef.value.resetFields();
  // 重置查询参数
  Object.assign(state.queryParams, {
    status: 1,
    name: '',
    skuQueryType: '1',
    search: '',
    warehouseid: '',
    searchSession: new Date().getTime() // 确保触发表格刷新
  });
}


function handleSelectionChange(selection) {
  state.ids = selection.map((item) => item.id);
  state.single = selection.length === 0;
  state.selection = selection
}

/**
 * 取消/关闭弹窗
 **/
function cancel() {
  dialog.value.visible = false;
  formData.value.id = undefined;
  dataFormRef.value.resetFields();
  dataFormRef.value.clearValidate();
}

// 处理高库龄优先点击
function handleAgePriorityClick(details, warehouseRow, typeStr, args) {
  // 如果是总计行，不处理
  if (warehouseRow.isTotal) {
    return;
  }
  // 构建agePriorityList
  const agePriorityList = [];
  details.map(detail => {
    let vos = detail.inventoryDetailVOS;
    if (detail.warehouseCode === warehouseRow.warehouseCode) {
      if (args) {
        for (let i = 0; i < vos.length; i++) {
          let obj = {
            updateType: typeStr,
            inventoryId: vos[i].inventoryId,
          }
          obj[typeStr] = !warehouseRow[typeStr]
          args.forEach(arg => obj[arg] = warehouseRow[arg])
          if (vos[i].inventoryId === currentRow.value.inventoryId) {
            obj['tnwPriorityCount'] = currentRow.value['tnwPriorityCount']
          } else {
            obj['tnwPriorityCount'] = 0;
          }
          obj['sku'] = currentRow.value['sku']
          obj['warehouseCode'] = currentRow.value['warehouseCode']
          agePriorityList.push(obj)
        }
      }
    } else {
      if (args) {
        for (let i = 0; i < vos.length; i++) {
          let obj = {
            updateType: typeStr,
            inventoryId: vos[i].inventoryId,
          }
          args.forEach(arg => {
            detail[arg] = null;
            obj[arg] = null
          })
          obj['sku'] = currentRow.value['sku']
          obj['warehouseCode'] = currentRow.value['warehouseCode']
          obj[typeStr] = false
          agePriorityList.push(obj)
        }
      }
    }


  });


  // 调用API
  handleAgePriority({agePriorityList}).then(res => {
    tnwStockPriorityVisible.value = false
    tnwPresaleVisible.value = false
    if (!(res.code === '200' || res.code === '201')) {
      // ElMessage.error(res.data.msg || "设置失败");
    }
    handleQuery()
  }).catch(e => {
    // ElMessage.error("设置失败");
  });
}

function downloadInvFile() {

  searchOperateLog();
  searchHistory();
  downloadInvFileVisible.value = true

}


function platformExclusive() {
  platformExclusiveVisible.value = true
}


// 打开导入弹窗
function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
    template: "sku_freight_tmp",
    title: "上传SKU与运费模版"
  });
}

// 打开新增对话框
function openAddDialog() {
  addDataList.value = [{ name: '', code: '' }]; // 初始化一行空数据
  addDialogVisible.value = true;
  loadLogisticsList(); // 加载物流列表
}

// 加载物流列表
function loadLogisticsList() {
  logisticsApi.selectLogistic({search: 'HRN_RATE', pageSize: 1000}).then(res => {
    logisticsList.value = res.data.records || [];
  }).catch(e => {
    console.error('加载物流列表失败:', e);
    ElMessage.error('加载物流列表失败');
  });
}

// 添加新行
function addNewRow() {
  addDataList.value.push({ name: '', code: '' });
}

// 删除行
function removeRow(index) {
  if (addDataList.value.length > 1) {
    addDataList.value.splice(index, 1);
  } else {
    ElMessage.warning('至少保留一行数据');
  }
}

// 提交新增数据
function submitAddData() {
  // 验证数据
  const isValid = addDataList.value.every(item => item.hrnSku && item.logiId);
  if (!isValid) {
    ElMessage.error('请填写所有SKU和运费模版');
    return;
  }

  addHrnSkuLogistics(addDataList.value).then(res=>{
    addDialogVisible.value = false;
    handleQuery();
    if (res.code === '200' || res.code === '201'){
      ElMessage.success('批量新增成功');
    }else {
      ElMessage.error(res.msg)
    }
  }).catch(e=>{
    addDialogVisible.value = false;
    handleQuery();
  })
  
  // 模拟API调用成功
  // ElMessage.success('批量新增成功');
  // addDialogVisible.value = false;
  //
  // 如果需要刷新表格数据，可以调用
  //
}

// 删除行数据
function handleDeleteRow(row) {
  ElMessageBox.confirm(
    `确定要删除 SKU: ${row.hrnSku} 的物流配置吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 调用删除接口
    deleteHrnSkuLogistics(row.id).then(res => {
      if (res.code === '200' || res.code === '201') {
        ElMessage.success('删除成功');
        handleQuery(); // 刷新表格数据
      } else {
        ElMessage.error(res.msg || '删除失败');
      }
    }).catch(e => {
      ElMessage.error('删除失败: ' + (e.response?.data?.message || e.message));
    });
  }).catch(() => {
    // 用户取消操作
  });
}

// 处理导入
function handleUpload(formData) {
  state.uploadLoading = true;
  uploadSkuFreight(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "异常结果.xlsx");
    } else {
      ElMessage.success("导入成功！");
      handleQuery(); // 刷新表格数据
    }
    uploadDialogRef.value.hide();
  }).catch(e => {
    ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
    uploadDialogRef.value.hide();
  }).finally(() => {
    state.uploadLoading = false;
  });
}


onMounted(() => {
  warehouseList();
  handleQuery();
  selectPlatformList().then(res => {
    platformList.value = res.data
  })
});


</script>
<style scoped="scoped">
.nested-table {
  padding: 20px;
}

.image-slot {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 50px;
  height: 50px;
  background: #f5f7fa;
  color: #909399;
  font-size: 12px;
}

.el-table {
  margin-bottom: 20px;
}

:deep(.el-form-item) {
  min-width: 150px !important;
}

:deep(.el-table__expanded-cell) {
  padding: 20px 50px !important;
}

:deep(.el-table__expand-icon) {
  margin-right: 10px;
}

.el-form--inline .el-form-item {
  margin-right: 8px;
}

/* 高库龄优先标识样式 */
.age-priority-cell {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.age-priority-cell:hover {
  background-color: #f5f7fa;
}

.age-priority-active {
  background-color: #e6f7ff;
  color: #1890ff;
  font-weight: 500;
}

.star-icon {
  font-size: 14px;
  color: #faad14;
}

.star-icon-empty {
  font-size: 14px;
  color: #d9d9d9;
}

.age-priority-cell:hover .star-icon-empty {
  color: #faad14;
}

.age-priority-total {
  cursor: default;
  background-color: #fafafa;
  color: #999;
}

.age-priority-total:hover {
  background-color: #fafafa;
}

.search-wrapper {
  display: inline-flex;
  align-items: stretch;
  border-radius: 4px;
  overflow: hidden;
}

.search-select,
.search-input {
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
}

.search-select {
  width: 110px;
}

.search-input {
  flex: 1;
}

.search-input:deep(.el-input-group__append) {
  padding: 0 6px;
}

/* 批量新增对话框样式 */
.add-row-container {
  margin-bottom: 12px;
  display: flex;
  align-items: center;
}

.add-row-btn {
  transition: all 0.3s ease;
  border-radius: 6px;
  font-weight: 500;
}

.add-row-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}

.add-row-btn:active {
  transform: translateY(0);
}

/* 删除按钮样式 */
.delete-btn {
  transition: all 0.3s ease;
  border-radius: 4px;
  font-weight: 500;
  padding: 4px 8px;
}

.delete-btn:hover {
  background-color: rgba(245, 108, 108, 0.1);
  transform: scale(1.05);
}

.delete-btn:active {
  transform: scale(0.95);
}

.delete-btn .el-icon {
  transition: transform 0.3s ease;
}

.delete-btn:hover .el-icon {
  transform: rotate(15deg);
}
</style>
