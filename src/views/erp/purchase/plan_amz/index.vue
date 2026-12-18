<template>
  <div class="plan-list-page el-white-bg">
    <div class="filter-panel">
      <el-input v-model="queryParams.planNo" clearable placeholder="订单号" class="filter-order"
                @keyup.enter="handleQuery({currentpage:1})"/>
      <el-select v-model="queryParams.productLineIdList" placeholder="产品线" clearable filterable multiple
                 collapse-tags collapse-tags-tooltip class="filter-select">
        <el-option v-for="item in lineList" :key="item.lineId" :label="item.lineName" :value="item.lineId"/>
      </el-select>
      <el-select v-model="queryParams.purchaserIds" placeholder="采购" clearable filterable multiple
                 collapse-tags collapse-tags-tooltip class="filter-select">
        <el-option v-for="item in purchaserList" :key="item.id" :label="item.account" :value="item.id"/>
      </el-select>
      <el-select v-model="queryParams.followOrderIds" placeholder="采购助理" clearable filterable multiple
                 collapse-tags collapse-tags-tooltip class="filter-select">
        <el-option v-for="item in purchaserList" :key="item.id" :label="item.account" :value="item.id"/>
      </el-select>
      <el-select v-model="queryParams.operateIds" placeholder="运营专员" clearable filterable multiple
                 collapse-tags collapse-tags-tooltip class="filter-select">
        <el-option v-for="item in purchaserList" :key="item.id" :label="item.account" :value="item.id"/>
      </el-select>
      <el-select v-model="queryParams.planStatus" placeholder="状态" clearable class="filter-status">
        <el-option v-for="(label, value) in statusMap" :key="value" :label="label" :value="Number(value)"/>
      </el-select>
      <el-date-picker v-model="queryParams.createTimeRange" type="daterange" value-format="YYYY-MM-DD"
                      range-separator="至" start-placeholder="创建开始" end-placeholder="创建结束"
                      clearable class="filter-date"/>
      <div class="filter-btns">
        <el-button type="primary" @click="handleQuery({currentpage:1})">查询</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </div>
    </div>

    <div class="list-toolbar">
      <div class="toolbar-actions">
        <el-button type="primary" class="im-but-one" @click="openAddDialog">
          <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
          <span>添加规划</span>
        </el-button>
        <el-button class="im-but-one" @click="openAuditDialog">
          <el-icon class="toolbar-icon"><Stamp/></el-icon>
          <span>审核规划</span>
        </el-button>
        <el-button class="im-but-one" @click="handleSubmitAudit">
          <el-icon class="toolbar-icon"><Promotion/></el-icon>
          <span>提交审核</span>
        </el-button>
        <el-button class="im-but-one" @click="handleRevokeAudit">
          <el-icon class="toolbar-icon"><RefreshLeft/></el-icon>
          <span>撤销审核</span>
        </el-button>
      </div>
      <span v-if="selectedRows.length" class="selected-tip">已选 <b>{{ selectedRows.length }}</b> 条</span>
    </div>

    <div class="table-panel">
      <div class="table-body">
      <el-table class="plan-table" :data="tableData.records" border stripe empty-text="暂无采购规划"
                @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="48" align="center"/>
        <el-table-column type="expand" width="48">
          <template #default="props">
            <div class="sku-expand">
              <div class="sku-expand-head">
                <span>SKU 明细</span>
                <em>{{ (props.row.purchasePlanSkuList || []).length }} 条</em>
              </div>
              <el-table class="sku-sub-table" :data="props.row.purchasePlanSkuList || []" border size="small" empty-text="暂无 SKU">
                <el-table-column align="left" min-width="180" label="组合SKU" show-overflow-tooltip>
                  <template #default="{ row }">{{ row.mainSku || row.sku }}</template>
                </el-table-column>
                <el-table-column align="center" width="120" label="组合SKU数量" prop="mainSkuCount"/>
                <el-table-column align="left" min-width="180" label="SKU" show-overflow-tooltip>
                  <template #default="{ row }">{{ row.sku || row.mainSku }}</template>
                </el-table-column>
                <el-table-column align="center" width="110" label="采购价" prop="fobPrice"/>
                <el-table-column align="center" width="90" label="币种" prop="currencyCode"/>
                <el-table-column align="center" width="120" label="仓库SKU数量" prop="skuCount"/>
              </el-table>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="订单号" align="left" min-width="168" show-overflow-tooltip>
          <template #default="scope">
            <el-link type="primary" :underline="false" @click="goDetail(scope.row)">{{ scope.row.planNo }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="状态" align="center" width="118">
          <template #default="scope">
            <div class="status-cell">
              <el-tag :type="statusTagType(scope.row.planStatus)">{{ statusMap[scope.row.planStatus] }}</el-tag>
              <el-popover v-if="scope.row.planStatus === 2" placement="right" :width="360" trigger="hover">
                <template #reference>
                  <el-icon class="reject-reason-icon"><View/></el-icon>
                </template>
                <div class="reject-reason-title">驳回理由</div>
                <div class="reject-reason-content">{{ scope.row.rejectReason || '暂无驳回理由' }}</div>
              </el-popover>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="产品线" align="center" prop="lineName" min-width="120" show-overflow-tooltip/>
        <el-table-column label="总货柜数量" align="center" prop="totalContainer" width="110"/>
        <el-table-column label="出货日期" align="center" prop="shipmentDate" width="118"/>
        <el-table-column label="币种" align="center" prop="currency" width="72"/>
        <el-table-column label="批次号" align="center" min-width="150" show-overflow-tooltip>
          <template #default="scope">{{ batchText(scope.row.extraBatches) || '-' }}</template>
        </el-table-column>
        <el-table-column label="ETA" align="center" prop="etaDate" width="118"/>
        <el-table-column label="采购" align="center" prop="purchaseName" min-width="100" show-overflow-tooltip/>
        <el-table-column label="采购助理" align="center" prop="followOrderName" min-width="110" show-overflow-tooltip/>
        <el-table-column label="运营专员" align="center" prop="operateNameStr" min-width="130" show-overflow-tooltip/>
        <el-table-column label="备注" align="left" prop="remark" min-width="140" show-overflow-tooltip/>
        <el-table-column label="审核时间" align="center" prop="auditTime" min-width="160" show-overflow-tooltip/>
        <el-table-column label="创建时间" align="center" prop="createTime" min-width="160" show-overflow-tooltip/>
        <el-table-column label="PI合同" align="center" width="140">
          <template #default="scope">
            <el-tooltip v-if="scope.row.planStatus === 1 && scope.row.piGenerated" :content="feeSummary(scope.row.extraFees)" placement="top" :show-after="300">
              <el-tag type="success">已生成</el-tag>
            </el-tooltip>
            <el-button v-else-if="scope.row.planStatus === 1 && !scope.row.piGenerated" type="primary" size="small" @click="openPi(scope.row)">
              制作PI合同
            </el-button>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="168">
          <template #default="scope">
            <div class="row-actions">
              <el-tooltip :content="isPendingAudit(scope.row) ? '待审核订单不可编辑' : '编辑'" placement="top" :show-after="300">
                <span class="row-action-btn">
                  <el-button size="small" :disabled="isPendingAudit(scope.row)" @click="openEditDialog(scope.row)" :icon="Edit" circle/>
                </span>
              </el-tooltip>
              <el-tooltip v-if="[4,2].indexOf(scope.row.planStatus) >= 0 || !formData.planStatus " content="导入SKU与数量" placement="top" :show-after="300">
                <el-button size="small" @click="openUpload(scope.row)" :icon="Upload" circle/>
              </el-tooltip>
              <el-tooltip v-else content="导入SKU与数量" placement="top" :show-after="300">
                <el-button size="small" disabled :icon="Upload" circle/>
              </el-tooltip>
              <el-tooltip content="查看日志" placement="top" :show-after="300">
                <el-button size="small" @click="openOrderLog(scope.row)" :icon="Document" circle/>
              </el-tooltip>
              <el-tooltip v-if="[0,2,3,4].indexOf(scope.row.planStatus) >= 0" content="删除" placement="top" :show-after="300">
                <el-button size="small" type="danger" @click="removePlan(scope.row)" :icon="Delete" circle/>
              </el-tooltip>
            </div>
          </template>
        </el-table-column>
      </el-table>
      </div>
      <div class="list-pager">
        <el-pagination
            v-model:current-page="queryParams.currentpage"
            v-model:page-size="queryParams.pagesize"
            :page-sizes="[10, 100, 200, 300, 400]"
            :background="true"
            layout="total, sizes, prev, pager, next, jumper"
            :total="tableData.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <UploadDialog ref="uploadDialogRef" @upload="handleUpload"/>

    <!-- 添加/编辑规划 -->
    <el-dialog v-model="dialogVisible" :title="formData.id ? '编辑规划' : '添加规划'" width="980px" top="6vh" class="plan-form-dialog" @closed="clearFormValidate">
      <div class="plan-form-body">
      <el-form ref="planFormRef" :model="formData" :rules="formRules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="产品线" prop="productLineId">
              <el-select v-if="formData.id" disabled v-model="formData.productLineId" placeholder="请选择产品线" clearable filterable style="width: 100%">
                <el-option v-for="item in lineList" :key="item.lineId" :label="item.lineName" :value="item.lineId"/>
              </el-select>
              <el-select v-else v-model="formData.productLineId" placeholder="请选择产品线" clearable filterable style="width: 100%" @change="onProductLineChange">
                <el-option v-for="item in lineList" :key="item.lineId" :label="item.lineName" :value="item.lineId"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="货柜类型" prop="container">
              <el-select v-model="formData.container" placeholder="请选择货柜类型" clearable filterable style="width: 100%">
                <!-- 字典项 value 为字符串，统一转字符串，避免后端返回数字编码时匹配不到而直接显示编码 -->
                <el-option v-for="item in containerOptions" :key="String(item.value)" :label="item.name" :value="String(item.value)"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总货柜数量" prop="totalContainer">
              <el-input v-model="formData.totalContainer" type="number" min="0" placeholder="请输入总货柜数量" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出货日期" prop="shipmentDate">
              <el-date-picker v-model="formData.shipmentDate" type="Date" value-format="YYYY-MM-DD"
                              placeholder="请选择出货日期" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="ETA 到港时间" prop="etaDate">
              <el-date-picker v-model="formData.etaDate" type="Date" value-format="YYYY-MM-DD"
                              placeholder="请选择 ETA 到港时间" style="width: 100%"/>
            </el-form-item>
          </el-col>
<!--          <el-col :span="12">-->
<!--            <el-form-item label="跟单专员" prop="merchandiserId">-->
<!--              <el-select v-model="formData.followOrderId" placeholder="请选择跟单专员" clearable filterable style="width: 100%">-->
<!--                <el-option v-for="item in purchaserList" :key="item.id" :label="item.account" :value="item.id"/>-->
<!--              </el-select>-->
<!--            </el-form-item>-->
<!--          </el-col>-->
          <el-col :span="12">
            <el-form-item label="运营专员" prop="operateIds">
              <el-select v-model="formData.operateIds" placeholder="请选择运营专员" clearable filterable multiple
                         collapse-tags collapse-tags-tooltip style="width: 100%">
                <el-option v-for="item in purchaserList" :key="item.id" :label="item.account" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div v-if="formData.productLineId" class="sku-module">
        <div class="sku-module-head">
          <span>SKU 明细</span>
          <div>
<!--            <el-button link @click="downloadSkuSample">下载 CSV 示例</el-button>-->
<!--            <el-button link :loading="skuImporting" @click="triggerSkuImport">导入 CSV</el-button>-->
            <input ref="skuFileRef" type="file" accept=".csv,text/csv" hidden @change="importSkuCsv"/>
          </div>
        </div>
        <el-table :data="formData.skuRows" border>
          <el-table-column label="SKU" min-width="180">
            <template #default="{ row }">
              <el-select v-if="formData.planStatus &&  [4,2].indexOf(formData.planStatus) < 0" disabled v-model="row.sku" filterable clearable placeholder="请选择组合 SKU"
                         :loading="skuSearching" style="width: 100%"
                         @change="value => fillSkuRow(row, value)">
                <el-option
                    v-for="item in skuOptions"
                    :key="item.mainSku"
                    :label="skuOptionLabel(item)"
                    :value="item.mainSku"
                    :disabled="isSkuSelected(item.mainSku, row)"
                />
              </el-select>
              <el-select v-else v-model="row.sku" filterable clearable placeholder="请选择组合 SKU"
                         :loading="skuSearching" style="width: 100%"
                         @change="value => fillSkuRow(row, value)">
                <el-option
                    v-for="item in skuOptions"
                    :key="item.mainSku"
                    :label="skuOptionLabel(item)"
                    :value="item.mainSku"
                    :disabled="isSkuSelected(item.mainSku, row)"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="数量（件）" width="140">
            <template #default="{ row }">
              <el-input-number v-if="formData.planStatus && [2,4].indexOf(formData.planStatus) < 0" disabled v-model="row.qty" :min="1" :precision="0" controls-position="right" style="width: 100%"/>
              <el-input-number v-else v-model="row.qty" :min="1" :precision="0" controls-position="right" style="width: 100%"/>
            </template>
          </el-table-column>
<!--          <el-table-column label="" width="120">-->
<!--            <template #default="{ row }">-->
<!--              <span class="sku-price">{{ formatSkuPrice(row.price) }}</span>-->
<!--            </template>-->
<!--          </el-table-column>-->
          <el-table-column v-if="[2,4].indexOf(formData.planStatus) >= 0 || !formData.planStatus" label="操作" width="80" align="center">
            <template #default="{ $index }">
              <el-button link type="danger" @click="removeSkuRow($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button v-if="[2,4].indexOf(formData.planStatus) >= 0 || !formData.planStatus" class="sku-add" plain @click="addSkuRow">+ 添加 SKU</el-button>
        <div class="sku-price-tip">系统生效价取组合 SKU 映射中各子 SKU 采购单价合计，不能在采购规划中手动修改。</div>
      </div>
      <div v-else class="sku-module sku-module-placeholder">
        <div class="sku-module-head"><span>SKU 明细</span></div>
        <div class="sku-line-tip">请先选择产品线，再添加组合 SKU</div>
      </div>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false" :disabled="!!planAction">取 消</el-button>
          <el-button :loading="planAction === 'draft'" :disabled="!!planAction && planAction !== 'draft'" @click="submitPlan(false)">保存草稿</el-button>
<!--          <el-button type="primary" :loading="planAction === 'audit'" :disabled="!!planAction && planAction !== 'audit'" @click="submitPlan(true)">提交审核</el-button>-->
        </span>
      </template>
    </el-dialog>

    <!-- 审核规划 -->
    <el-dialog v-model="auditDialogVisible" title="审核规划" width="560px" class="audit-dialog" @closed="clearAuditValidate">
      <div class="audit-summary">
        <span>本次审核</span>
        <b>{{ selectedRows.length }}</b>
        <span>张规划</span>
      </div>
      <div class="audit-plans">
        <el-tag v-for="item in selectedRows" :key="item.id" effect="plain">{{ item.planNo }}</el-tag>
      </div>
      <el-form ref="auditFormRef" :model="auditForm" :rules="auditRules" label-position="top">
        <el-form-item label="审核结果" prop="planStatus">
          <el-radio-group v-model="auditForm.planStatus" class="audit-choice" @change="handleAuditResultChange">
            <el-radio :label="1" border>通过</el-radio>
            <el-radio :label="2" border>驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="原因备注" prop="remark">
          <el-input v-model="auditForm.remark" type="textarea" :rows="4" maxlength="200" show-word-limit
                    :placeholder="auditForm.planStatus === 2 ? '驳回时请填写原因' : '选填，可填写审核说明'"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="auditDialogVisible = false">取 消</el-button>
          <el-button type="primary" :loading="auditSubmitLoading" @click="submitAudit">确认审核</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 提交审核 -->
    <el-dialog v-model="submitAuditDialogVisible" title="提交审核" width="480px">
      <el-form label-width="90px">
        <el-form-item label="备注">
          <el-input v-model="submitAuditRemark" type="textarea" :rows="4" placeholder="请输入提交审核备注"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="submitAuditDialogVisible = false">取 消</el-button>
          <el-button type="primary" :loading="submitAuditLoading" @click="confirmSubmitAudit">确 定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 操作日志 -->
    <OrderLogDialog ref="orderLogDialogRef"/>
  </div>
</template>
<script>
    export default{ name:"采购规划" };
</script>
<script setup>
import {reactive, ref, toRefs, onMounted} from 'vue'
import {Plus} from '@icon-park/vue-next';
import {Upload, Delete, Edit, View, Stamp, Promotion, RefreshLeft, Document} from '@element-plus/icons-vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import UploadDialog from "@/components/Upload/uploadDialog.vue";
import OrderLogDialog from "@/views/erp/warehouse/contractorder/components/order_log_dialog.vue";
import downloadFile from "@/utils/download-handler";
import lineApi from "@/api/erp/line/line.js";
import {listDictsByCode} from '@/api/sys/admin/dict';
import planOrderApi from '@/api/erp/purchase/plan/planOrderApi.js';
import {selectSkuMapByLine} from '@/api/erp/skumap/index.js';
import {selectDeptUserList,findAllUser} from "@/api/sys/admin/user.js";
import {openPurchaseShip} from '@/utils/purchaseShipNav.js';
import {batchText, planStatusMap, planStatusTag, resolvePlanExtra, savePlanExtra} from './planExtra.js';

let uploadDialogRef = ref()
let planFormRef = ref()
let auditFormRef = ref()
let orderLogDialogRef = ref()
let skuFileRef = ref()
let currentRow = ref(null)
let selectedRows = ref([])
let skuOptions = ref([])
let skuSearching = ref(false)
let skuImporting = ref(false)
let state = reactive({
  queryParams: {currentpage: 1, pagesize: 10, planNo: null, productLineIdList: [], purchaserIds: [], followOrderIds: [], operateIds: [], planStatus: null, createTimeRange: []},
  tableData: {records: [], total: 0},
  lineList: [],
  purchaserList: [],
  dialogVisible: false,
  planAction: '',
  containerOptions: [],
  auditDialogVisible: false,
  auditSubmitLoading: false,
  auditForm: {planStatus: null, remark: ''},
  submitAuditDialogVisible: false,
  submitAuditLoading: false,
  submitAuditRemark: '',
  formData: emptyForm(),
})
let {queryParams, tableData, lineList, purchaserList, dialogVisible, planAction, containerOptions, auditDialogVisible, auditSubmitLoading, auditForm, formData, submitAuditDialogVisible, submitAuditLoading, submitAuditRemark} = toRefs(state)

// 状态展示（状态码含义需与后端确认）
const statusMap = planStatusMap

function statusTagType(status){
  return planStatusTag(status)
}

function attachExtra(records){
  return (records || []).map(row => {
    const extra = resolvePlanExtra(row.id, row)
    const remote = Array.isArray(row.purchasePlanSkuList) ? row.purchasePlanSkuList : []
    const local = (extra.skus || []).map(item => ({
      sku: item.mainSku || item.sku,
      mainSku: item.mainSku || item.sku,
      fobPrice: item.price,
      skuCount: item.qty,
      mainSkuCount: item.qty,
    }))
    return {
      ...row,
      extraBatches: extra.batches,
      extraFees: extra.fees,
      purchasePlanSkuList: remote.length ? remote : local,
    }
  })
}

function feeSummary(fees){
  const checked = (fees || []).filter(item => item.checked && Number(item.amount) > 0)
  if (!checked.length) return '未计入附加费用'
  return checked.map(item => {
    const sign = item.direction === 'minus' ? '−' : '+'
    return sign + item.name + ' ' + Number(item.amount).toFixed(2)
  }).join('、')
}

function emptyForm(){
  return {id: null, productLineId: null, followOrderId: null, currency: '', container: null, totalContainer: null, shipmentDate: null, etaDate: null, merchandiserId: null, operateIds: [], remark: '', planStatus: null, skuRows: []}
}

function emptySkuRow(){
  return {sku: '', mainSku: '', name: '', qty: null, price: null, mapId: null}
}

function skuRowsFromPlan(row){
  const extra = resolvePlanExtra(row.id, row)
  const remote = Array.isArray(row.purchasePlanSkuList) ? row.purchasePlanSkuList : []
  // 子表按仓库 SKU 展开存储，编辑弹窗按 mainSku 维度去重展示，数量取 mainSkuCount
  if (remote.length) {
    const grouped = new Map()
    remote.forEach(item => {
      const mainSku = (item.mainSku || item.sku || '').trim()
      if (!mainSku || grouped.has(mainSku)) return
      const qtyRaw = item.mainSkuCount !== undefined && item.mainSkuCount !== null && item.mainSkuCount !== ''
          ? item.mainSkuCount
          : item.skuCount
      grouped.set(mainSku, {
        sku: mainSku,
        mainSku,
        name: item.productName || item.name || item.skuConfig || '',
        qty: qtyRaw === '' || qtyRaw === null || qtyRaw === undefined ? null : Number(qtyRaw),
        // 系统生效价由组合 SKU 映射合计回填，不取子 SKU 的 fobPrice
        price: null,
        mapId: item.mapId || null,
      })
    })
    return Array.from(grouped.values())
  }
  return (extra.skus || []).map(item => ({
    ...emptySkuRow(),
    ...item,
    sku: item.mainSku || item.sku || '',
    mainSku: item.mainSku || item.sku || '',
  }))
}

function skuOptionLabel(item){
  if (!item) return ''
  return item.skuConfig ? item.mainSku + '（' + item.skuConfig + '）' : item.mainSku
}

function isSkuSelected(mainSku, currentRow){
  if (!mainSku) return false
  return (state.formData.skuRows || []).some(row => row !== currentRow && row.sku === mainSku)
}

function formatSkuPrice(price){
  if (price === null || price === undefined || price === '') return ''
  const amount = Number(price)
  return Number.isFinite(amount) ? amount.toFixed(2) : ''
}

// 表单校验规则：除备注外均必填
const formRules = {
  productLineId: [{required: true, message: '请选择产品线', trigger: 'change'}],
  container: [{required: true, message: '请选择货柜类型', trigger: 'change'}],
  totalContainer: [{required: true, message: '请输入总货柜数量', trigger: 'blur'}],
  shipmentDate: [{required: true, message: '请选择出货日期', trigger: 'change'}],
  etaDate: [{required: true, message: '请选择 ETA 到港时间', trigger: 'change'}],
  followOrderId: [{required: true, message: '请选择跟单人员', trigger: 'change'}],
  operateIds: [{required: true, type: 'array', message: '请选择运营专员', trigger: 'change'}],
}

// 审核弹框校验：审核结果必选；驳回时原因备注必填
const auditRules = {
  planStatus: [{required: true, message: '请选择审核结果', trigger: 'change'}],
  remark: [{
    validator: (rule, value, callback) => {
      if (state.auditForm.planStatus === 2 && (!value || !String(value).trim())) {
        callback(new Error('驳回时请填写原因备注'))
      } else {
        callback()
      }
    }, trigger: 'blur'
  }],
}

onMounted(() => {
  loadLineOptions()
  loadPurchaserOptions()
  loadContainerOptions()
  handleQuery()
})

function handleQuery(params){
  state.queryParams = Object.assign(state.queryParams, params)
  // 时间区间拆分为开始/结束传给后端
  let range = state.queryParams.createTimeRange || []
  let query = {...state.queryParams}
  delete query.createTimeRange
  query.createTimeStart = range[0] || null
  query.createTimeEnd = range[1] || null
  planOrderApi.list(query).then(res => {
    state.tableData.total = res.data.total
    state.tableData.records = attachExtra(res.data.records)
  })
}

function goDetail(row){
  openPurchaseShip('planDetail', {id: row.id, planNo: row.planNo, bizNo: row.planNo})
}

function openPi(row){
  openPurchaseShip('planPi', {id: row.id, planNo: row.planNo, bizNo: row.planNo})
}

function resetQuery(){
  state.queryParams.planNo = ''
  state.queryParams.productLineIdList = []
  state.queryParams.purchaserIds = []
  state.queryParams.followOrderIds = []
  state.queryParams.operateIds = []
  state.queryParams.planStatus = null
  state.queryParams.createTimeRange = []
  handleQuery({currentpage: 1})
}

function handleSizeChange(pageSize){
  state.queryParams.currentpage = 1
  state.queryParams.pagesize = pageSize
  handleQuery()
}

function handleCurrentChange(pageIndex){
  state.queryParams.currentpage = pageIndex
  handleQuery()
}

// 产品线下拉（与合同订单一致）
function loadLineOptions(){
  lineApi.userLineRelation({}).then(res => {
    state.lineList = res.data || []
  })
}

// 采购下拉（与合同订单一致）
function loadPurchaserOptions(){
  findAllUser({}).then(res=>{
    state.purchaserList = res.data || []
  })
}



// 货柜类型下拉（全局字典 CONTAINER_TYPE，取字典项名称）
function loadContainerOptions(){
  listDictsByCode('CONTAINER_TYPE').then(res => {
    state.containerOptions = res.data || []
  })
}

// 添加规划
function openAddDialog(){
  skuOptions.value = []
  state.formData = emptyForm()
  state.dialogVisible = true
}

function openAuditDialog(){
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要审核的规划')
    return
  }
  state.auditForm = {planStatus: null, remark: ''}
  state.auditDialogVisible = true
}

// 提交审核：校验通过后弹出备注弹框
function handleSubmitAudit(){
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要提交审核的规划')
    return
  }
  let len = selectedRows.value.length
  for (let i = 0; i < len; i++) {
    let row = selectedRows.value[i]
    if ([4,2].indexOf(row.planStatus) < 0) {
      ElMessage.error(row.planNo + "的采购计划当前状态 [" + statusMap[row.planStatus] + "] 不允许提交审核")
      return
    }
  }
  state.submitAuditRemark = ''
  state.submitAuditDialogVisible = true
}

// 确认提交审核（带上备注）
function confirmSubmitAudit(){
  state.submitAuditLoading = true
  planOrderApi.submitAuditPlan({
    ids: selectedRows.value.map(item => item.id),
    remark: state.submitAuditRemark
  }).then(() => {
    ElMessage.success('提交审核成功')
    state.submitAuditDialogVisible = false
    state.submitAuditLoading = false
    handleQuery()
  }).catch(() => {
    state.submitAuditLoading = false
  })
}

// 撤销审核：仅待审核可撤回为草稿，确认后再执行
function handleRevokeAudit(){
  if (!selectedRows.value.length) {
    ElMessage.warning('请先勾选要撤销审核的规划')
    return
  }
  for (let i = 0; i < selectedRows.value.length; i++) {
    const row = selectedRows.value[i]
    if (row.planStatus !== 0) {
      ElMessage.error(row.planNo + '的采购计划当前状态 [' + statusMap[row.planStatus] + '] 不允许撤销审核')
      return
    }
  }
  const count = selectedRows.value.length
  const tip = count === 1
      ? '确定将规划 [' + selectedRows.value[0].planNo + '] 撤销为草稿吗？'
      : '确定将已选的 ' + count + ' 条采购规划撤销为草稿吗？'
  ElMessageBox.confirm(tip, '撤销审核', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    return planOrderApi.revokeAuditPlan({
      ids: selectedRows.value.map(item => item.id),
    })
  }).then(() => {
    ElMessage.success('撤销审核成功')
    handleQuery()
  }).catch(() => {
  })
}

function handleSelectionChange(rows){
  selectedRows.value = rows
}

// 切换审核结果时即时校验驳回理由
function handleAuditResultChange(){
  auditFormRef.value && auditFormRef.value.validateField('remark')
}

// 关闭审核弹框时清除校验提示
function clearAuditValidate(){
  auditFormRef.value && auditFormRef.value.clearValidate()
}

function submitAudit(){
  auditFormRef.value.validate((isValid) => {
    if (!isValid) {
      return
    }

    let len = selectedRows.value.length
    for (let i = 0; i < len; i++) {
      let selectedRowsKey = selectedRows.value[i]
      if ([1,3,4].indexOf(selectedRowsKey.planStatus) >= 0){
        ElMessage.error(selectedRowsKey.planNo+ "的采购计划当前状态 ["+statusMap[selectedRowsKey.planStatus]+"] 不允许审核")
        return;
      }
    }

    const remark = (state.auditForm.remark || '').trim()
    state.auditSubmitLoading = true
    planOrderApi.auditPlan({
      ids: selectedRows.value.map(item => item.id),
      planStatus: state.auditForm.planStatus,
      rejectReason: state.auditForm.planStatus === 2 ? remark : '',
      remark
    }).then(() => {
      ElMessage.success('审核成功')
      state.auditDialogVisible = false
      state.auditSubmitLoading = false
      handleQuery()
    }).catch(() => {
      state.auditSubmitLoading = false
    })
  })
}



function isPendingAudit(row){
  return Number(row && row.planStatus) === 0
}

// 编辑规划
function openEditDialog(row){
  if (isPendingAudit(row)) {
    ElMessage.warning('待审核订单不可编辑')
    return
  }
  skuOptions.value = []
  state.formData = {
    id: row.id,
    productLineId: row.productLineId,
    currency: row.currency,
    // 后端返回的货柜类型可能是数字编码，统一转成字符串才能与字典选项匹配
    container: row.container === null || row.container === undefined ? '' : String(row.container),
    totalContainer: row.totalContainer,
    shipmentDate: row.shipmentDate,
    followOrderId: row.followOrderId,
    etaDate: row.etaDate,
    merchandiserId: row.merchandiserId,
    operateIds: Array.isArray(row.operateIds) ? row.operateIds : (row.operateIds ? String(row.operateIds).split(',') : []),
    remark: row.remark,
    planStatus: row.planStatus,
    skuRows: skuRowsFromPlan(row),
  }
  state.dialogVisible = true
  loadSkuOptions()
}

// 关闭弹框时清除校验提示
function clearFormValidate(){
  planFormRef.value && planFormRef.value.clearValidate()
  skuOptions.value = []
  state.planAction = ''
}

function pickSaved(res){
  const data = res && res.data
  if (data && typeof data === 'object') {
    return {id: data.id || data.planId || data.orderId || null, planNo: data.planNo || ''}
  }
  if (typeof data === 'string' || typeof data === 'number') return {id: data, planNo: ''}
  return {id: null, planNo: ''}
}

function rememberSku(savedId, planNo, skuRows){
  if (savedId || planNo) {
    savePlanExtra(savedId, {skus: skuRows, planNo})
    return Promise.resolve({id: savedId, planNo})
  }
  return planOrderApi.list({
    currentpage: 1,
    pagesize: 20,
    planNo: null,
    productLineIdList: state.formData.productLineId ? [state.formData.productLineId] : [],
    purchaserIds: [],
    followOrderIds: [],
    operateIds: [],
    planStatus: null
  }).then(listRes => {
    const records = (listRes.data && listRes.data.records) || []
    const known = new Set((state.tableData.records || []).map(item => String(item.id)))
    const matched = records.find(item => !known.has(String(item.id))) || records[0]
    if (!matched) return {id: null, planNo: ''}
    savePlanExtra(matched.id, {skus: skuRows, planNo: matched.planNo})
    return {id: matched.id, planNo: matched.planNo}
  })
}

function submitPlan(submitAudit){
  planFormRef.value.validate((isValid) => {
    if (!isValid) {
      return
    }
    const skuError = validateSkuRows(state.formData.skuRows)
    if (skuError) {
      ElMessage.error(skuError)
      return
    }
    const currencyCheck = validateSkuCurrency(state.formData.skuRows)
    if (currencyCheck.error) {
      ElMessage.error(currencyCheck.error)
      return
    }
    const currentStatus = state.formData.planStatus
    const hasStatus = currentStatus !== null && currentStatus !== undefined && currentStatus !== ''
    if (state.formData.id && Number(currentStatus) === 0) {
      ElMessage.error('待审核订单不可编辑')
      return
    }
    if (submitAudit && state.formData.id && hasStatus && [4, 2].indexOf(Number(currentStatus)) < 0) {
      ElMessage.error('当前状态 [' + statusMap[currentStatus] + '] 不允许提交审核')
      return
    }
    state.planAction = submitAudit ? 'audit' : 'draft'
    const skuRows = state.formData.skuRows.map(item => ({...item}))
    const payload = {...state.formData}
    delete payload.skuRows

    payload.planStatus= currentStatus
    payload.currency = currencyCheck.currency
    payload.purchasePlanSkuList = skuRows.map(item => ({
      mainSku: item.mainSku || item.sku,
      mainSkuCount: item.qty,
      skuCount: item.qty,
    }))
    planOrderApi.save(payload).then((res) => {
      const saved = pickSaved(res)
      return rememberSku(saved.id || state.formData.id, saved.planNo, skuRows)
    }).then((saved) => {
      if (saved.id) state.formData.id = saved.id
      if (!submitAudit) {
        ElMessage.success('草稿已保存')
        state.dialogVisible = false
        state.planAction = ''
        handleQuery({currentpage: 1})
        return
      }
      if (!saved.id) {
        ElMessage.warning('草稿已保存，请在列表中继续提交审核')
        state.dialogVisible = false
        state.planAction = ''
        handleQuery({currentpage: 1})
        return
      }
      return planOrderApi.submitAuditPlan({
        ids: [saved.id],
        remark: state.formData.remark || ''
      }).then(() => {
        ElMessage.success('已提交审核')
        state.dialogVisible = false
        state.planAction = ''
        handleQuery({currentpage: 1})
      })
    }).catch(() => {
      state.planAction = ''
    })
  })
}

function addSkuRow(){
  if (!state.formData.productLineId) {
    ElMessage.warning('请先选择产品线')
    return
  }
  state.formData.skuRows.push(emptySkuRow())
}

function removeSkuRow(index){
  state.formData.skuRows.splice(index, 1)
}

function resolveMapCurrency(source){
  if (!source) return ''
  return String(source.currency || source.currencyCode || '').trim().toUpperCase()
}

/** 校验组合SKU币种：必须有值且一致；成功返回统一币种，失败返回错误文案 */
function validateSkuCurrency(rows){
  if (!rows || !rows.length) return {error: '请至少添加一个组合 SKU'}
  const currencySet = new Set()
  const blankList = []
  const detailList = []
  for (const row of rows) {
    const mainSku = row.mainSku || row.sku
    if (!mainSku) continue
    const found = skuOptions.value.find(item => String(item.mainSku).trim().toUpperCase() === String(mainSku).trim().toUpperCase())
    const currency = resolveMapCurrency(found)
    if (!currency) {
      blankList.push(mainSku)
      continue
    }
    currencySet.add(currency)
    detailList.push(`${mainSku}(${currency})`)
  }
  if (blankList.length) {
    return {error: '以下组合SKU未维护币种：' + blankList.join('、')}
  }
  if (currencySet.size > 1) {
    return {error: '组合SKU币种不一致：' + detailList.join('、')}
  }
  return {currency: [...currencySet][0] || ''}
}

function validateSkuRows(rows){
  if (!rows || !rows.length) return '请至少添加一个组合 SKU'
  const seen = new Set()
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index]
    const line = '第 ' + (index + 1) + ' 行'
    if (!row.sku) return line + '请选择 SKU'
    const key = String(row.sku).trim().toUpperCase()
    if (seen.has(key)) return 'SKU ' + row.sku + ' 重复'
    seen.add(key)
    if (row.qty === null || row.qty === undefined || row.qty === '') return line + '数量不可为空'
    if (!Number.isInteger(Number(row.qty)) || Number(row.qty) < 1) return line + '数量须为大于 0 的整数'
    if (row.price === null || row.price === undefined || row.price === '' || !Number.isFinite(Number(row.price))) {
      return row.sku + ' 未带出系统生效价，不能保存'
    }
  }
  const currencyCheck = validateSkuCurrency(rows)
  if (currencyCheck.error) return currencyCheck.error
  return ''
}

function onProductLineChange(lineId){
  state.formData.skuRows = []
  skuOptions.value = []
  if (lineId) loadSkuOptions()
}

function loadSkuOptions(){
  const lineId = state.formData.productLineId
  if (!lineId) {
    skuOptions.value = []
    return
  }
  skuSearching.value = true
  selectSkuMapByLine({lineId}).then(res => {
    const list = Array.isArray(res.data) ? res.data : []
    skuOptions.value = list.filter(item => item && item.mainSku)
    syncSkuRowPrices()
  }).catch(() => {
    skuOptions.value = []
  }).finally(() => {
    skuSearching.value = false
  })
}

function syncSkuRowPrices(){
  ;(state.formData.skuRows || []).forEach(row => {
    if (!row.sku) return
    const found = skuOptions.value.find(item => item.mainSku === row.sku)
    if (!found) return
    row.mainSku = found.mainSku
    row.mapId = found.id || null
    row.name = found.skuConfig || ''
    const price = readMapPrice(found)
    if (price !== null) row.price = price
  })
}

function fillSkuRow(row, mainSku){
  if (!mainSku) {
    Object.assign(row, emptySkuRow())
    return
  }
  const found = skuOptions.value.find(item => item.mainSku === mainSku)
  if (!found) {
    ElMessage.error('未找到组合 SKU ' + mainSku)
    Object.assign(row, emptySkuRow())
    return
  }
  row.sku = found.mainSku
  row.mainSku = found.mainSku
  row.name = found.skuConfig || ''
  row.mapId = found.id || null
  row.price = readMapPrice(found)
  if (row.price === null) ElMessage.warning(mainSku + ' 未查询到系统生效价')
}

function readMapPrice(source){
  if (!source) return null
  const raw = source.totalAmount
  if (raw === undefined || raw === null || raw === '') return null
  const price = Number(raw)
  return Number.isFinite(price) ? price : null
}

function downloadSkuSample(){
  const content = '\uFEFFSKU,数量（件）\nKA-AF580-BK,1\n'
  const blob = new Blob([content], {type: 'text/csv;charset=utf-8'})
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = '采购规划SKU示例.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function triggerSkuImport(){
  if (!state.formData.productLineId) {
    ElMessage.warning('请先选择产品线')
    return
  }
  if (skuFileRef.value) {
    skuFileRef.value.value = ''
    skuFileRef.value.click()
  }
}

function splitCsvLine(line){
  const cells = []
  let current = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      if (quoted && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        quoted = !quoted
      }
    } else if (char === ',' && !quoted) {
      cells.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  cells.push(current.trim())
  return cells
}

async function importSkuCsv(event){
  const file = event.target.files && event.target.files[0]
  if (!file) return
  if (!state.formData.productLineId) {
    ElMessage.warning('请先选择产品线')
    return
  }
  const text = await file.text()
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim())
  if (lines.length < 2) {
    ElMessage.error('CSV 至少需要表头和一行数据')
    return
  }
  const header = splitCsvLine(lines[0])
  const skuIndex = header.findIndex(item => item.toUpperCase() === 'SKU')
  const qtyIndex = header.findIndex(item => item === '数量（件）' || item === '数量(件)' || item === '数量')
  if (skuIndex < 0 || qtyIndex < 0) {
    ElMessage.error('CSV 需包含列：SKU、数量（件）。系统生效价由系统带出，导入时忽略价格列')
    return
  }
  const parsed = []
  const seen = new Set()
  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i])
    const sku = (cells[skuIndex] || '').trim()
    const qty = Number(cells[qtyIndex])
    if (!sku) {
      ElMessage.error('第 ' + (i + 1) + ' 行 SKU 为空，未导入')
      return
    }
    const key = sku.toUpperCase()
    if (seen.has(key)) {
      ElMessage.error('SKU ' + sku + ' 重复，未导入')
      return
    }
    if (!Number.isInteger(qty) || qty < 1) {
      ElMessage.error('第 ' + (i + 1) + ' 行数量须为大于 0 的整数，未导入')
      return
    }
    seen.add(key)
    parsed.push({sku, qty})
  }
  skuImporting.value = true
  try {
    if (!skuOptions.value.length) {
      await new Promise((resolve, reject) => {
        skuSearching.value = true
        selectSkuMapByLine({lineId: state.formData.productLineId}).then(res => {
          const list = Array.isArray(res.data) ? res.data : []
          skuOptions.value = list.filter(item => item && item.mainSku)
          resolve()
        }).catch(reject).finally(() => {
          skuSearching.value = false
        })
      })
    }
    const rows = []
    for (const item of parsed) {
      const row = lookupSkuMapRow(item.sku, item.qty)
      if (row.error) {
        ElMessage.error(row.error + '，未导入')
        return
      }
      rows.push(row)
    }
    const currencyCheck = validateSkuCurrency(rows)
    if (currencyCheck.error) {
      ElMessage.error(currencyCheck.error + '，未导入')
      return
    }
    state.formData.skuRows = rows
    state.formData.currency = currencyCheck.currency
    ElMessage.success('已导入 ' + rows.length + ' 条 SKU')
  } catch (error) {
    ElMessage.error('加载产品线组合 SKU 失败，未导入')
  } finally {
    skuImporting.value = false
  }
}

function lookupSkuMapRow(sku, qty){
  const found = skuOptions.value.find(item => String(item.mainSku).trim().toUpperCase() === sku.toUpperCase())
  if (!found) return {error: '当前产品线下未找到组合 SKU ' + sku}
  const price = readMapPrice(found)
  if (price === null) return {error: sku + ' 未查询到系统生效价'}
  return {
    ...emptySkuRow(),
    sku: found.mainSku,
    mainSku: found.mainSku,
    name: found.skuConfig || '',
    qty,
    mapId: found.id || null,
    price,
  }
}

// 导入SKU与价格，为当前规划新增副表明细
function openUpload(row){
  currentRow.value = row
  uploadDialogRef.value.show({
    // action: '/erp/api/v1/variant/sku/dowloadMskuTemp',
    template: 'purchase_plan_sku_tmp',
    title: '导入SKU与价格 (' + row.planNo + ')',
    tips: 'Excel需包含列：组合SKU、数量'
  })
}

function handleUpload(formData){
  uploadDialogRef.value.loading()
  formData.append('orderId', currentRow.value.id)
  planOrderApi.importSkuPrice(formData,currentRow.value.id).then(res => {
    // 后端校验不通过时返回Excel错误文件（响应头 flag=error）
    if (res && res.headers && res.headers.flag === 'error') {
      ElMessage.error('上传有误,详情请看Excel附件！')
      downloadFile.downloadError(res.data, 'SKU导入错误列表.xlsx')
    } else {
      ElMessage.success('导入成功')
    }
    uploadDialogRef.value.hide()
    handleQuery()
  }).catch(() => {
    uploadDialogRef.value.hide()
  })
}

// 查看操作日志（按订单号查询）
function openOrderLog(row){
  orderLogDialogRef.value.show({orderNo: row.planNo})
}

// 删除规划
function removePlan(row){
  ElMessageBox.confirm('确定要删除[ '+ row.planNo  +' ]采购规划吗', '删除采购规划', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    planOrderApi.deleteData(row.id).then(() => {
      ElMessage.success('删除成功')
      handleQuery()
    })
  }).catch(() => {
  })
}
</script>
<style scoped="scoped">
.plan-list-page{
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
}
.filter-panel{
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 12px 16px 0;
  padding: 12px;
  border-radius: 6px;
  background: var(--el-fill-color-light);
}
.filter-order,
.filter-select,
.filter-status,
.filter-date{
  flex: none;
}
.filter-order{
  width: 180px;
}
.filter-select{
  width: 168px;
}
.filter-status{
  width: 120px;
}
.filter-date{
  width: 248px;
}
.filter-btns{
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.list-toolbar{
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
}
.toolbar-actions{
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.toolbar-icon{
  font-size: 16px;
}
.selected-tip{
  flex: none;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}
.selected-tip b{
  color: var(--el-color-primary);
  font-size: 16px;
}
.table-panel{
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 0 16px 8px;
}
.table-body{
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
.table-body :deep(.plan-table.el-table){
  height: 100% !important;
}
.table-body :deep(.el-table th.el-table__cell){
  background: var(--el-fill-color-light);
  color: var(--el-text-color-primary);
  font-weight: 600;
}
.table-body :deep(.el-table__expanded-cell){
  padding: 0 !important;
  background: var(--el-fill-color-lighter);
}
.table-body :deep(.el-table__expanded-cell .cell){
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
}
.list-pager{
  display: flex;
  justify-content: flex-end;
  padding-top: 10px;
}
.status-cell{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.row-actions{
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.row-action-btn{
  display: inline-flex;
}
.sku-expand{
  padding: 12px 16px 14px 56px;
}
.sku-expand-head{
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.sku-expand-head em{
  font-style: normal;
  font-weight: 400;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.sku-expand :deep(.el-table){
  height: auto !important;
}
.reject-reason-icon{
  color: var(--el-color-danger);
  cursor: pointer;
  vertical-align: middle;
}
.reject-reason-title{
  font-weight: 600;
  margin-bottom: 6px;
}
.reject-reason-content{
  color: var(--el-text-color-regular);
  white-space: pre-wrap;
  word-break: break-all;
  max-height: 200px;
  overflow-y: auto;
}
.plan-form-body{
  max-height: calc(76vh - 120px);
  overflow-y: auto;
  padding-right: 4px;
}
.plan-form-body :deep(.el-table){
  height: auto !important;
}
.sku-module{
  margin-top: 4px;
  padding: 12px 14px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}
.sku-module-head{
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  font-weight: 600;
  color: var(--el-text-color-primary);
}
.sku-module-head > span::before{
  content: '';
  display: inline-block;
  width: 3px;
  height: 14px;
  margin-right: 8px;
  border-radius: 2px;
  background: var(--el-color-primary);
  vertical-align: -2px;
}
.sku-add{
  width: 100%;
  margin-top: 10px;
  border-style: dashed;
}
.sku-price{
  color: var(--el-text-color-primary);
}
.sku-price-tip{
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 4px;
  background: var(--el-color-success-light-9);
  color: var(--el-color-success);
  font-size: 13px;
  line-height: 1.5;
}
.sku-line-tip{
  padding: 20px 12px;
  border-radius: 4px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-size: 13px;
  text-align: center;
}
.audit-summary{
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: 6px;
  background: var(--el-color-primary-light-9);
  color: var(--el-text-color-regular);
}
.audit-summary b{
  color: var(--el-color-primary);
  font-size: 22px;
  line-height: 1;
}
.audit-plans{
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-height: 96px;
  margin-bottom: 16px;
  overflow-y: auto;
}
.audit-choice{
  display: flex;
  gap: 12px;
  width: 100%;
}
.audit-choice :deep(.el-radio){
  flex: 1;
  margin-right: 0;
  height: 42px;
}
</style>
