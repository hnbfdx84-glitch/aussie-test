<template>
  <el-dialog
      :model-value="modelValue"
      width="90%"
      :title="state.form.id ? '编辑退货面单' : '新增退货面单'"
      destroy-on-close
      @close="handleClose"
  >
    <el-form
        ref="formRef"
        :model="state.form"
        :rules="rules"
    >
      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Document/>
            </el-icon>
            <span>订单信息</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item prop="orderId" label="平台订单号">
              <el-select
                  v-model="state.form.orderId"
                  filterable
                  remote
                  :remote-method="fetchOrderList"
                  :loading="state.orderSearchLoading"
                  :disabled="!!state.form.id"
                  placeholder="请输入平台订单号并选择"
                  clearable
                  style="width: 100%"
                  @change="handleOrderIdChange"
                  @clear="handleOrderIdClear"
              >
                <el-option
                    v-for="orderId in state.orderList"
                    :key="orderId"
                    :label="orderId"
                    :value="orderId"/>
              </el-select>
              <Copy
                  v-if="state.form.id"
                  class="order-copy-icon"
                  title="复制订单号"
                  theme="outline"
                  size="14"
                  fill="#409EFF"
                  :stroke-width="3"
                  @click.stop="CopyText(state.form.orderId)"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家ID" prop="buyerId">
              <el-input v-model="state.form.buyerId" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家姓名" prop="buyerName">
              <el-input v-model="state.form.buyerName" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家电话号码" prop="phone">
              <el-input v-model="state.form.phone" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家公司名称" prop="company">
              <el-input v-model="state.form.company" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家地址1" prop="address1">
              <el-input v-model="state.form.address1" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家地址2" prop="address2">
              <el-input v-model="state.form.address2" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家门牌号" prop="houseNumber">
              <el-input v-model="state.form.houseNumber" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家城市" prop="city">
              <el-input v-model="state.form.city" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家省/州" prop="province">
              <el-input v-model="state.form.province" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家邮编" prop="zipcode">
              <el-input v-model="state.form.zipcode" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="买家国家" prop="country">
              <el-input v-model="state.form.country" @change="handleAddressChange" clearable/>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提货地址" prop="pickupAddress">
              <el-input v-model="state.form.pickupAddress" disabled clearable/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>
      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Document/>
            </el-icon>
            <span>面单信息</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="退货原因" prop="returnReason">
              <el-select
                  v-model="state.form.returnReason"
                  clearable
                  style="width: 100%"
                  @change="handleReturnReasonChange"
              >
                <el-option
                    v-for="reason in reasonOptions"
                    :key="reason.value"
                    :label="reason.label"
                    :value="reason.value"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6" v-if="state.form.returnReason === 99">
            <el-form-item label="退货备注" prop="returnReasonRemark">
              <el-input v-model="state.form.returnReasonRemark" placeholder="请输入原因" style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="一级面单类型" prop="labelTypeCategory">
              <el-select
                  v-model="state.form.labelTypeCategory"
                  style="width: 100%"
                  @change="handleLabelTypeCategoryChange"
              >
                <el-option
                    v-for="item in labelOptions"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="二级面单类型" prop="labelTypeDetail">
              <el-select v-model="state.form.labelTypeDetail" @change="handleLabelDetailChange" style="width: 100%">
                <el-option
                    v-for="item in labelOptions.find((option) => option.value === state.form.labelTypeCategory)?.children || []"
                    :key="item"
                    :label="item"
                    :value="item"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="取件日期" prop="pickupDate">
              <template #label>
                <span v-if="state.form.labelTypeCategory === 1" class="required-mark">* </span><span>取件日期</span>
              </template>
              <el-date-picker
                  v-model="state.form.pickupDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="退货仓库" prop="returnWarehouse">
              <el-select
                  v-model="state.form.returnWarehouse"
                  filterable
                  clearable
                  style="width: 100%"
              >
                <el-option label="ICUBIC" value="ICUBIC"/>
                <el-option label="二手仓" value="二手仓"/>
                <el-option label="QLW" value="QLW"/>
                <el-option label="万邑通" value="万邑通"/>
                <el-option label="SHAOKE" value="SHAOKE"/>
                <el-option label="谷仓" value="谷仓"/>
                <el-option label="EDA" value="EDA"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="备注">
              <el-input
                  v-model="state.form.remark"
                  type="textarea"
                  maxlength="500"
                  placeholder="可填取件指引"
                  show-word-limit
                  :autosize="{ minRows: 2, maxRows: 4 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="二次取件日期">
              <template #label>
                <span>二次取件日期</span>
                <el-tooltip
                    content="限当前面单二次取件，如需换面单重新取件，请新建另一退货面单申请"
                    placement="top"
                    effect="dark"
                >
                  <el-icon style="margin-left: 4px; cursor: help;">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </template>
              <el-date-picker
                  v-model="state.form.secondPickupDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  @change="handleSecondPickupDateChange"
                  style="width: 100%"/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>
      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Document/>
            </el-icon>
            <span>订单 SKU</span>
          </div>
        </template>
        <el-alert
            v-if="state.orderLoading"
            title="正在加载订单 SKU..."
            type="info"
            :closable="false"/>
        <el-table
            :data="state.form.items"
            border
            size="small"
            empty-text="请先输入平台订单号并加载 SKU">
          <el-table-column min-width="110">
            <template #header>
              <span>退货SKU</span><span class="required-mark"> *</span>
            </template>
            <template #default="scope">
              <el-form-item
                  :prop="`items.${scope.$index}.warehouseSku`"
                  :rules="createSkuRules(scope.$index)"
                  required
                  class="table-form-item"
              >
                <el-select
                    :model-value="skuSelectionValue(scope.row)"
                    filterable allow-create
                    clearable
                    style="width: 92%"
                    @change="changeSku(scope.row, $event)"
                    @clear="clearSkuDependentFields(scope.row)"
                >
                  <el-option
                      v-for="item in skuOptions(scope.row)"
                      :key="item.optionKey"
                      :label="item.optionLabel"
                      :value="item.optionKey"/>
                </el-select>
                <Copy
                    v-if="scope.row.warehouseSku"
                    class="order-copy-icon"
                    title="复制退货SKU"
                    theme="outline"
                    size="14"
                    fill="#409EFF"
                    :stroke-width="3"
                    @click.stop="CopyText(scope.row.warehouseSku)"
                />
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column v-if="false" label="ERP订单号" min-width="110">
            <template #default="scope">
              <el-select
                  v-model="scope.row.orderItemId"
                  filterable
                  clearable
                  style="width: 100%"
                  @change="changeOrderItem(scope.row, $event)"
              >
                <el-option
                    v-for="item in orderItemOptions"
                    :key="item.orderItemId"
                    :label="item.orderItemId"
                    :value="item.orderItemId"/>
              </el-select>
            </template>
          </el-table-column>
          <el-table-column min-width="60">
            <template #header>
              <span>退货SKU数量</span><span class="required-mark"> *</span>
            </template>
            <template #default="scope">
              <el-form-item
                  :prop="`items.${scope.$index}.quantity`"
                  :rules="createQuantityRules(scope.$index)"
                  required
                  class="table-form-item"
              >
                <el-input-number
                    v-model="scope.row.quantity"
                    :min="1"
                    :precision="0"
                    controls-position="right"/>
              </el-form-item>
            </template>
          </el-table-column>
          <el-table-column label="重量" min-width="40">
            <template #default="scope">
              <el-input-number
                  v-model="scope.row.weight"
                  :min="0"
                  :precision="3"
                  style="width: 100%"
                  controls-position="right" @blur="handleWeightAlert(scope.row.weight)"/>
            </template>
          </el-table-column>
          <el-table-column label="尺寸(cm)" min-width="120">
            <template #default="scope">
              <div class="dimensions">
                <el-input-number v-model="scope.row.length" :min="0" :precision="2" @blur="handleSizeAlert(scope.row.length)"
                                 controls-position="right" style="width: 33%"/>
                <el-input-number v-model="scope.row.width" :min="0" :precision="2" @blur="handleSizeAlert(scope.row.width)"
                                 controls-position="right" style="width: 33%"/>
                <el-input-number v-model="scope.row.height" :min="0" :precision="2" @blur="handleSizeAlert(scope.row.height)"
                                 controls-position="right" style="width: 33%"/>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="退货物流单号" min-width="120">
            <template #default="scope">
              <el-input v-model="scope.row.returnTrackingNo" clearable/>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="64">
            <template #default="scope">
              <el-button link type="danger" @click="removeItem(scope.$index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button class="add-item" type="primary" link @click="addItem">+ 添加 SKU</el-button>
      </el-card>
      <el-card class="form-section-card">
        <template #header>
          <div class="section-header">
            <el-icon>
              <Document/>
            </el-icon>
            <span>其他信息</span>
          </div>
        </template>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item label="预约平台参考编号">
              <el-input v-model="state.form.bookingRefNo"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="物流公司" prop="logisticsCompany">
              <el-select
                  v-model="state.form.logisticsCompany"
                  clearable filterable
                  style="width: 100%"
                  @change="handleLogisticsCompanyChange"
              >
                <el-option
                    v-for="l in state.logisticsCompanyOptions"
                    :key="l.key"
                    :label="l.key"
                    :value="l.key"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="退货运费">
              <el-input-number
                  v-model="state.form.returnFreight"
                  :min="0"
                  :precision="2"
                  controls-position="right"
                  style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="额外费用">
              <el-input-number
                  v-model="state.form.extraFee"
                  :min="0"
                  :precision="2"
                  controls-position="right"
                  style="width: 100%"/>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item prop="currency" label="币种">
              <el-select v-model="state.form.currency" filterable placeholder="币种" style="width: 100%">
                <el-option label="AUD" value="AUD"/>
                <el-option label="CNY" value="CNY"/>
                <el-option label="EUR" value="EUR"/>
                <el-option label="GBP" value="GBP"/>
                <el-option label="PLN" value="PLN"/>
                <el-option label="SEK" value="SEK"/>
                <el-option label="USD" value="USD"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="取消原因">
              <el-select
                  v-model="state.form.cancelReason"
                  clearable
                  style="width: 100%">
                <el-option label="客人未退货" value="1"/>
                <el-option label="客人不再需要退货" value="2"/>
                <el-option label="取件失败" value="3"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="其他备注">
              <el-input
                  v-model="state.form.otherRemark"
                  type="textarea"
                  maxlength="500"
                  placeholder="做面单同事填写"
                  show-word-limit
                  :autosize="{ minRows: 2, maxRows: 4 }"
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="面单/报价状态" prop="status">
              <el-select v-model="state.form.status" style="width: 100%">
                <el-option
                    v-for="item in statusOptions"
                    :key="item.value"
                    v-bind="item"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="处理人" prop="handlerId">
              <el-select
                  v-model="state.form.handlerId" placeholder="请选择处理人"
                  style="width: 100%;margin-left: 10px;" filterable>
                <el-option v-for="item in state.serviceUserOptions" :key="item.id" :label="item.account" :value="item.id"/>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="附件">
              <div class="attachments">
                <div
                    v-for="(file, index) in state.form.pictureFiles"
                    :key="file.uid || index"
                    class="attachment-card"
                    :title="isPdf(file) ? '点击在新标签页打开PDF' : '点击预览图片'"
                    @click="previewFile(file)"
                >
                  <el-image
                      v-if="!isPdf(file)"
                      :src="file.url"
                      :preview-src-list="localImageUrls()"
                      :initial-index="getLocalImageIndex(index)"
                      :preview-teleported="true"
                      fit="cover"
                      class="attachment-thumbnail"
                      @click.stop
                  />
                  <div v-else class="pdf-card">
                    <iframe :src="file.url" title="PDF缩略图" class="pdf-thumbnail"/>
                    <div class="pdf-overlay">
                      <el-icon>
                        <Document/>
                      </el-icon>
                      <span>PDF</span>
                    </div>
                  </div>
                  <span>{{ file.name }}</span>
                  <el-button link type="danger" @click.stop="removeFile(index)">删除</el-button>
                </div>
                <div
                    v-for="(url, index) in state.form.pictureUrls"
                    :key="`${url}-${index}`"
                    class="attachment-card"
                    :title="isPdfUrl(url) ? '点击在新标签页打开PDF' : '点击预览图片'"
                    @click="previewHistorical(url)"
                >
                  <el-image
                      v-if="!isPdfUrl(url)"
                      :src="url"
                      :preview-src-list="historicalImageUrls()"
                      :initial-index="getHistoricalImageIndex(index)"
                      :preview-teleported="true"
                      fit="cover"
                      class="attachment-thumbnail"
                      @click.stop
                  />
                  <div v-else class="pdf-card">
                    <iframe :src="url" title="PDF缩略图" class="pdf-thumbnail"/>
                    <div class="pdf-overlay">
                      <el-icon>
                        <Document/>
                      </el-icon>
                      <span>PDF</span>
                    </div>
                  </div>
                  <span v-if="!isPdfUrl(url)">历史附件</span>
                  <span v-else>历史PDF</span>
                  <el-button link type="danger" @click.stop="removeHistorical(index)">删除</el-button>
                </div>
                <el-upload
                    action="#"
                    :auto-upload="false"
                    :show-file-list="false"
                    drag
                    multiple
                    :limit="getUploadLimit()"
                    :disabled="getUploadLimit() <= 0"
                    class="attachment-uploader"
                    list-type="picture-card"
                    accept=".jpg,.jpeg,.png,.gif,.webp,.pdf"
                    :on-change="handleFileChange"
                    :on-exceed="handleUploadExceed"
                >
                  <el-icon class="el-icon--upload">
                    <UploadFilled/>
                  </el-icon>
                  <div class="el-upload__text">点击上传或拖拽文件到此处</div>
                  <div class="el-upload__tip">
                    支持 JPG、PNG、GIF、WEBP、PDF，单个不超过10MB，最多10个文件
                  </div>
                </el-upload>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-card>
    </el-form>
    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="state.saving" @click="saveRecords">保存</el-button>
    </template
    >
  </el-dialog>
</template>

<script setup>
import {computed, nextTick, reactive, ref, watch} from "vue";
import {ElMessage, ElMessageBox} from "element-plus";
import {Document, QuestionFilled, UploadFilled} from "@element-plus/icons-vue";
import {Copy} from "@icon-park/vue-next";
import CopyText from "@/utils/copy_text";
import Compressor from "compressorjs";
import {getOrderIdItem, getServiceUser} from "@/api/amazon/order/workOrder";
import {
  checkReturnLabelExists,
  getReturnLabelDimensions,
  getReturnLabelOrderItems,
  getReturnLabelWarehouses,
  saveReturnLabel,
  getLogisticsCompany,
} from "@/api/amazon/order/returnLabel.js";

const props = defineProps({modelValue: {type: Boolean, default: false}});
const emit = defineEmits([
  "update:modelValue",
  "handleClose",
  "refreshLabelsListPage",
]);
const formRef = ref();
const statusOptions = [
  {label: "待处理", value: 1},
  {label: "已完成", value: 2},
];
const reasonOptions = [
  {label: "COM", value: 1},
  {label: "产品质量问题", value: 2},
  {label: "仓库发错货", value: 3},
  {label: "物流原因", value: 4},
  {label: "其他", value: 99},
];
const labelOptions = [
  {label: "Pick up label", value: 1, children: ["AU Pick Up", "AU Post Call for return", "UK pick up", "EU pick up"]},
  {label: "Drop off Label", value: 2, children: ["AU label", "UK label", "EU label", "US label"]},
  {label: "Quote/报价", value: 3, children: ["AU quote", "UK quote", "EU quote"]},
];

const emptyItem = () => ({
  orderItemId: "",
  warehouseSku: "",
  quantity: 1,
  weight: 0,
  length: 0,
  width: 0,
  height: 0,
  returnTrackingNo: "",
});

const emptyForm = () => ({
  id: null,
  orderId: "",
  buyerId: "",
  pickupAddress: "",
  city: "",
  province: "",
  country: "",
  zipcode: "",
  address1: "",
  address2: "",
  houseNumber: "",
  company: "",
  buyerName: "",
  phone: "",
  returnReason: "",
  returnReasonRemark: "",
  labelTypeCategory: "",
  labelTypeDetail: "",
  pickupDate: null,
  returnWarehouse: "",
  remark: "",
  secondPickupDate: null,

  items: [emptyItem()],

  bookingRefNo: "",
  logisticsCompany: "",
  logisticsCode: "",
  returnFreight: 0,
  extraFee: 0,
  currency: "",
  cancelReason: "",
  otherRemark: "",
  status: null,
  pictureIds: "",
  pictureUrls: [],
  pictureFiles: [],
  handlerId: "",
  handlerAccount: "",
});

const state = reactive({
  form: emptyForm(),
  rowData: {},
  warehouses: [],
  orderItems: [],
  orderList: [],
  logisticsCompanyOptions: [],
  orderLoading: false,
  orderSearchLoading: false,
  saving: false,
  serviceUserOptions: [],
});

const dimensionsRequestTokens = new WeakMap();

const rules = {
  orderId: [{required: true, message: "请输入平台订单号", trigger: "blur"}],
  buyerId: [{required: true, message: "请输入买家ID", trigger: "blur"}],
  address1: [{required: true, message: "请输入买家地址1", trigger: "blur"},],
  city: [{required: true, message: "请输入买家城市", trigger: "blur"},],
  country: [{required: true, message: "请输入买家国家", trigger: "blur"},],
  zipcode: [{required: true, message: "请输入买家邮编", trigger: "blur"},],
  buyerName: [{required: true, message: "请输入买家姓名", trigger: "blur"},],
  phone: [{required: true, message: "请输入买家手机号", trigger: "blur"},],
  labelTypeCategory: [{required: true, message: "请输入一级面单类型", trigger: "blur"},],
  labelTypeDetail: [{required: true, message: "请输入二级面单类型", trigger: "blur"},],
  pickupDate: [{
    validator: (_rule, value, callback) => {
      if (Number(state.form.labelTypeCategory) === 1 && !value) {
        callback(new Error("请选择取件日期"));
      } else {
        callback();
      }
    },
    trigger: "change",
  }],
  returnWarehouse: [{required: true, message: "请选择退货仓库", trigger: "change"},],
  status: [{required: true, message: "请选择面单状态", trigger: "change"}],
  returnReason: [{required: true, message: "请选择退货原因", trigger: "change"}],
  handlerId: [{required: true, message: "请选择处理人", trigger: "change"}],
};

const orderItemOptions = computed(() =>
    state.orderItems.filter(
        (item, index, list) =>
            list.findIndex(
                (candidate) => candidate.orderItemId === item.orderItemId
            ) === index
    )
);

watch(
    () => props.modelValue,
    (visible) => {
      if (visible) {
        loadLogisticsCompany()
        fetchServiceUsers()
        nextTick(() => formRef.value?.clearValidate());
      }
    }
);

watch(
    () => state.form.status,
    (value) => {
      if (value === 1 && Number(state.rowData.status) === 2) {
        ElMessage.error("原面单请求已经完成，如需创建新面单，请新建退货面单请求。若需申请二次取件，请直接继续后续操作。")
      }
    }
)

function normalizeOrderId(value) {
  return String(value ?? "").trim();
}

let orderSearchRequestToken = 0;

async function fetchServiceUsers() {
  getServiceUser().then(res => {
    state.serviceUserOptions = res.data
    if (state.form.id === null) { //新增自动设置处理人
      state.form.handlerId = state.serviceUserOptions.find(item => item.isDefault === '1')?.id || ''
      state.form.handlerAccount = state.serviceUserOptions.find(item => item.isDefault === '1')?.account || ''
    }
  })
}

async function fetchOrderList(query) {
  const orderQuery = normalizeOrderId(query);
  const requestToken = ++orderSearchRequestToken;
  if (!orderQuery) {
    state.orderList = [];
    state.orderSearchLoading = false;
    return;
  }

  state.orderSearchLoading = true;
  state.orderList = [];
  try {
    const res = await getOrderIdItem(orderQuery);
    if (requestToken !== orderSearchRequestToken) return;
    state.orderList = [
      ...new Set(
          (Array.isArray(res?.data) ? res.data : [])
              .map((item) => normalizeOrderId(item?.orderId))
              .filter(Boolean),
      ),
    ];
  } catch (error) {
    if (requestToken === orderSearchRequestToken) {
      ElMessage.error("平台订单号查询失败");
    }
  } finally {
    if (requestToken === orderSearchRequestToken) {
      state.orderSearchLoading = false;
    }
  }
}

function clearOrderLookup() {
  orderItemsRequestToken += 1;
  orderSearchRequestToken += 1;
  state.orderItems = [];
  state.form.items = [emptyItem()];
  state.form.buyerId = "";
  state.form.pickupAddress = "";
  state.form.buyerName = "";
  state.form.phone = "";
  state.form.address1 = "";
  state.form.address2 = "";
  state.form.houseNumber = "";
  state.form.company = "";
  state.form.city = "";
  state.form.province = "";
  state.form.country = "";
  state.form.zipcode = "";
  state.orderLoading = false;
}

function handleOrderIdClear() {
  state.form.orderId = "";
  state.orderList = [];
  clearOrderLookup();
}

async function handleOrderIdChange(value) {
  const orderId = normalizeOrderId(value);
  state.form.orderId = orderId;
  if (!orderId) {
    handleOrderIdClear();
    return;
  }
  clearOrderLookup();
  if (!state.form.id) {
    try {
      const res = await checkReturnLabelExists(orderId);
      if (normalizeOrderId(state.form.orderId) !== orderId) return;
      if (res?.data === true) {
        try {
          await ElMessageBox.confirm("当前订单存在退货面单，是否继续创建？", "提示", {
            confirmButtonText: "是",
            cancelButtonText: "否",
            type: "warning",
          });
        } catch {
          handleClose();
          return;
        }
      }
    } catch {
      ElMessage.error("退货面单查重失败");
      return;
    }
  }
  if (normalizeOrderId(state.form.orderId) !== orderId) return;
  loadOrderItems();
}

function handleAddressChange() {
  let addressList = []
  const name = state.form.buyerName ?? ""
  const phone = state.form.phone ? "(" + state.form.phone + ")" : ""
  const namePhone = name + phone
  const company = state.form.company ?? ""
  const address1 = state.form.address1 ?? ""
  const address2 = state.form.address2 ?? ""
  const houseNumber = state.form.houseNumber ?? ""
  const city = state.form.city ?? ""
  const province = state.form.province ?? ""
  const zipcode = state.form.zipcode ?? ""
  const country = state.form.country ?? ""
  if (namePhone)
    addressList.push(namePhone)
  if (company)
    addressList.push(company)
  if (address1)
    addressList.push(address1)
  if (address2)
    addressList.push(address2)
  if (houseNumber)
    addressList.push(houseNumber)
  if (city)
    addressList.push(city)
  if (province)
    addressList.push(province)
  if (zipcode)
    addressList.push(zipcode)
  if (country)
    addressList.push(country)
  state.form.pickupAddress = addressList.join(",")
}

function loadWarehouses() {
  if (!state.warehouses.length)
    getReturnLabelWarehouses()
        .then((res) => {
          state.warehouses = res?.data || [];
        })
        .catch(() => {
        });
}

function loadLogisticsCompany() {
  if (!state.logisticsCompanyOptions.length)
    getLogisticsCompany()
        .then((res) => {
          state.logisticsCompanyOptions = res?.data || [];
        })
        .catch(() => {
        });
}

function handleLogisticsCompanyChange(value) {
  state.form.logisticsCode = state.logisticsCompanyOptions.find(
      (item) => item.key === value
  )?.value || "";
}

function handleReturnReasonChange(value) {
  state.form.returnReasonRemark = ""
  if (Number(value) === 3) {
    ElMessage.error("发错货需退货请填入发错货SKU！")
  }
}

function handleLabelTypeCategoryChange(value) {
  nextTick(() => {
    if (Number(value) === 1) {
      formRef.value?.validateField("pickupDate");
    } else {
      formRef.value?.clearValidate("pickupDate");
    }
    state.form.labelTypeDetail = ''
    state.form.status = null
  });
}

function handleLabelDetailChange(value) {
  handleDimensionsAlert()
  state.form.status = null
}

function handleDimensionsAlert() {
  if (state.form.labelTypeDetail && state.form.items && state.form.items.length > 0) {
    if (state.form.labelTypeDetail === 'AU Post Call for return' || state.form.labelTypeDetail === 'AU label') {
      const tmp = state.form.items.filter(a => a.length >= 105 || a.width >= 105 || a.height >= 105 || a.weight >= 22)
      if (tmp.length > 0) {
        ElMessage({
          message: "SKU尺寸不得超澳邮规定：最长边不得超105cm 或重量不得超22KG！",
          type: 'error',
          customClass: 'el-message-screen-center'
        })
      }
    } else if (state.form.labelTypeDetail === 'AU Pick Up' || state.form.labelTypeDetail === 'AU quote') {
      const tmp = state.form.items.filter(a => a.weight >= 25)
      if (tmp.length > 0) {
        ElMessage({
          message: "单箱大于或等于25kg 的无办法quote或做label！",
          type: 'error',
          customClass: 'el-message-screen-center'
        })
      }
    }
  }
}

function handleWeightAlert(value) {
  if (state.form.labelTypeDetail) {
    if (state.form.labelTypeDetail === 'AU Post Call for return' || state.form.labelTypeDetail === 'AU label') {
      if (value >= 22) {
        ElMessage({
          message: "SKU尺寸不得超澳邮规定：最长边不得超105cm 或重量不得超22KG！",
          type: 'error',
          customClass: 'el-message-screen-center'
        })
      }
    } else if (state.form.labelTypeDetail === 'AU Pick Up' || state.form.labelTypeDetail === 'AU quote') {
      if (value >= 25) {
        ElMessage({
          message: "单箱大于或等于25kg 的无办法quote或做label！",
          type: 'error',
          customClass: 'el-message-screen-center'
        })
      }
    }
  }
}

function handleSizeAlert(value) {
  if (state.form.labelTypeDetail) {
    if (state.form.labelTypeDetail === 'AU Post Call for return' || state.form.labelTypeDetail === 'AU label') {
      if (value >= 105) {
        ElMessage({
          message: "SKU尺寸不得超澳邮规定：最长边不得超105cm 或重量不得超22KG！",
          type: 'error',
          customClass: 'el-message-screen-center'
        })
      }
    }
  }
}

function handleSecondPickupDateChange(value) {
  if (value && state.form.status === 2) {
    state.form.status = null;
  }
}

function normalizeLookupValue(value) {
  return String(value ?? "").trim();
}

function numberOrDefault(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function orderItemSkuKey(orderItemId, warehouseSku) {
  return JSON.stringify([
    normalizeLookupValue(orderItemId),
    normalizeLookupValue(warehouseSku),
  ]);
}

function normalizeItem(item = {}) {
  return {
    orderItemId: normalizeLookupValue(
        item.orderItemId ?? item.order_item_id
    ),
    warehouseSku: normalizeLookupValue(
        item.warehouseSku ??
        item.warehouse_sku ??
        item.materialSku ??
        item.material_sku
    ),
    quantity: numberOrDefault(item.quantity ?? item.skuQuantity, 1),
    weight: numberOrDefault(item.weight, 0),
    length: numberOrDefault(item.length, 0),
    width: numberOrDefault(item.width, 0),
    height: numberOrDefault(item.height, 0),
    returnTrackingNo: item.returnTrackingNo ?? item.return_tracking_no ?? "",
  };
}

function isCompleteItem(item) {
  return Boolean(
      normalizeLookupValue(item?.orderItemId) &&
      normalizeLookupValue(item?.warehouseSku)
  );
}

function isUntouchedBlankItem(item) {
  return !isCompleteItem(item) &&
      !normalizeLookupValue(item?.orderItemId) &&
      !normalizeLookupValue(item?.warehouseSku) &&
      !normalizeLookupValue(item?.returnTrackingNo) &&
      (item?.quantity === 1 || item?.quantity === "1") &&
      numberOrDefault(item?.weight, 0) === 0 &&
      numberOrDefault(item?.length, 0) === 0 &&
      numberOrDefault(item?.width, 0) === 0 &&
      numberOrDefault(item?.height, 0) === 0;
}

function createSkuRules(index) {
  return [{
    validator: (_rule, value, callback) => {
      const row = state.form.items[index];
      if (isUntouchedBlankItem(row)) {
        callback();
      } else if (!normalizeLookupValue(value)) {
        callback(new Error("请选择退货SKU"));
      } else {
        callback();
      }
    },
    trigger: ["change", "blur"],
  }];
}

function createQuantityRules(index) {
  return [{
    validator: (_rule, value, callback) => {
      const row = state.form.items[index];
      if (isUntouchedBlankItem(row)) {
        callback();
        return;
      }
      const quantity = Number(value);
      if (!Number.isInteger(quantity) || quantity < 1) {
        callback(new Error("退货SKU数量必须为大于等于1的整数"));
        return;
      }
      callback();
    },
    trigger: ["change", "blur"],
  }];
}

function clearSkuDependentFields(row, preserveOrderItemId = false) {
  invalidateDimensionsRequest(row);
  Object.assign(row, {
    warehouseSku: "",
    quantity: 1,
    weight: 0,
    length: 0,
    width: 0,
    height: 0,
    returnTrackingNo: "",
  });
  if (!preserveOrderItemId) row.orderItemId = "";
}

function applyOrderItemToRow(row, option) {
  invalidateDimensionsRequest(row);
  Object.assign(row, {
    orderItemId: normalizeLookupValue(option.orderItemId),
    warehouseSku: normalizeLookupValue(option.warehouseSku),
    quantity: numberOrDefault(option.quantity, 1),
    weight: numberOrDefault(option.weight, 0),
    length: numberOrDefault(option.length, 0),
    width: numberOrDefault(option.width, 0),
    height: numberOrDefault(option.height, 0),
  });
}

function invalidateDimensionsRequest(row) {
  dimensionsRequestTokens.set(row, Symbol("cancelled"));
}

async function loadCustomSkuDimensions(row, warehouseSku) {
  const token = Symbol("dimensions");
  dimensionsRequestTokens.set(row, token);
  try {
    const res = await getReturnLabelDimensions(warehouseSku);
    if (
        dimensionsRequestTokens.get(row) !== token ||
        normalizeLookupValue(row.warehouseSku) !== warehouseSku ||
        normalizeLookupValue(row.orderItemId)
    ) return;
    const dimensions = res?.data;
    if (!dimensions) return;
    Object.assign(row, {
      weight: numberOrDefault(dimensions.weight, 0),
      length: numberOrDefault(dimensions.length, 0),
      width: numberOrDefault(dimensions.width, 0),
      height: numberOrDefault(dimensions.height, 0),
    });
    handleDimensionsAlert()
  } catch (error) {
    if (dimensionsRequestTokens.get(row) === token) {
      ElMessage.warning("自定义SKU尺寸查询失败");
    }
  }
}

function applyCustomSkuToRow(row, value) {
  const warehouseSku = normalizeLookupValue(value);
  invalidateDimensionsRequest(row);
  Object.assign(row, {
    orderItemId: "",
    warehouseSku,
    quantity: 1,
    weight: 0,
    length: 0,
    width: 0,
    height: 0,
  });
  if (warehouseSku) loadCustomSkuDimensions(row, warehouseSku);
}

function skuSelectionValue(row) {
  if (isCompleteItem(row)) return orderItemSkuKey(row.orderItemId, row.warehouseSku);
  return normalizeLookupValue(row.warehouseSku);
}

function skuOptions(row) {
  const selectedOrderItemId = normalizeLookupValue(row.orderItemId);
  const options = state.orderItems.filter((item) =>
      !selectedOrderItemId || item.orderItemId === selectedOrderItemId
  );
  const skuOrderItemIds = new Map();
  state.orderItems.forEach((item) => {
    const sku = normalizeLookupValue(item.warehouseSku);
    if (!sku) return;
    if (!skuOrderItemIds.has(sku)) skuOrderItemIds.set(sku, new Set());
    skuOrderItemIds.get(sku).add(item.orderItemId);
  });

  const seen = new Set();
  return options
      .filter((item) => {
        const key = orderItemSkuKey(item.orderItemId, item.warehouseSku);
        if (seen.has(key)) return false;
        seen.add(key);
        return Boolean(item.warehouseSku);
      })
      .map((item) => {
        const sku = normalizeLookupValue(item.warehouseSku);
        const ambiguous = (skuOrderItemIds.get(sku)?.size || 0) > 1;
        return {
          ...item,
          optionKey: orderItemSkuKey(item.orderItemId, sku),
          optionLabel: ambiguous ? `${sku} (${item.orderItemId})` : sku,
        };
      });
}

function changeSku(row, optionKey) {
  if (!optionKey) {
    clearSkuDependentFields(row);
    return;
  }
  const option = state.orderItems.find(
      (item) => orderItemSkuKey(item.orderItemId, item.warehouseSku) === optionKey
  );
  if (option) {
    applyOrderItemToRow(row, option);
    return;
  }
  applyCustomSkuToRow(row, optionKey);
}

function changeOrderItem(row, orderItemId) {
  const selectedOrderItemId = normalizeLookupValue(orderItemId);
  if (!selectedOrderItemId) {
    clearSkuDependentFields(row);
    return;
  }

  const options = state.orderItems.filter(
      (item) => item.orderItemId === selectedOrderItemId
  );
  const option = options.length === 1 ? options[0] : null;
  if (option) {
    applyOrderItemToRow(row, option);
    return;
  }

  clearSkuDependentFields(row, true);
  row.orderItemId = selectedOrderItemId;
}

function normalizeForm(row = {}) {
  const form = emptyForm();
  Object.assign(form, row);
  form.cancelReason = row.cancelReason == null ? "" : String(row.cancelReason);
  form.pictureIds = Array.isArray(row.pictureIds)
      ? row.pictureIds.join(",")
      : row.pictureIds || "";
  form.pictureUrls = Array.isArray(row.pictureUrls) ? [...row.pictureUrls] : [];
  form.pictureFiles = [];
  form.items = (row.items || row.labelItems || row.orderItems || []).map(
      normalizeItem
  );
  if (!form.items.length) form.items = [emptyItem()];
  return form;
}

let orderItemsRequestToken = 0;

async function loadOrderItems() {
  const orderId = normalizeLookupValue(state.form.orderId);
  const requestToken = ++orderItemsRequestToken;
  state.orderItems = [];
  state.form.items = state.form.items.length ? state.form.items : [emptyItem()];
  if (!orderId) {
    state.orderLoading = false;
    return;
  }

  state.orderLoading = true;
  try {
    const res = await getReturnLabelOrderItems(orderId);
    if (
        requestToken !== orderItemsRequestToken ||
        normalizeLookupValue(state.form.orderId) !== orderId
    ) return;

    state.orderItems = (Array.isArray(res?.data) ? res.data : [])
        .map((item) => ({...item, ...normalizeItem(item)}))
        .filter((item) => item.orderItemId && item.warehouseSku);

    const orderInfo = state.orderItems[0];
    if (!state.form.id && orderInfo) {
      state.form.buyerId = orderInfo.buyerId ?? orderInfo.buyer_id ?? "";
      state.form.pickupAddress = orderInfo.pickupAddress ?? orderInfo.pickup_address ?? "";
      state.form.buyerName = orderInfo.buyerName ?? orderInfo.buyer_name ?? "";
      state.form.phone = orderInfo.phone ?? "";
      state.form.address1 = orderInfo.address1 ?? "";
      state.form.address2 = orderInfo.address2 ?? "";
      state.form.company = orderInfo.company ?? "";
      state.form.houseNumber = orderInfo.houseNumber ?? "";
      state.form.city = orderInfo.city ?? "";
      state.form.province = orderInfo.province ?? "";
      state.form.country = orderInfo.country ?? "";
      state.form.zipcode = orderInfo.zipcode ?? "";
      state.form.currency = orderInfo.currency ?? orderInfo.currency ?? "";
    }
    if (
        !state.form.id &&
        state.orderItems.length === 1 &&
        state.form.items.length === 1 &&
        isUntouchedBlankItem(state.form.items[0])
    ) {
      applyOrderItemToRow(state.form.items[0], state.orderItems[0]);
    }
    if (!state.orderItems.length) ElMessage.warning("当前订单没有可用 SKU");
  } catch (error) {
    if (requestToken === orderItemsRequestToken) {
      ElMessage.error("订单 SKU 查询失败");
    }
  } finally {
    if (requestToken === orderItemsRequestToken) {
      state.orderLoading = false;
    }
  }
}

function addItem() {
  state.form.items.push(emptyItem());
}

function removeItem(index) {
  if (state.form.items.length > 1) state.form.items.splice(index, 1);
}

let nextPictureFileUid = 0;
const pendingPictureFiles = new Map();

function isPdf(file) {
  const value = String(file?.raw?.type || file?.type || file?.name || "").toLowerCase();
  return value.includes("pdf") || value.split(/[?#]/)[0].endsWith(".pdf");
}

function isPdfUrl(url) {
  return String(url || "")
      .split(/[?#]/)[0]
      .toLowerCase()
      .endsWith(".pdf");
}

function normalizePictureIds(value) {
  return String(value ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
}

function historicalPictureCount() {
  return Math.max(
      normalizePictureIds(state.form.pictureIds).length,
      Array.isArray(state.form.pictureUrls) ? state.form.pictureUrls.length : 0,
  );
}

function getUploadLimit() {
  return Math.max(
      0,
      10 - historicalPictureCount() - state.form.pictureFiles.length - pendingPictureFiles.size,
  );
}

function localImageUrls() {
  return state.form.pictureFiles
      .filter((file) => !isPdf(file) && file.url)
      .map((file) => file.url);
}

function getLocalImageIndex(index) {
  return state.form.pictureFiles
      .slice(0, index)
      .filter((file) => !isPdf(file) && file.url)
      .length;
}

function historicalImageUrls() {
  return state.form.pictureUrls.filter((url) => url && !isPdfUrl(url));
}

function getHistoricalImageIndex(index) {
  return state.form.pictureUrls
      .slice(0, index)
      .filter((url) => url && !isPdfUrl(url))
      .length;
}

function compressImage(raw) {
  return new Promise(
      (resolve, reject) =>
          new Compressor(raw, {
            maxWidth: 1920,
            maxHeight: 1920,
            quality: 0.75,
            convertSize: 0,
            success: resolve,
            error: reject,
          }),
  );
}

function fileUid(uploadFile) {
  if (uploadFile.uid === undefined || uploadFile.uid === null) {
    uploadFile.uid = `return-picture-${++nextPictureFileUid}`;
  }
  return String(uploadFile.uid);
}

function handleUploadExceed() {
  ElMessage.warning("最多保留10个附件（包含历史附件）");
}

async function handleFileChange(uploadFile) {
  const raw = uploadFile?.raw;
  if (!raw) return;
  if (getUploadLimit() <= 0) {
    ElMessage.warning("附件数量不能超过10个");
    return;
  }
  if (raw.size > 10 * 1024 * 1024) {
    ElMessage.warning("附件不能超过10MB");
    return;
  }
  const ext = String(raw.name || "").split(".").pop().toLowerCase();
  if (!["jpg", "jpeg", "png", "gif", "webp", "pdf"].includes(ext)) {
    ElMessage.warning("仅支持图片和PDF");
    return;
  }

  const uid = fileUid(uploadFile);
  const form = state.form;
  const token = {form, cancelled: false};
  pendingPictureFiles.set(uid, token);
  try {
    const compressed = isPdf(uploadFile) ? raw : await compressImage(raw);
    if (
        token.cancelled ||
        pendingPictureFiles.get(uid) !== token ||
        state.form !== form
    ) {
      return;
    }
    const file = isPdf(uploadFile)
        ? raw
        : new File([compressed], raw.name, {
          type: compressed.type || raw.type || "image/jpeg",
        });
    const entry = {
      uid,
      name: raw.name,
      raw: file,
      url: URL.createObjectURL(file),
      type: raw.type || file.type,
    };
    form.pictureFiles.push(entry);
  } catch (error) {
    if (!token.cancelled) ElMessage.error("图片压缩失败");
  } finally {
    if (pendingPictureFiles.get(uid) === token) {
      pendingPictureFiles.delete(uid);
    }
  }
}

function removeFile(index) {
  const file = state.form.pictureFiles.splice(index, 1)[0];
  if (file?.url) URL.revokeObjectURL(file.url);
}

function removeHistorical(index) {
  const ids = normalizePictureIds(state.form.pictureIds);
  ids.splice(index, 1);
  state.form.pictureIds = ids.join(",");
  state.form.pictureUrls.splice(index, 1);
}

function previewFile(file) {
  if (isPdf(file) && file?.url) {
    window.open(file.url, "_blank", "noopener,noreferrer");
  }
}

function previewHistorical(url) {
  if (isPdfUrl(url)) {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

function releaseFiles() {
  pendingPictureFiles.forEach((token) => {
    token.cancelled = true;
  });
  pendingPictureFiles.clear();
  state.form.pictureFiles.forEach(
      (file) => file.url && URL.revokeObjectURL(file.url),
  );
  state.form.pictureFiles = [];
}

async function saveRecords() {
  if (state.saving) return;
  try {
    const items = [];
    state.form.items.forEach((item) => {
      if (isUntouchedBlankItem(item)) return;
      if (!normalizeLookupValue(item.warehouseSku)) {
        throw new Error("请选择退货SKU");
      }
      const quantity = Number(item.quantity);
      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error("退货SKU数量必须为大于等于1的整数");
      }
      items.push(item);
    });
    if (!items.length) throw new Error("至少选择一条 SKU");
    const keys = items.map((item) =>
        orderItemSkuKey(item.orderItemId, item.warehouseSku)
    );
    if (new Set(keys).size !== keys.length) {
      throw new Error("SKU不能重复");
    }

    state.form.handlerAccount = state.serviceUserOptions.find(item => item.id === state.form.handlerId)?.account || ''

    await formRef.value.validate();
    state.saving = true;
    const {pictureFiles, pictureUrls, ...form} = state.form;
    const request = {
      ...form,
      pictureIds: state.form.pictureIds,
      items,
    };
    const formData = new FormData();
    formData.append("request", JSON.stringify(request));
    state.form.pictureFiles.forEach((file) =>
        formData.append("files", file.raw)
    );
    const res = await saveReturnLabel(formData);
    if (res?.code === "201") {
      ElMessage.success("保存成功");
      emit("refreshLabelsListPage");
      handleClose();
    }
  } catch (error) {
    if (error?.message) ElMessage.error(error.message);
    else if (error !== false) ElMessage.error("保存失败");
  } finally {
    state.saving = false;
  }
}

function handleClose() {
  releaseFiles();
  orderItemsRequestToken += 1;
  orderSearchRequestToken += 1;
  state.form = emptyForm();
  state.orderItems = [];
  state.orderList = [];
  state.orderLoading = false;
  state.saving = false;
  state.orderSearchLoading = false;
  emit("update:modelValue", false);
  emit("handleClose");
}

function initRow(row) {
  releaseFiles();
  state.form = normalizeForm(row);
  state.rowData = row;
  state.orderList = state.form.orderId ? [state.form.orderId] : [];
  loadLogisticsCompany();
  loadOrderItems();
}

function reset() {
  releaseFiles();
  orderItemsRequestToken += 1;
  orderSearchRequestToken += 1;
  state.form = emptyForm();
  state.rowData = {};
  state.orderItems = [];
  state.orderList = [];
  state.orderLoading = false;
  state.orderSearchLoading = false;
}

defineExpose({state, initRow, reset});
</script>

<style scoped>
.dimensions {
  display: flex;
  gap: 3px;
}

.dimensions :deep(.el-input-number) {
  width: 62px;
}

.add-item {
  margin: 8px 0;
}

.required-mark {
  color: #f56c6c;
  font-weight: 600;
}

.table-form-item {
  margin: 0;
}

.table-form-item :deep(.el-form-item__content) {
  display: block;
  line-height: normal;
}

.table-form-item :deep(.el-form-item__error) {
  position: static;
  padding-top: 2px;
  white-space: nowrap;
}

.attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-start;
  width: 100%;
}

.attachment-uploader {
  flex: 0 0 300px;
  width: 300px;
}

.attachment-card {
  width: 100px;
  min-height: 116px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  padding: 5px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.2s;
}

.attachment-card:hover {
  border-color: #409eff;
}

.attachment-thumbnail,
.pdf-card {
  width: 88px;
  height: 72px;
  border-radius: 4px;
  object-fit: cover;
}

.pdf-card {
  position: relative;
  overflow: hidden;
  background: #fef0f0;
  color: #f56c6c;
}

.pdf-thumbnail {
  width: 100%;
  height: 100%;
  border: 0;
  pointer-events: none;
  background: #fff;
}

.pdf-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  background: rgba(255, 240, 240, 0.78);
  color: #f56c6c;
  font-size: 12px;
  font-weight: 700;
}

.attachment-card > span {
  max-width: 90px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: #606266;
}

.attachments :deep(.attachment-uploader .el-upload-dragger:hover) {
  border-color: #409eff;
  background: #f0f7ff;
}

.attachments :deep(.attachment-uploader .el-icon--upload) {
  margin: 0 0 8px;
  font-size: 34px;
  color: #a8abb2;
}

.attachments :deep(.attachment-uploader .el-upload__text) {
  font-size: 13px;
  line-height: 20px;
  color: #606266;
}

.attachments :deep(.attachment-uploader .el-upload__tip) {
  margin-top: 6px;
  color: #909399;
  font-size: 11px;
  line-height: 17px;
  white-space: normal;
}

.form-section-card {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  align-items: center;
  font-weight: 600;
  color: #303133;
}

.section-header .el-icon {
  margin-right: 8px;
  color: #409eff;
}

.order-help-icon {
  margin-left: 4px;
  cursor: help;
}

.order-copy-icon {
  margin-left: 10px;
  cursor: pointer;
}

/* 自定义图片卡片模式上传组件的布局 */
:deep(.el-upload--picture-card) {
  width: 320px;
  height: auto;
  line-height: normal;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 0 20px;
}

:deep(.el-upload-list--picture-card) {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
}
</style>

<style>
/* ElMessage 挂载在 body 下，需全局样式才能使其在屏幕正中显示 */
.el-message-screen-center {
  top: 50% !important;
  transform: translateX(-50%) translateY(-50%) !important;
}
</style>
