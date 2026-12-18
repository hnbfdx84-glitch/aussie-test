<template>
  <div class="app-container">
    <el-row :gutter="10">
      <el-col :span="24" :xs="24">
        <el-card shadow="always">
          <el-row>
            <el-space class="toolbar-btns" wrap alignment="flex-start">
              <el-select v-model="queryParams.platformCodeList" collapse-tags :max-collapse-tags="1"
                         collapse-tags-tooltip multiple filterable placeholder="选择平台"
                         style="min-width: 200px" clearable @change="handleQuery">
                <template #header>
                  <el-checkbox v-model="platformCheckAll" :indeterminate="platformIndeterminate"
                               style="display: flex; height: unset;"
                               @change="handlePlatformCheckAll">
                    全选平台
                  </el-checkbox>
                </template>
                <el-option v-for="item in state.platformList" :key="item.platformCode"
                           :label="item.platformName" :value="item.platformCode"/>
              </el-select>

              <!-- 平台类型下拉框 - 只有当选择AU_HRN时才显示 -->
              <el-select v-show="queryParams.platformCodeList.includes('AU_HRN') && !queryParams.platformCodeList.includes('SHEIN')" v-model="queryParams.hrnType"
                         placeholder="选择细分平台" style="width: 150px" clearable @change="handleQuery">
                <el-option label="AU_HRN" value="AU_HRN"/>
                <el-option label="IE_HRN" value="IE_HRN"/>
                <el-option label="UK_HRN" value="UK_HRN"/>
              </el-select>

              <!-- 平台类型下拉框 - 只有当选择SHEIN时才显示 -->
              <el-select v-show="queryParams.platformCodeList.includes('SHEIN') && !queryParams.platformCodeList.includes('AU_HRN')" v-model="queryParams.sheinType"
                         placeholder="选择细分平台" style="width: 150px" clearable @change="handleQuery">
                <el-option label="UK_SHEIN" value="UK_SHEIN"/>
                <el-option label="EU_SHEIN" value="EU_SHEIN"/>
                <el-option label="AU_SHEIN" value="AU_SHEIN"/>
                <el-option label="US_SHEIN" value="US_SHEIN"/>
                <el-option label="UK_SHEIN_HK" value="UK_SHEIN_HK"/>
                <el-option label="EU_SHEIN_HK" value="EU_SHEIN_HK"/>
                <el-option label="UK_SHEIN_HK_SELF" value="UK_SHEIN_HK_SELF"/>
                <el-option label="EU_SHEIN_HK_SELF" value="EU_SHEIN_HK_SELF"/>
              </el-select>

              <el-select v-model="queryParams.skuRegions" multiple collapse-tags :max-collapse-tags="1"
                         collapse-tags-tooltip filterable placeholder="选择SKU所属区域"
                         style="width: 170px" clearable @change="handleQuery">
                <el-option v-for="skuRegion in state.skuRegions" :key="skuRegion"
                           :label="skuRegion" :value="skuRegion"/>
              </el-select>

              <!-- 平台类型下拉框 - 只有当选择AMAZON时才显示 -->
              <el-select v-show="queryParams.skuRegions?.includes('AU_WI')" v-model="queryParams.locationType"
                         placeholder="物流分类" style="width: 150px" clearable @change="handleQuery">
                <el-option label="AMAZON_CP" value="AMAZON_CP"/>
                <el-option label="AMAZON_FRF" value="AMAZON_FRF"/>
                <el-option label="AMAZON_HB" value="AMAZON_HB"/>
              </el-select>

              <div class="search-wrapper">
                <!-- SKU类型 -->
                <el-select v-model="queryParams.skuType" style="min-width: 100px"
                           class="search-select" clearable placeholder="SKU类型">
                  <el-option label="平台SKU" value="1"/>
                  <el-option label="仓库SKU" value="2"/>
                </el-select>
                <!-- SKU查询类型 -->
                <el-select v-model="queryParams.skuQueryType" style="min-width: 125px"
                           class="search-select">
                  <el-option label="模糊查询" value="1"/>
                  <el-option label="左模糊查询" value="2"/>
                  <el-option label="右模糊查询" value="3"/>
                  <el-option label="精确查询" value="4"/>
                </el-select>

                <!-- 关键字搜索框 -->
                <el-input class="search-input" v-model="queryParams.search" clearable
                          placeholder="请输入SKU,多个使用空格或逗号分隔" style="min-width: 280px">
                  <!-- 右侧提醒按钮 -->
                  <template #append>
                    <el-tooltip content="输入多个SKU时，仅支持精确查询，并且已选择的查询类型不纳入查询条件"
                                placement="top" effect="dark">
                      <el-icon style="width: auto; cursor: help;">
                        <QuestionFilled/>
                      </el-icon>
                    </el-tooltip>
                  </template>
                </el-input>
              </div>

              <!-- ASIN搜索框 -->
              <el-input class="search-input" v-model="queryParams.asin" clearable
                          placeholder="请输入ASIN" style="min-width: 100px">
                          <!-- 右侧提醒按钮 -->
                  <template #append>
                    <el-tooltip class = "el-input-group__append" content="ASIN仅支持精确查询，,多个使用空格或逗号分隔"
                                placement="top" effect="dark">
                      <el-icon style="cursor: help;">
                        <QuestionFilled/>
                      </el-icon>
                    </el-tooltip>
                  </template>
                </el-input>

              <el-select v-model="queryParams.qtySwitch" placeholder="锁定状态" clearable
                         @change="handleQuery" style="width: 120px">
                <el-option label="正常" :value="false"/>
                <el-option label="锁定" :value="true"/>
              </el-select>

              <!-- 搜索按钮 -->
              <el-button type="primary" @click="handleSearch" :icon="Search">
                搜索
              </el-button>

              <!-- 重置按钮 -->
              <el-button @click="handleReset" :icon="Refresh">
                重置
              </el-button>

              <el-button v-hasPerm="'erp:sku:variant:add'" type="primary" @click="addSku"
                         class="im-but-one" :icon="Plus">
                <span>新增配对</span>
              </el-button>
              <el-button v-hasPerm="'erp:unlock:set'" type="success"
                         @click="handleBatchUpdateStatus(false)" :icon="Unlock" :disabled="!hasSelection">
                <span>解除锁定</span>
              </el-button>
              <el-button v-hasPerm="'erp:lock:set'" type="danger"
                         @click="handleBatchUpdateStatus(true)" :icon="Lock" :disabled="!hasSelection">
                <span>设为锁定</span>
              </el-button>
              <el-button v-hasPerm="'erp:sku:variant:safe:inventory'" type="info"
                         @click="handleSetSafetyStock" :icon="Setting" :disabled="!hasSelection"
                         :loading="state.safetyStockLoading">安全库存
              </el-button>
              <el-button v-hasPerm="'erp:sku:variant:del'" type="danger" @click="handleDelete"
                         :icon="Delete" :disabled="!hasSelection">删除
              </el-button>
              <el-button v-hasPerm="'erp:sku:variant:import'" type="info" @click.stop="openUpload"
                         :icon="Upload">导入
              </el-button>
              <el-button v-hasPerm="'erp:sku:variant:export'" type="primary"
                         :loading="state.downLoadingTemp" @click="exportSkuRelation"
                         :icon="Download">导出
              </el-button>
            </el-space>
          </el-row>

          <div class="nested-table">
            <GlobalTable ref="globalTable" :tableData="tableData" height="calc(100vh - 213px)"
                         :queryParams="queryParams"
                         @loadTable="loadTableData" @selection-change="handleSelectionChange"
                         style="width: 100%;margin-bottom:16px;">
              <template #field>
                <el-table-column type="selection" width="30"/>
                <el-table-column type="index" width="30"/>
                <el-table-column label="所属平台" prop="platformCode" width="125" show-overflow-tooltip>
                  <template #default="scope">
										<span>{{
                        scope.row.hrnType ? scope.row.hrnType : scope.row.platformCode
                      }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="所属区域" prop="skuRegion" min-width="80">
                </el-table-column>
                <el-table-column label="平台SKU" prop="platformSku" min-width="250" show-overflow-tooltip>
                </el-table-column>
                <el-table-column label="TNW停售" prop="discontinuedFlag" min-width="80">
                  <template #default="scope">
                    {{ scope.row.discontinuedFlag === 1 ? '是' : '否' }}
                  </template>
                </el-table-column>
                <el-table-column prop="qtySwitch" label="锁定状态" align="center" min-width="100">
                  <template #header>
                    <span>锁定状态</span>
                    <el-tooltip content="未锁定展示[正常]，锁定则展示具体锁定原因" placement="top" effect="dark">
                      <el-icon style="margin-left: 4px; cursor: help;">
                        <QuestionFilled/>
                      </el-icon>
                    </el-tooltip>
                  </template>
                  <template #default="scope">
                    <el-tag :type="scope.row.qtySwitch === 0 ? 'success' : 'danger'"
                            style="white-space: normal; word-wrap: break-word; display: inline-block; height: auto; line-height: 1.5; padding: 3px 3px;">
                      {{ scope.row.qtySwitch === 0 ? '正常' : scope.row.lockReason ? scope.row.lockReason : '预售' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="库存上限" prop="upperLimit" min-width="80">
                </el-table-column>
                <el-table-column label="库存下限" prop="lowerLimit" min-width="80">
                </el-table-column>
                <el-table-column label="平台SKU条形码" prop="platformSkuBarcode" min-width="120" show-overflow-tooltip>
                </el-table-column>
                <el-table-column label="ASIN" prop="asin" min-width="120" show-overflow-tooltip>
                </el-table-column>
                <el-table-column label="操作人" prop="opName" min-width="70">
                </el-table-column>
                <el-table-column label="仓库SKU明细" min-width="800">
                  <template #default="scope">
                    <el-table :data="scope.row.variantSkuRelationList || []" style="width: 100%"
                              size="small" border show-overflow-tooltip>
                      <el-table-column prop="materialSku" label="仓库SKU" min-width="200" show-overflow-tooltip>
                      </el-table-column>
                      <el-table-column prop="amountRate" label="总费用比例" min-width="80">
                        <template #default="{ row }">
													<span>{{
                              row.amountRate ? (row.amountRate *
                                  100).toFixed(2) + '%' : '100%'
                            }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="productQuantity" label="产品件数" width="70">
                      </el-table-column>
                      <el-table-column prop="locationType" label="物流分类" width="150"
                                       show-overflow-tooltip>
                        <template #default="{ row }">
                          <span>{{ row.locationType || '-' }}</span>
                        </template>
                      </el-table-column>
                      <el-table-column prop="createTime" label="创建时间" width="150">
                      </el-table-column>
                      <el-table-column prop="updateTime" label="最后修改时间" width="150">
                        <template #default="{ row }">
                          <span>{{ row.updateTime || '-' }}</span>
                        </template>
                      </el-table-column>
                    </el-table>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="140" fixed="right">
                  <template #default="scope">
                    <div class="operation-buttons">
                      <el-button type="info" size="small"
                                 @click="relationLog(scope.row)">日志
                      </el-button>
                    </div>
                    <el-button v-hasPerm="'erp:sku:variant:edit'" type="primary" size="small"
                               @click="edit(scope.row)">编辑
                    </el-button>
                    <el-button v-hasPerm="'erp:sku:variant:del'" type="danger" size="small"
                               @click="del(scope.row)">删除
                    </el-button>
                  </template>
                </el-table-column>
              </template>
            </GlobalTable>
          </div>
        </el-card>
      </el-col>

    </el-row>
  </div>
  <!-- 子产品选择弹窗 -->
  <MaterialDialog ref="materialDailogRef" @getdata="getRows" type="product"></MaterialDialog>
  <el-dialog title="平台SKU与本地SKU关系导出" v-model="downloadVisable" width="60%">
    <Group @change="downGroupChange" defaultValue=""></Group>

    <template #footer>
      <el-button type="info" @click="downloadVisable = false">关闭</el-button>
      <el-button type="primary" @click="downloadData" :icon="Download">下载</el-button>
    </template>
  </el-dialog>
  <UploadDialog ref="uploadDialogRef" @upload="handleUpload"></UploadDialog>

  <edit-sku ref="editSkuRef" @confirm="editSkuFun"></edit-sku>

  <!-- 日志弹窗 -->
  <log-dialog ref="logDialogRef"></log-dialog>

  <!-- 设置安全库存弹窗 -->
  <el-dialog title="设置安全库存" v-model="safetyStockDialogVisible" width="400px">
    <el-form :model="safetyStockForm" label-width="100px">
      <el-form-item label="库存上限" required>
        <el-input-number v-model="safetyStockForm.upperLimit" :min="0" :precision="0" style="width: 100%"
                         placeholder="请输入库存上限"/>
      </el-form-item>
      <el-form-item label="库存下限" required>
        <el-input-number v-model="safetyStockForm.lowerLimit" :min="0" :precision="0" style="width: 100%"
                         placeholder="请输入库存下限"/>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="safetyStockDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmSetSafetyStock">确定</el-button>
    </template>
  </el-dialog>

  <!-- 设置锁定原因弹窗 -->
  <el-dialog title="锁定操作确认" v-model="lockReasonDialogVisible" width="450px">
    <el-alert
        :title="`确认将为选中的 ${selectedIdList.length} 条数据设为锁定`"
        type="warning"
        :closable="false"
        style="margin-bottom: 15px" />
    <el-form :model="lockReasonForm" label-width="100px">
      <el-form-item label="锁定原因" required>
        <el-select v-model="lockReasonForm.lockReason" placeholder="请选择锁定原因" style="width: 100%" clearable>
          <el-option label="预售" value="预售"/>
          <el-option label="TNW独家" value="TNW独家" />
          <el-option label="低库存锁定" value="低库存锁定" />
          <el-option label="其他" value="其他" />
        </el-select>
      </el-form-item>
      <el-form-item v-if="lockReasonForm.lockReason === '其他'" label="详细说明" required>
        <el-input v-model="lockReasonForm.otherReason" type="textarea" :rows="2"
                  placeholder="请输入锁定原因说明" maxlength="25" show-word-limit />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="lockReasonDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmSetLock">确定</el-button>
    </template>
  </el-dialog>

</template>
<script>
export default {name: "SKU配对"};
</script>
<script setup>

import {reactive, toRefs, ref, onMounted, watch} from 'vue';
import {WarningFilled, Search, Upload, Download, Refresh, Setting} from '@element-plus/icons-vue';
import Group from '@/components/header/group.vue';
import {ElMessage, ElMessageBox} from 'element-plus'
// import { Add } from '@element-plus/icons-vue'
import listApi from '@/api/amazon/listing/listingApi.js';
import {selectPlatformList} from '@/api/amazon/platform/platform.js'
import {CheckInputFloat, CheckInputInt} from '@/utils/index.js';
import MaterialDialog from "@/views/erp/baseinfo/material/materialDialog.vue";
import UploadDialog from '@/components/Upload/uploadDialog.vue';
import editSku from './components/edit_sku.vue';
import logDialog from './components/log_dialog.vue';
import ProductInOptApi from "@/api/amazon/product/productinoptApi.js";
import downloadFile from "@/utils/download-handler";
import listingApi from '@/api/amazon/listing/listingApi';
import {Plus} from "@icon-park/vue-next";
import { queryUserSkuRegions } from "@/api/sys/admin/user.js";
import { Lock, Unlock } from '@element-plus/icons-vue';
import { updateQtySwitch } from '@/api/erp/warehouse/inventoryApi.js';

const globalTable = ref();
let materialDailogRef = ref();
let uploadDialogRef = ref();
let editSkuRef = ref();
let logDialogRef = ref();
const state = reactive({
  queryParams: {
    skuType: "",
    skuQueryType: "1",
    platformSku: "",
    materialSku: "",
    platformCode: "",
    platformCodeList: [],
    hrnType: "",
    sheinType: '',
    qtySwitch: "",
    locationType: "",
    skuRegions: []
  },
  tableData: {records: [], total: 0},
  nowrow: {},
  downloadVisable: false,

  formData: {},
  downParams: {},
  uploadLoading: false,
  downLoading: false,
  downLoadingTemp: false,
  safetyStockLoading: false,
  platformList: [], // 平台列表
  skuRegions: [] // 用户SKU可视区域
});

// 安全库存弹窗相关状态
const safetyStockDialogVisible = ref(false);
const safetyStockForm = reactive({
  upperLimit: null,
  lowerLimit: null
});

// 锁定原因弹窗相关状态
const lockReasonDialogVisible = ref(false);
const lockReasonForm = reactive({
  lockReason: '',
  otherReason: ''
});

// 选中状态
const hasSelection = ref(false);
const selectedIdList = ref([]);

const {queryParams, tableData, nowrow, downloadVisable, downParams} = toRefs(state);

const platformCheckAll = ref(false);
const platformIndeterminate = ref(false);

watch(
    () => [state.queryParams.platformCodeList, state.platformList],
    () => {
      const selected = state.queryParams.platformCodeList || [];
      const total = state.platformList.length;
      if (!total || selected.length === 0) {
        platformCheckAll.value = false;
        platformIndeterminate.value = false;
        return;
      }
      const allSelected = state.platformList.every((item) => selected.includes(item.platformCode));
      platformCheckAll.value = allSelected;
      platformIndeterminate.value = !allSelected;
    },
    {deep: true}
);

function handlePlatformCheckAll(checked) {
  platformIndeterminate.value = false;
  state.queryParams.platformCodeList = checked
      ? state.platformList.map((item) => item.platformCode)
      : [];
  handleQuery();
}

function groupChange(obj) {
  state.queryParams.groupid = obj.groupid;
  state.queryParams.marketplaceid = obj.marketplaceid;
  handleQuery();
}

function downGroupChange(obj) {
  state.downParams.groupid = obj.groupid;
  state.downParams.marketplaceid = obj.marketplaceid;
}

function handleQuery() {
  globalTable.value.loadTable(state.queryParams);

  // 触发表格刷新
  state.queryParams.searchSession = new Date();
  if (!state.queryParams.platformCodeList || state.queryParams.platformCodeList.length === 0){
    state.queryParams.hrnType = null;
    state.queryParams.sheinType = null;
  }
  console.log('handleQuery called:', state.queryParams);
}

// 处理搜索
function handleSearch() {
  handleQuery();
}

// 重置搜索条件
function handleReset() {
  state.queryParams = {
    skuType: "",
    skuQueryType: '1',
    platformSku: "",
    materialSku: "",
    search: "",
    platformCode: "",
    platformCodeList: [],
    hrnType: "",
    sheinType: "",
    locationType: "",
    qtySwitch: null,
    skuRegions: [],
    asin: ''
  };
  handleQuery();
}

function handleDelete() {
  const selectedRows = globalTable.value.getSelectionRows();
  const idList = selectedRows.map(row => row.id).filter(id => id); // 过滤掉空的ID

  if (idList.length > 0) {
    ElMessageBox.confirm(
        `确定要删除选中的 ${idList.length} 条记录吗？`,
        '删除确认',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
    ).then(() => {
      listingApi.removeSku(idList).then(res => {
        ElMessage.success('删除成功');
        handleQuery();
      })
    }).catch(() => {
      ElMessage.info('已取消删除');
    });
  } else {
    ElMessage.warning('请选择要删除的记录');
  }
}

function exportSkuRelation() {
  // 获取选中的行
  const selectedRows = globalTable.value.getSelectionRows();
  const idList = selectedRows.map(row => row.id).filter(id => id); // 过滤掉空的ID

  const message = idList.length > 0 ?
      `确认导出选中的${idList.length}条SKU关系数据吗？` :
      '确认导出所有SKU关系数据吗？';

  ElMessageBox.confirm(message, '导出确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    state.downLoadingTemp = true
    listApi.downloadMskuFile({
      idList: idList,
      skuType: state.queryParams.skuType,
      skuQueryType: state.queryParams.skuQueryType,
      search: state.queryParams.search,
      platformCode: state.queryParams.platformCode,
      platformCodeList: state.queryParams.platformCodeList,
      hrnType: state.queryParams.hrnType,
      qtySwitch: state.queryParams.qtySwitch,
      skuRegions: state.queryParams.skuRegions,
      locationType: state.queryParams.locationType,
      asin: state.queryParams.asin
    }).then(res => {
      downloadFile.downloadError(res.data, "sku配对.xlsx")
      state.downLoadingTemp = false
    }).catch(() => {
      state.downLoadingTemp = false
    })
  }).catch(() => {
    ElMessage.info('已取消导出')
  })
}

function editSkuFun() {
  handleQuery()
}


function addSku() {
  editSkuRef.value.show();
}

function del(row) {
  ElMessageBox.confirm(`确认删除已选中的数据项?`, '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(res => {
    listingApi.removeSku(Array.of(row.id)).then(res => {
      ElMessage.success('操作成功 ！')
      handleQuery();
    })
  }).catch(() => ElMessage.info('已取消删除'));
}

function edit(row) {
  editSkuRef.value.show({
    id: row.id,
    platformCode: row.platformCode,
    hrnType: row.hrnType,
    platformSku: row.platformSku,
    platformSkuBarcode: row.platformSkuBarcode,
    qtySwitch: row.qtySwitch,
    lockReason: row.lockReason,
    discontinuedFlag: row.discontinuedFlag,
    upperLimit: row.upperLimit,
    lowerLimit: row.lowerLimit,
    platformSkuId: row.platformSkuId,
    asin: row.asin,
    variantSkuRelationList: row.variantSkuRelationList || []
  });
}

// 查看日志
function relationLog(row) {
  logDialogRef.value.show(row);
}

// 监听platformCode变化，当不是AU_HRN时清空hrnType
watch(() => state.queryParams.platformCode, (newValue) => {
  if (newValue !== 'AU_HRN') {
    state.queryParams.hrnType = '';
  }
});

onMounted(() => {
  // pageList()
  getPlatformList(); // 获取平台列表
  getUserSkuRegions(); // 获取用户SKU可视区域
  handleQuery()
})


function loadTableData(params) {
  // 如果返回空，则显示空数据
  listApi.pageList(params).then(res => {
    state.tableData.records = res.data.records || [];
    state.tableData.total = res.data.total || 0;
  })
}

function handleBind(row) {
  state.nowrow = row;
  materialDailogRef.value.show();
}

function getRows(rows) {
  if (rows && rows.length == 1) {
    var sku = rows[0].sku;
    ProductInOptApi.updateOptMsku({"pid": state.nowrow.pid, "msku": sku}).then((res) => {
      if (res.data == "isok") {
        state.nowrow.sku = rows[0].sku;
        state.nowrow.issfg = rows[0].issfg;
        state.nowrow.price = rows[0].price;
        state.nowrow.pkgweight = rows[0].weight;
        state.nowrow.image = rows[0].image;
        state.nowrow.name = rows[0].name;
        state.nowrow.fulfillable = rows[0].fulfillable;
        ElMessage.success("绑定成功！");
      } else {
        ElMessage.error("绑定失败！");
      }
    });

  } else {
    ElMessage.error("只能选择一个SKU进行绑定！");
  }
}

function downloadData() {
  var groupid = state.downParams.groupid;
  var marketplaceid = state.downParams.marketplaceid;
  if (state.downParams.groupid == "") {
    groupid = "all";
  }
  if (state.downParams.marketplaceid == "") {
    marketplaceid = null;
  }
  ProductInOptApi.downExcelMSKUData({"groupid": groupid, "marketplaceid": marketplaceid});
}

function openUpload() {
  uploadDialogRef.value.show({
    action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
    'template': "import_sku_relation",
    'title': "SKU映射关系导入",
    'tips': "注意：系统按每3000条数据分批处理。多箱规SKU请避免设置在临界点（如3000、6000），否则可能导致数据丢失。"
  });
}

function handleUpload(formDatas) {
  state.uploadLoading = true;
  listApi.uploadMskuFile(formDatas).then(res => {
    if ("error" === res.headers.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！")
      downloadFile.downloadError(res.data, "errorinfo.xlsx")

    } else {
      ElMessage.success("上传成功！");
      handleQuery();
    }
    uploadDialogRef.value.hide();
    location.reload();
  }).catch(e => {
    ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
    uploadDialogRef.value.hide();
  }).finally(() => {
    state.uploadLoading = false;
  });
}

// 获取平台列表
function getPlatformList() {
  selectPlatformList({}).then(res => {
    state.platformList = res.data || [];
  });
}

// 获取用户SKU可视区域
function getUserSkuRegions() {
  queryUserSkuRegions().then(res => {
    state.skuRegions = res.data || [];
  });
}

// 处理设置安全库存按钮点击
function handleSetSafetyStock() {
  const selectedRows = globalTable.value.getSelectionRows();
  const idList = selectedRows.map(row => row.id).filter(id => id); // 过滤掉空的ID

  if (idList.length === 0) {
    ElMessage.warning('请选择要设置安全库存的记录');
    return;
  }

  // 重置表单
  safetyStockForm.upperLimit = null;
  safetyStockForm.lowerLimit = null;
  safetyStockDialogVisible.value = true;
}

// 确认设置安全库存
function confirmSetSafetyStock() {
  if (safetyStockForm.upperLimit === null && safetyStockForm.lowerLimit === null) {
    ElMessage.warning('请填写库存上限或库存下限');
    return;
  }

  if (safetyStockForm.lowerLimit !== null && safetyStockForm.upperLimit !== null
      && safetyStockForm.lowerLimit > safetyStockForm.upperLimit) {
    ElMessage.warning('库存下限不能大于库存上限');
    return;
  }

  // 获取选中的行ID
  const selectedRows = globalTable.value.getSelectionRows();
  const idList = selectedRows.map(row => row.id).filter(id => id);

  // 二次确认
  ElMessageBox.confirm(
      `确定要为选中的 ${idList.length} 条记录设置安全库存吗？\n库存上限：${safetyStockForm.upperLimit}\n库存下限：${safetyStockForm.lowerLimit}`,
      '设置确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
  ).then(() => {
    // 调用API
    const params = {
      idList: idList,
      upperLimit: safetyStockForm.upperLimit,
      lowerLimit: safetyStockForm.lowerLimit
    };

    state.safetyStockLoading = true;
    listApi.setSafetyStock(params).then(res => {
      ElMessage.success('设置安全库存成功');
      safetyStockDialogVisible.value = false;
      handleQuery(); // 刷新表格数据
    }).catch(error => {
      ElMessage.error('设置安全库存失败');
      console.error('设置安全库存失败:', error);
    }).finally(() => {
      state.safetyStockLoading = false;
    });
  }).catch(() => {
    ElMessage.info('已取消设置');
  });
}

// 处理表格选择变化
function handleSelectionChange(selection) {
  hasSelection.value = selection && selection.length > 0;
  // 保存选中的ID列表
  selectedIdList.value = selection ? selection.map(row => row.id).filter(id => id) : [];
}

// 批量更新锁定状态
function handleBatchUpdateStatus(qtySwitch) {
  if (selectedIdList.value.length === 0) {
    ElMessage.warning('请选择要更新的数据');
    return;
  }

  const statusText = qtySwitch ? '设为锁定' : '解除锁定';

  // 如果是设为锁定，显示锁定原因弹窗
  if (qtySwitch) {
    // 重置表单，默认选择预售
    lockReasonForm.lockReason = '预售';
    lockReasonForm.otherReason = '';
    lockReasonDialogVisible.value = true;
    return;
  }

  // 解除锁定直接执行
  ElMessageBox.confirm(`确认将选中的 ${selectedIdList.value.length} 条数据 ${statusText}?`, '解锁操作确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    const params = {
      ids: selectedIdList.value,
      qtySwitch: qtySwitch
    };

    updateQtySwitch(params).then((response) => {
      ElMessage.success(`操作成功`);
      handleQuery();
      // 清空选择
      selectedIdList.value = [];
    }).catch((error) => {
      ElMessage.error('操作失败');
      console.error('操作失败:', error);
    });
  }).catch(() => {
    ElMessage.info('已取消操作');
  });
}

// 确认设置锁定
function confirmSetLock() {
  if (!lockReasonForm.lockReason) {
    ElMessage.warning('请选择锁定原因');
    return;
  }

  if (lockReasonForm.lockReason === '其他' && !lockReasonForm.otherReason) {
    ElMessage.warning('请填写详细说明');
    return;
  }

  // 如果选择"其他"，使用输入的详细说明作为锁定原因
  const finalLockReason = lockReasonForm.lockReason === '其他'
      ? lockReasonForm.otherReason
      : lockReasonForm.lockReason;

  const params = {
    ids: selectedIdList.value,
    qtySwitch: true,
    lockReason: finalLockReason
  };

  updateQtySwitch(params).then((response) => {
    ElMessage.success('操作成功');
    lockReasonDialogVisible.value = false;
    handleQuery();
    // 清空选择
    selectedIdList.value = [];
  }).catch((error) => {
    ElMessage.error('操作失败');
    console.error('操作失败:', error);
  });
}

</script>

<style scoped>
.app-container {
  padding: 2px;
}

:deep(.el-card__body) {
  padding: 10px;
}

.img-40 {
  width: 40px;
  height: 40px;
  flex: none;
  margin-right: 8px;
}

.nested-table {
  margin-top: 20px;
}

.el-table {
  margin-bottom: 20px;
}

:deep(.el-table__expanded-cell) {
  padding: 20px 50px !important;
}

:deep(.el-table__expand-icon) {
  margin-right: 10px;
}

/* 操作按钮样式 */
.operation-buttons {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 100%;
  min-height: 40px;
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

.toolbar-btns:deep(.el-button) {
  padding-left: 10px;
  padding-right: 10px;
}

.toolbar-btns {
  width: 100%;
}
</style>
