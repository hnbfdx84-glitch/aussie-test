<template>
  <div class="main-sty el-white-bg">
    <el-form ref="queryFormRef" :model="queryParams" :inline="true">
      <!-- <el-form-item prop="name" label="名称/SKU/备注">
            <el-input v-model="queryParams.search" clearable placeholder="多个以,(逗号)或者回车分割" />
          </el-form-item> -->

      <el-form-item prop="name" label="SKU">
        <div class="search-wrapper">
          <!-- SKU查询类型 -->
          <el-select v-model="queryParams.skuQueryType" class="search-select" style="width: 140; margin-right: 10px;">
            <el-option label="模糊查询" value="1"/>
            <el-option label="左模糊查询" value="2"/>
            <el-option label="右模糊查询" value="3"/>
            <el-option label="精确查询" value="4"/>
          </el-select>

          <!-- 关键字搜索框 -->
          <el-input class="search-input" @input="handleQuery" v-model="queryParams.platformSku" style="width: 260px" clearable
            placeholder="平台SKU,多个以(逗号)或者回车分割">
            <!-- 右侧提醒按钮 -->
<!--            <template #append>-->
<!--              <el-tooltip content="多个关键字时，仅支持精确查询，并且已选择的查询类型不纳入查询条件" placement="top" effect="dark">-->
<!--                <el-icon style="width: auto; cursor: help;">-->
<!--                  <QuestionFilled />-->
<!--                </el-icon>-->
<!--              </el-tooltip>-->
<!--            </template>-->
          </el-input>

          <el-input class="search-input" @input="handleQuery" v-model="queryParams.materialSku" style="min-width: 280px; margin-left: 10px; margin-right:10px;" clearable
                    placeholder="仓库SKU,多个以(逗号)或者回车分割">
            <!-- 右侧提醒按钮 -->
            <template #append>
              <el-tooltip content="多个关键字时，仅支持精确查询，并且已选择的查询类型不纳入查询条件" placement="top" effect="dark">
                <el-icon style="width: auto; cursor: help;">
                  <QuestionFilled />
                </el-icon>
              </el-tooltip>
            </template>
          </el-input>
          <el-button type="primary" @click="handleQuery" :icon="Search">搜索</el-button>
          <el-button @click="resetQuery" :icon="Refresh">重置</el-button>
        </div>
      </el-form-item>

      <el-form-item label="仓库">
        <el-select v-model="queryParams.warehouseIdList" placeholder="选择仓库" clearable multiple filterable
                   style="width: 140px" @change="warehouseChange">
          <el-option v-for="(item, index) in state.warehouseList" :key="index" :label="item.name" :value="item.id"/>
        </el-select>
      </el-form-item>
      <el-form-item label="是否预售">
        <el-select v-model="queryParams.tnwPresale" placeholder="是否预售" clearable filterable
                   style="width: 120px" @change="warehouseChange">
          <el-option v-for="(item, index) in [{id: 1, name: '是'},{id: 0, name: '否'}]" :key="index" :label="item.name" :value="item.id"/>
        </el-select>
      </el-form-item>
      <el-form-item label="是否优先">
        <el-select v-model="queryParams.tnwStockPriority" placeholder="是否优先" clearable filterable
                   style="width: 120px; margin-right: 10px;" @change="warehouseChange">
          <el-option v-for="(item, index) in [{id: 1, name: '是'},{id: 0, name: '否'}]" :key="index" :label="item.name" :value="item.id"/>
        </el-select>
        <el-button v-hasPerm="'erp:tnw:inventory:view:history'" @click="downloadInvFile">日志 / 文件 / 额外SKU</el-button>
      </el-form-item>
      <el-form-item>
        <el-button v-hasPerm="'erp:tnw:inventory:presale'" @click="openImportPresale">批量导入预售</el-button>
        <el-button v-hasPerm="'erp:tnw:inventory:exportPreSale'" @click="downloadPresale">导出预售</el-button>
        <el-button v-hasPerm="'erp:tnw:inventory:priority'" @click="downloadPriority">导出优先</el-button>
        <el-button v-hasPerm="'erp:tnw:inventory:export'" @click="downloadTnwStock">导出TNW库存</el-button>
      </el-form-item>
    </el-form>



    <div class="nested-table" style="height: 780px;overflow-y: scroll">
      <el-row style="height: 40px;font-weight: bold;background: #dddddd;line-height:40px">
        <el-col :span="4">
          <p style="text-align: center">平台SKU</p>
        </el-col>
        <el-col :span="2">
          <p style="text-align: center">TNW SKU</p>
        </el-col>
        <el-col :span="18">
          <p style="text-align: center">仓库SKU信息</p>
        </el-col>
      </el-row>
      <el-row style="border: 1px solid #EEEEEE" v-for="(item, index) in state.tableData" :ref="'tableRef' + index">
        <el-col :span="4"
                style=" display: flex; align-items: center; justify-content: center;max-height: 1200px; gap: 4px;">
          <span>{{ item.sku }}</span>
          <el-icon
              v-if="item.sku"
              @click="copyText(item.sku)"
              style="cursor: pointer; color: #409EFF; flex-shrink: 0;"
              title="复制"
          >
            <DocumentCopy/>
          </el-icon>
        </el-col>
        <el-col :span="2"
                style=" display: flex; align-items: center; justify-content: center;max-height: 1200px; gap: 4px;">
          <span>{{ item.platformSkuId }}</span>
          <el-icon
              v-if="item.platformSkuId"
              @click="copyText(item.platformSkuId)"
              style="cursor: pointer; color: #409EFF; flex-shrink: 0;"
              title="复制"
          >
            <DocumentCopy/>
          </el-icon>
        </el-col>
        <el-col :span="18">
          <el-table :data="item.detailsList" :border="true">
            <el-table-column prop="warehouseCode" label="仓库编码" width="100" show-overflow-tooltip/>
            <el-table-column prop="lowerLimit" label="下限" width="80"/>
            <el-table-column prop="upperLimit" label="上限" width="80"/>
            <el-table-column prop="qty" label="平台库存" width="80"/>
            <el-table-column label="TNW预售" width="80">
              <template #default="scope">
                <div v-hasPerm="'erp:tnw:inventory:presale'" class="age-priority-cell" :class="{
                  'age-priority-active': scope.row.tnwPresale && scope.row.inventoryDetailVOS && scope.row.inventoryDetailVOS[0].tnwPresale
                }">
                  <span
                      v-if="scope.row.inventoryDetailVOS && scope.row.inventoryDetailVOS.length && !scope.row.inventoryDetailVOS[0].isTotal"
                      @click="changePreSaleByWarehouse(scope.row, item.detailsList)">
                    <span v-if="scope.row.tnwPresale && scope.row.inventoryDetailVOS[0].tnwPresale" class="star-icon">⭐️</span>
                    <span v-else class="star-icon-empty">☆</span>
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="预售库存" width="80">
              <template #default="{row} ">
                {{row.tnwPresale && row.inventoryDetailVOS && row.inventoryDetailVOS[0].tnwPresale ? row.plTnwPresaleCount : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="tnwPresaleDate" label="预售时间" width="100">
              <template #default="{row}">
                {{ row.tnwPresale && row.inventoryDetailVOS && row.inventoryDetailVOS[0].tnwPresale ? dateFormate(row.tnwPresaleDate) : '' }}
              </template>
            </el-table-column>
            <el-table-column label="TNW库存优先" width="110">
              <template #default="scope">
                <div v-hasPerm="'erp:tnw:inventory:priority'" class="age-priority-cell" :class="{
                  'age-priority-active': scope.row.tnwStockPriority && scope.row.inventoryDetailVOS && scope.row.inventoryDetailVOS[0].tnwStockPriority
                }">
                  <span
                      v-if="scope.row.inventoryDetailVOS && scope.row.inventoryDetailVOS.length && !scope.row.inventoryDetailVOS[0].isTotal"
                      @click="changeStockPriorityByWarehouse(scope.row, item.detailsList)">
                    <span v-if="scope.row.tnwStockPriority && scope.row.inventoryDetailVOS[0].tnwStockPriority" class="star-icon">⭐️</span>
                    <span v-else class="star-icon-empty">☆</span>
                  </span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="库存优先数量" width="120">
              <template #default="{row}">
                {{ row.tnwStockPriority && row.inventoryDetailVOS && row.inventoryDetailVOS[0].tnwStockPriority ? row.inventoryDetailVOS[0].tnwPriorityCount : '' }}
              </template>
            </el-table-column>
            <el-table-column prop="tnwPresaleDate" label="仓库SKU信息" min-width="610">
              <template #default="scope">
                <el-table :data="scope.row.inventoryDetailVOS" :border="true" style="width: 570px">
                  <el-table-column :show-overflow-tooltip="true" prop="materialSku" label="仓库SKU" width="180"/>
                  <el-table-column prop="productQuantity" label="关联数量" width="80"/>
                  <el-table-column prop="quantity" label="可售库存" width="100">
                    <template #default="{ row }">
                     {{ getFinalQuantity(row) }}
                    </template>
                  </el-table-column>
                  <el-table-column prop="quantity" label="可用库存" width="100">
                    <template #default="{ row }">
                      <span v-if="!row.isTotal && hasPermission('erp:tnw:inventory:canUse')" class="editable-qty" @click="openQtyDialog(row)">{{ row.quantity }}</span>
                      <span v-else>{{ row.quantity }}</span>
                    </template>
                  </el-table-column>
<!--                  <el-table-column prop="waitOutQty" label="待发库存" width="100">-->
<!--                    <template #default="{ row }">-->
<!--                      {{ row.waitOutQty ? row.waitOutQty : 0 }}-->
<!--                    </template>-->
<!--                  </el-table-column>-->
<!--                  <el-table-column prop="freezeQty" label="冻结库存" width="100">-->
<!--                    <template #default="{ row }">-->
<!--                      {{ row.freezeQty ? row.freezeQty : 0 }}-->
<!--                    </template>-->
<!--                  </el-table-column>-->
                  <el-table-column prop="productQuantity" label="TNW独家" width="100">
                    <template #default="{ row }">
                      <div v-hasPerm="'erp:tnw:inventory:tnwExclusive'" class="age-priority-cell" :class="{
                        'age-priority-active': row.tnwExclusive
                      }">
                        <span v-if="!row.isTotal" @click="setTnwExclusive(row)">
                          <span v-if="row.tnwExclusive" class="star-icon">⭐️</span>
                          <span v-else class="star-icon-empty">☆</span>
                        </span>
                      </div>
                    </template>
                  </el-table-column>
                  <!-- TNW库存优先已移至外层“预售时间”列之后 -->
                  <!--                    <el-table-column  label="优先数量" width="80">-->
                  <!--                      <template #default="{ row }" >-->
                  <!--                        <div v-if="!row.isTotal && row.tnwStockPriority">-->
                  <!--                          {{row.tnwPriorityCount}}-->
                  <!--                        </div>-->
                  <!--                      </template>-->
                  <!--                    </el-table-column>-->
                  <!-- TNW预售已移至外层“预售时间”列之后 -->
                  <!--                    <el-table-column  label="预售数量" width="80">-->
                  <!--                      <template #default="{ row }" >-->
                  <!--                        <div v-if="!row.isTotal && row.tnwPresale ">-->
                  <!--                          {{row.tnwPresaleCount}}-->
                  <!--                        </div>-->
                  <!--                      </template>-->
                  <!--                    </el-table-column>-->
                  <!--                    <el-table-column  label="预售时间" width="80">-->
                  <!--                      <template #default="{ row }" >-->
                  <!--                        <div v-if="!row.isTotal && row.tnwPresale ">-->
                  <!--                          {{new Date(row.tnwPresaleDate).toLocaleDateString()}}-->
                  <!--                        </div>-->
                  <!--                      </template>-->
                  <!--                    </el-table-column>-->
                </el-table>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
      </el-row>
    </div>
    <el-row style="margin-top: 5px">
      <el-col :span="24">
        <el-pagination :current-page="state.queryParams.currentpage" :page-size="state.queryParams.pagesize"
          :total="state.tnwTotal" @current-change="handlePageChange" @size-change="handleSizeChange"
          layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]" background />
      </el-col>
    </el-row>

    <el-dialog v-model="qtyDialogVisible" title="修改可用库存" width="400">
      <el-form label-width="auto">
        <el-form-item label="仓库SKU">
          <span>{{ qtyForm.sku }}</span>
        </el-form-item>
        <el-form-item label="仓库">
          <span>{{ qtyForm.warehouseCode }}</span>
        </el-form-item>
        <el-form-item label="可用库存">
          <el-input v-model="qtyForm.quantity" placeholder="请输入可用库存数量" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="qtyDialogVisible = false">取消</el-button>
          <el-button type="primary" :loading="qtySubmitLoading" @click="submitQtyDialog">提交</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="tnwStockPriorityVisible" title="TNW库存优先" width="400"
      :before-close="handleTnwStockPriorityClose">
      <el-form label-width="auto">
        <el-form-item label="库存优先数量">
          <el-input v-model="currentRow.tnwPriorityCount" />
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
          <el-input v-model="currentRow.tnwPresaleCount" />
        </el-form-item>
        <el-form-item label="预售时间">
          <el-date-picker v-model="currentRow.tnwPresaleDate" type="date" :disabled-date="disabledDate" />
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


    <el-dialog v-model="platformExclusiveVisible" title="独家平台" width="400" :before-close="handlePlatformExclusiveClose">
      <el-form label-width="auto" style="max-width: 400px">
        <el-form-item label="平台">
          <el-select v-model="tnwExclusive" placeholder="选择平台" clearable filterable>
            <el-option v-for="(val, key) in platformList" :key="key" :label="val.platformName + '(' + val.platformCode + ')'"
              :value="val.platformCode" />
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
            <el-col :span="8">
              <el-date-picker v-model="state.queryOperationLogDto.createDate" type="date" aria-label="Pick a date"
                placeholder="start date" style="width: 100%" />
            </el-col>
            <el-col :span="8">
              <el-input v-model="state.queryOperationLogDto.search" clearable style="width: 99%;margin-left: 5px;" placeholder="日志" />
            </el-col>
            <el-col :span="8">
              <el-input v-model="state.queryOperationLogDto.account" clearable style="width: 180px;margin-left: 5px" placeholder="操作人" />
              <el-button style="margin-left: 5px" @click="searchOperateLog">查询</el-button>
            </el-col>
          </el-form-item>
        </el-form>
        <el-table :data="state.operateLogList" stripe style="width: 100%" max-height="470">
          <el-table-column prop="time" label="操作时间" width="180" />
          <el-table-column prop="username" label="操作人" width="180" />
          <el-table-column :show-overflow-tooltip="true" prop="description" label="日志" />
        </el-table>
        <el-pagination :current-page="state.queryOperationLogDto.currentpage"
          :page-size="state.queryOperationLogDto.pagesize" :total="state.operateLogtotal"
          @current-change="opLogHandlePageChange" @size-change="opLogHandleSizeChange"
          layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]" background />
      </el-tab-pane>
      <el-tab-pane label="库存文件">
        <el-form style="max-width: 600px" label-width="auto" size="default">
          <el-form-item label="时间">
            <el-col :span="8">
              <el-date-picker v-model="state.queryInventoryHistory.startTime" type="Date" aria-label="Pick a date"
                placeholder="start date" style="width: 100%" />
            </el-col>
            <el-col class="text-center" :span="1" style="margin: 0 0.5rem">-</el-col>
            <el-col :span="8">
              <el-date-picker v-model="state.queryInventoryHistory.endTime" type="date" aria-label="end time"
                placeholder="end time" style="width: 100%" />
            </el-col>
            <el-col :span="6">
              <el-button style="margin-left: 10px" @click="searchHistory">查询</el-button>
            </el-col>

          </el-form-item>
        </el-form>
        <el-table :data="state.inventoryHistoryList" max-height="470">
          <el-table-column property="createTime" label="创建时间" width="200" />
          <el-table-column property="fileName" label="文件名" width="200" />
          <el-table-column property="address" label="下载">
            <template #default="scope">
              <a style="text-decoration: none;color: #3c8bfa" :href="scope.row.url">下载</a>
            </template>
          </el-table-column>
        </el-table>
        <el-pagination :current-page="state.queryInventoryHistory.currentpage"
          :page-size="state.queryInventoryHistory.pagesize" :total="state.inventoryHistorytotal"
          @current-change="histoeryHandlePageChange" @size-change="histoeryHandleSizeChange"
          layout="total, sizes, prev, pager, next, jumper" :page-sizes="[10, 20, 50, 100, 300, 500]" background />
      </el-tab-pane>

      <el-tab-pane label="额外SKU">
        <el-form label-width="auto" size="default">
          <el-form-item label="SKU查询">
            <el-col :span="16">
              <el-input v-model="state.searchSku" @input="searchSKu" clearable style="width: 180px;margin-left: 5px"
                        placeholder="SKU" />
              <el-button style="margin-left: 5px" @click="searchSKu">查询</el-button>
              <el-button @click="addSKU">添加SKU</el-button>
            </el-col>
<!--            <el-col :span="2">-->
<!--              <el-button @click="searchHistory">添加SKU</el-button>-->
<!--            </el-col>-->
          </el-form-item>
        </el-form>
        <el-table :data="state.tnwExtraSku" stripe style="width: 100%" max-height="500">
          <el-table-column prop="time" label="SKU" width="180" >
            <template #default="scope">
              <span>{{scope.row}}</span>
            </template>
          </el-table-column>
          <el-table-column prop="time" label="操作" width="180" >
            <template #default="scope">
              <el-button @click="handleExtraSku(scope.row, scope.$index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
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

  <!-- 添加SKU弹窗 -->
  <el-dialog v-model="state.addSkuDialogVisible" title="添加SKU" width="500px">
    <el-input
      v-model="state.addSkuText"
      type="textarea"
      :rows="6"
      placeholder="请输入SKU，多个SKU请用换行或逗号分隔"
    />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="state.addSkuDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAddSku">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script>
export default { name: "仓库库存管理" };
</script>
<script setup>
// Vue依赖
import { onMounted, reactive, ref, toRefs, cloneVNode, nextTick, watch } from 'vue';
import { useRoute } from 'vue-router';
// API依赖
import warehouseAddressApi from '@/api/erp/warehouse/warehouseAddressApi.js';
import warehouseAPI from '@/api/erp/warehouse/warehouseApi.js';
import materialApi from '@/api/erp/material/materialApi';
import { selectPlatformList } from '@/api/amazon/platform/platform'
import moment from 'moment'
import {listConfigPages, updateConfigAccount} from "@/api/sys/admin/config.js"
import {
  inventoryList,
  downloadPresaleApi,
  exportTnwStockList,
  inventoryTnwList,
  handleAgePriority,
  inventoryInfoExport,
  importAgePriority,
  importTnwPresale,
  inventoryTnwWarehouse,
  getTnwInventoryLog,
  updateQuantity
} from '@/api/erp/warehouse/inventoryApi.js';
import inventoryAPI from '@/api/erp/inventory/inventoryApi.js';
import { hasPermission } from "@/utils/permission.js";
// 组件依赖
import { Search, Edit, Refresh, Delete, Upload, DocumentCopy } from '@element-plus/icons-vue';
import { Plus, Help } from '@icon-park/vue-next';
import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
import GlobalTable from "@/components/Table/GlobalTable/index.vue";

import WarehouseDialog from "@/views/erp/warehouse/base/warehouseDialog.vue"
import downloadFile from "@/utils/download-handler";
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import { isInt, copyText } from "@/utils";
const queryFormRef = ref(ElForm);
const route = useRoute();
const dataFormRef = ref(ElForm);
const downloadInvFileVisible = ref(false);
const uploadDialogRef = ref();
const uploadType = ref('agePriority');
const tableRef1 = ref(null);
const defaultTime = ref < [Date, Date] > ([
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
  searchSku: null,
  initSkuList: [],
  defaultTime: [],
  currentRow: null,
  configDTO: {},
  currentDetails: [],
  platformList: [],
  tnwStockPriorityVisible: false,
  tnwPresaleVisible: false,
  platformExclusiveVisible: false,
  addSkuDialogVisible: false,
  addSkuText: '',
  tnwExclusive: null,
  handlerid: "",
  // 表格树数据
  tableData: [],
  tnwExtraSku: [],
  operateLogList: [],
  operateLogtotal: [],
  // 弹窗属性
  dialog: { visible: false },
  warehouseDailog: { visible: false },
  // 查询参数
  queryParams: { skuQueryType: '1', status: 1, name: '', search: "", hasStock: 0, warehouseIdList: [], currentpage: 1, pagesize: 10 },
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
  const today = Date.now()
  const max = today + 36 * 24 * 60 * 60 * 1000
  return time.getTime() <= today || time.getTime() > max
}

function dateFormate(date){

  return moment(date).format("YYYY-MM-DD");
}

function handlePlatformExclusiveClose() {
  platformExclusiveVisible.value = false
}

function opLogHandlePageChange(page) {
  state.queryOperationLogDto.currentpage = page
  searchOperateLog();
}

function editSku(){

}



function loadSkuTableData() {
  let param = {key: 'tnw_extra_sku',pageSize: 100}
  listConfigPages(param).then(res => {
    state.configDTO =res.data.records ? res.data.records[0]: null;
    if (state.configDTO){
      state.initSkuList = JSON.parse(state.configDTO.value)
      searchSKu()
    }
  })
}


function searchSKu() {
  state.tnwExtraSku = []
  for (let i = 0; i < state.initSkuList.length; i++) {
    if (state.searchSku){
       if (state.initSkuList[i].indexOf(state.searchSku.toUpperCase()) >= 0){
         state.tnwExtraSku.push(state.initSkuList[i])
       }
    }else {
      state.tnwExtraSku.push(state.initSkuList[i])
    }
  }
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
  inventoryAPI.updateSkuTnwExclusive({ tnwExclusive: tnwEx, sku: sku }).then(res => {
    handleQuery()
  })

}

function handleTnwStockPriorityClose() {
  tnwStockPriorityVisible.value = false
}
function changeStockPriority(row, details) {
  currentRow.value = row
  currentDetails.value = details
  if (row.tnwStockPriority && row.inventoryDetailVOS[0].tnwStockPriority) {
    handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwStockPriority", ['tnwPriorityCount', 'sku']);
  } else {
    //判断是否有预售的库存，有则无法设置优先库存
    tnwStockPriorityVisible.value = true
  }
}

function getFinalQuantity(row) {
  if (!row) return 0;

  const quantity = Number(row.quantity) || 0;
  const waitOutQty = Number(row.waitOutQty) || 0;
  const freezeQty = Number(row.freezeQty) || 0;

  if (quantity <= 0) return 0;

  return Math.max(0, quantity - waitOutQty - freezeQty);
}

// 外层仓库行的“TNW库存优先”标记：优先取仓库级字段，没有则取第一条明细
function getWarehousePriorityFlag(detailsRow) {
  if (detailsRow.tnwStockPriority !== null) {
    return !!detailsRow.tnwStockPriority
  }
  const first = (detailsRow.inventoryDetailVOS || [])[0]
  return !!(first && first.tnwStockPriority)
}

// 外层仓库行的优先库存数量：仅在设置了库存优先时展示
function getWarehousePriorityCount(detailsRow) {
  if (!getWarehousePriorityFlag(detailsRow)) {
    return ''
  }
  if (detailsRow.tnwPriorityCount !== undefined && detailsRow.tnwPriorityCount !== null) {
    return detailsRow.tnwPriorityCount
  }
  const first = (detailsRow.inventoryDetailVOS || [])[0]
  if (!first || first.tnwPriorityCount === undefined || first.tnwPriorityCount === null) {
    return ''
  }
  return first.tnwPriorityCount
}

// 外层行（按仓库）点击库存优先：以仓库级状态为准，同步到明细行后再走原有逻辑
function changeStockPriorityByWarehouse(detailsRow, details) {
  const target = (detailsRow.inventoryDetailVOS || [])[0]
  if (!target) {
    return
  }
  if(detailsRow.tnwPresale){
    ElMessage.error( " 已设置预售库存，无法设置优先库存");
    return
  }
  // target.tnwStockPriority = getWarehousePriorityFlag(detailsRow)
  changeStockPriority(detailsRow, details)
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
    ElMessage.error("请选择需要独家的平台"); return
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
  if (row.tnwPresale && row.inventoryDetailVOS[0].tnwPresale) {
    handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwPresale", ['tnwPresaleCount', 'tnwPresaleDate', 'sku']);
  } else {
    tnwPresaleVisible.value = true
    handleQuery()
  }
}

// 外层行（按仓库）点击预售：以仓库级预售状态为准，同步到明细行后再走原有逻辑
function changePreSaleByWarehouse(detailsRow, details) {
  const target = (detailsRow.inventoryDetailVOS || [])[0]
  if (!target) {
    return
  }
  if(detailsRow.tnwStockPriority){
    ElMessage.error( " 已设置优先库存，无法设置预售");
    return
  }
  // target.tnwPresale = detailsRow.tnwPresale
  changePreSale(detailsRow, details)
}

// 可用库存修改弹窗
const qtyDialogVisible = ref(false)
const qtySubmitLoading = ref(false)
const qtyForm = reactive({
  inventoryId: null,
  sku: '',
  warehouseCode: '',
  quantity: null
})

// 点击可用库存的数字，打开修改弹窗
function openQtyDialog(row) {
  if (!row || row.isTotal) {
    return
  }
  qtyForm.inventoryId = row.inventoryId
  qtyForm.sku = row.materialSku || row.sku
  qtyForm.warehouseCode = row.warehouseCode
  qtyForm.quantity = row.quantity
  qtyDialogVisible.value = true
}

// 提交可用库存修改
function submitQtyDialog() {
  if (qtyForm.quantity === '' || qtyForm.quantity === null || qtyForm.quantity === undefined) {
    ElMessage.error("请输入可用库存数量")
    return
  }
  const quantity = Number(qtyForm.quantity)
  if (!isInt(quantity) || quantity < 0) {
    ElMessage.error("可用库存必须为非负整数")
    return
  }
  qtySubmitLoading.value = true
  updateQuantity({ id: qtyForm.inventoryId, quantity: quantity }).then(() => {
    ElMessage.success("修改成功")
    qtyDialogVisible.value = false
    handleQuery()
  }).finally(() => {
    qtySubmitLoading.value = false
  })
}

function submitTnwStockPriority() {
  // if (!currentRow.value['tnwPriorityCount'] || currentRow.value['tnwPriorityCount'] < 1){
  //   ElMessage.error("请输入优先售卖的库存数量");return
  // }
  if (!isInt(currentRow.value['tnwPriorityCount'])) {
    ElMessage.error("优先售卖库存必须为整数"); return
  }
  handleAgePriorityClick(currentDetails.value, currentRow.value, "tnwStockPriority", ['tnwPriorityCount', 'sku']);
}

function submitTnwPreSale() {
  if (!currentRow.value['tnwPresaleCount'] || currentRow.value['tnwPresaleCount'] < 1) {
    ElMessage.error("请输入预售的库存数量"); return
  }
  if (!isInt(currentRow.value['tnwPresaleCount'])) {
    ElMessage.error("预售库存数量必须为整数"); return
  }
  if (!currentRow.value['tnwPresaleDate']) {
    ElMessage.error("请选择预售日期"); return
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
 * 导出库存
 */

function exportInventory() {
  let skuList = [];
  for (let i = 0; i < state.selection.length; i++) {
    skuList.push(state.selection[i].sku)
  }
  state.queryParams.skuList = skuList
  state.downloadLoading = true
  inventoryInfoExport(state.queryParams).then(res => {
    state.downloadLoading = false
    let time = new Date().getTime();
    downloadFile.downloadError(res.data, "inventory_info_" + time + ".xlsx")
  }).catch(e => {
    state.downloadLoading = false
  })
}

/**
 * 查询
     */
function handleQuery() {
  loadtableData(state.queryParams)
}
function warehouseList() {
  inventoryTnwWarehouse({}).then(res => {
    let data  = res.data
    if ( data) data = sortByName(data)
    state.warehouseList = data
  })
}

/**
 * 对包含name属性的对象数组按字母顺序排序
 * @param {Array} arr - 包含name属性的对象数组
 * @returns {Array} - 排序后的数组
 */
function sortByName(arr) {
  if (!Array.isArray(arr)) {
    return [];
  }

  return [...arr].sort((a, b) => {
    const nameA = (a.name || '').toString().toLowerCase();
    const nameB = (b.name || '').toString().toLowerCase();

    if (nameA < nameB) return -1;
    if (nameA > nameB) return 1;
    return 0;
  });
}




function handleClose() {
  state.warehouseDailog.visible = false;
}

function handleBound(row) {
  state.warehouseDailog.visible = true;
  state.handlerid = row.id;
}
function unboundAddress(addressid, warehouseid) {
  warehouseAddressApi.unboundWarehouseAddress(addressid, { "warehouseids": warehouseid }).then(res => {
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
  warehouseAddressApi.bindWarehouseAddress(state.handlerid, { "warehouseids": myids }).then(res => {
    ElMessage.success('绑定成功');
    handleQuery();
  })
}

function loadtableData(params) {
  //请求库存数据
  params.type = "pur"
  inventoryTnwList(params).then(res => {
    state.tableData = res.data.records
    state.tnwTotal = res.data.total
  });
}
/**
 * 重置查询
 */
function resetQuery() {
  try {
    queryFormRef.value.resetFields();
  } catch (error) {
    console.warn('resetFields failed:', error);
  }
  // 手动重置所有查询参数（表单 prop 未完整绑定，resetFields 无法清干净）
  Object.assign(state.queryParams, {
    skuQueryType: '1',
    status: 1,
    name: '',
    search: '',
    hasStock: 0,
    platformSku: '',
    materialSku: '',
    warehouseIdList: [],
    tnwPresale: undefined,
    tnwStockPriority: undefined,
    warehouseid: '',
    currentpage: 1,
    searchSession: new Date().getTime()
  });
  handleQuery()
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

// 处理高库龄优先 / TNW预售 / TNW库存优先 点击
function handleAgePriorityClick(details, warehouseRow, typeStr, args) {
  // 如果是总计行，不处理
  if (warehouseRow.isTotal) {
    return;
  }
  const firstVo = (warehouseRow.inventoryDetailVOS || [])[0]
  // 点击行的目标状态（取反）
  const targetFlag = !(warehouseRow[typeStr] && firstVo && firstVo[typeStr])
  // 构建agePriorityList
  const agePriorityList = [];
  details.map(detail => {
    const vos = detail.inventoryDetailVOS || [];
    // 同一平台SKU下：只有点击的仓库按新状态设置，其他仓库统一取消
    const isTargetWarehouse = detail.warehouseCode === warehouseRow.warehouseCode;
    for (let i = 0; i < vos.length; i++) {
      let obj = {
        updateType: typeStr,
        inventoryId: vos[i].inventoryId,
      }
      // 外层仓库行没有sku，统一取库存明细上的平台SKU，避免提交 sku 为 null
      const sku = vos[i].sku || (vos[0] && vos[0].sku)
      if (sku) {
        obj['sku'] = sku
      }
      // 归属仓库取当前明细所在仓库，而非点击行的仓库
      obj['warehouseCode'] = detail.warehouseCode
      if (isTargetWarehouse) {
        obj[typeStr] = targetFlag
        if (args) {
          args.forEach(arg => {
            if (arg === 'sku') {
              return
            }
            let val = warehouseRow[arg]
            // 数量类字段（预售数量/优先数量）统一转为数字，避免提交"222"这类字符串
            if ((arg === 'tnwPresaleCount' || arg === 'tnwPriorityCount') && val !== null && val !== undefined && val !== '') {
              val = Number(val)
            }
            obj[arg] = val
          })
        }
        // 优先库存数量只在设置优先库存时补全，避免污染预售的提交数据
        if (typeStr === 'tnwStockPriority' && obj['tnwPriorityCount'] === undefined) {
          obj['tnwPriorityCount'] = currentRow.value['tnwPriorityCount']
        }
      } else {
        obj[typeStr] = false
        if (args) {
          args.forEach(arg => {
            if (arg !== 'sku') {
              detail[arg] = null;
              obj[arg] = null
            }
          })
        }
      }
      agePriorityList.push(obj)
    }
  });


  // 调用API
  handleAgePriority({ agePriorityList }).then(res => {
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


function downloadPresale(obj) {
  let params = obj ? obj : {};
  downloadPresaleApi(params).then(res => {
    downloadFile.downloadError(res.data,"预售库存-"+moment(new Date()).format("YYYYMMDDHHmmss")+".xlsx");
  })
}

function downloadPriority(){
  downloadPresale({ ftypes: 'priority' })
}

function downloadTnwStock() {
  // 导出与列表查询保持一致的条件
  const params = {
    skuQueryType: state.queryParams.skuQueryType,
    platformSku: state.queryParams.platformSku,
    materialSku: state.queryParams.materialSku,
    warehouseIdList: state.queryParams.warehouseIdList,
    tnwPresale: state.queryParams.tnwPresale,
    tnwStockPriority: state.queryParams.tnwStockPriority,
    type: 'pur'
  }
  exportTnwStockList(params).then(res => {
    downloadFile.downloadSuccess(res.data, "TNW库存-" + moment(new Date()).format("YYYYMMDDHHmmss") + ".xlsx");
  }).catch(e => {
    downloadFile.downloadFail(e);
  })
}




function platformExclusive() {
  platformExclusiveVisible.value = true
}


// 打开导入弹窗
function openUpload() {
  uploadType.value = 'agePriority'
  uploadDialogRef.value.show({
    action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
    template: "age_priority_tem",
    title: "导入设置高库龄优先"
  });
}

// 打开批量导入预售弹窗
function openImportPresale() {
  uploadType.value = 'tnwPresale'
  uploadDialogRef.value.show({
    action: "/erp/api/v1/variant/sku/dowloadMskuTemp",
    template: "tnw_presale_tem",
    title: "批量导入预售",
    tips: "按 SKU+仓库 设置预售；预售数量须为正整数；预售时间须大于当前日期且不超过36天"
  });
}

function handleExtraSku(row,index){
  for (let lengthKey = 0; lengthKey < state.initSkuList.length; lengthKey++) {
    if (state.initSkuList[lengthKey] === row) {
      state.initSkuList.splice(lengthKey, 1);
      state.configDTO.value = JSON.stringify(state.initSkuList)
      updateConfigAccount(state.configDTO).then(res => {
        ElMessage.success('删除成功');
        loadSkuTableData()
      })
      break
    }
  }
}



function addSKU(){
  state.addSkuText = ''
  state.addSkuDialogVisible = true
}

function submitAddSku() {
  if (!state.addSkuText || state.addSkuText.trim() === '') {
    ElMessage.error('请输入SKU')
    return
  }
  
  // 将输入的文本按换行或逗号分割成数组
  const skuList = state.addSkuText
    .split(/[\n,，]/)  // 支持换行、英文逗号、中文逗号
    .map(sku => sku.trim())
    .filter(sku => sku !== '')  // 过滤空字符串
  
  if (skuList.length === 0) {
    ElMessage.error('请输入有效的SKU')
    return
  }
  
  // 将新SKU添加到initSkuList中（去重）
  let count = 0;
  skuList.forEach(sku => {
    if (!state.initSkuList.includes(sku)) {
      count ++;
      state.initSkuList.push(sku)
    }
  })
  // 重新搜索以更新显示
  state.configDTO.value = JSON.stringify(state.initSkuList)
  updateConfigAccount(state.configDTO).then(res => {
    ElMessage.success(`成功添加 ${count} 个SKU`) ;
    loadSkuTableData()
  });
  state.addSkuDialogVisible = false
}


// 处理导入
function handleUpload(formData) {
  state.uploadLoading = true;
  if (uploadType.value === 'tnwPresale') {
    uploadTnwPresale(formData)
    return
  }
  importAgePriority(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "设置高库龄优先异常结果.xlsx");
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

function uploadTnwPresale(formData) {
  importTnwPresale(formData).then(res => {
    if ("error" === res.headers?.flag) {
      ElMessage.error("上传有误,详情请看Excel附件 ！");
      downloadFile.downloadError(res.data, "TNW预售导入异常结果.xlsx");
    } else {
      ElMessage.success("导入成功！");
      handleQuery();
    }
    uploadDialogRef.value.hide();
  }).catch(e => {
    ElMessage.error("导入失败: " + (e.response?.data?.message || e.message));
    uploadDialogRef.value.hide();
  }).finally(() => {
    state.uploadLoading = false;
  });
}



// 从提醒消息跳转过来时携带 platformSku，直接按该SKU精确查询
function applyRouteSkuQuery() {
  const platformSku = route.query.platformSku
  if (platformSku === undefined || platformSku === null || platformSku === '') {
    return false
  }
  state.queryParams.platformSku = String(platformSku)
  state.queryParams.skuQueryType = '4'
  state.queryParams.currentpage = 1
  return true
}

onMounted(() => {
  warehouseList();
  loadSkuTableData()
  applyRouteSkuQuery();
  handleQuery();
  selectPlatformList().then(res => {
    platformList.value = res.data
  })
});

// 已打开的TNW库存页签复用同一实例，监听路由参数变化后重新按SKU查询
watch(() => route.query.platformSku, () => {
  if (applyRouteSkuQuery()) {
    handleQuery()
  }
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
  min-width: auto !important;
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

/* 可用库存单元格：点击数字打开修改弹窗 */
.editable-qty {
  display: block;
  height: 24px;
  line-height: 24px;
  padding: 0 6px;
  cursor: pointer;
  border-radius: 4px;
}

.editable-qty:hover {
  background-color: #f5f7fa;
  color: #1890ff;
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
</style>
