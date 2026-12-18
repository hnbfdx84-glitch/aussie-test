<template>
  <div class="return-edit">
    <el-form ref="returnFormRef" :model="formModel" :rules="returnFormRules" class="return-form">
      <el-row v-for="(item, index) in returnInfoList" :key="index" :gutter="20" style="border-bottom: #f6f6f6 1px solid;
     margin-bottom: 10px">
        <el-col :span="22">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="平台订单号" :prop="`returnInfoList.${index}.orderId`">
                <template #label>
                  <span>平台订单号</span>
                  <el-tooltip
                      content="若找不到订单则选择：无法匹配订单号"
                      placement="top"
                      effect="dark"
                  >
                    <el-icon style="margin-left: 4px; cursor: help;">
                      <QuestionFilled/>
                    </el-icon>
                  </el-tooltip>
                </template>
                <el-select v-model="item.orderId" filterable remote
                           :remote-method="fetchOrderList"
                           :allow-create="isEditableCustomOrderId(item)"
                           placeholder="请输入平台订单号并选择" clearable :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           @focus="handleOrderSearchFocus(index)"
                           @change="handleOrderNumChange(index)" :loading="loading"
                           :disabled="isEdit && !isEditableCustomOrderId(item)">
                  <el-option v-for="order in orderList" :key="order" :label="order" :value="order"/>
                  <el-option label="无法匹配订单号" value="无法匹配订单号" key="无法匹配订单号"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.orderId)"
                      title='复制订单号'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="ERP订单号" :prop="`returnInfoList.${index}.orderItemId`">
                <el-input v-if="isOrderItemIdTextInput(item)"
                          v-model="item.orderItemId"
                          placeholder="请输入ERP订单号"
                          clearable
                          :style="isEdit ? 'width: 92%' : 'width: 100%'"
                          @clear="handleOrderItemIdClear(index)"/>
                <el-select v-else v-model="item.orderItemId" filterable
                           :allow-create="isEditableCustomOrderId(item)"
                           placeholder="请请选择ERP订单号" clearable :style="isEdit ? 'width: 92%' : 'width: 100%'"
                           @change="handleOrderItemIdChange(index)" :disabled="isEdit && !isEditableCustomOrderId(item)">
                  <el-option v-for="order in availableOrderItemOptions(index)" :key="order.orderItemId"
                             :label="order.orderItemId" :value="order.orderItemId"/>
                </el-select>
                <copy v-if="isEdit" class="" @click.stop="CopyText(item.orderItemId)"
                      title='复制ERP订单号'
                      theme="outline" size="14"
                      fill="#409EFF" :strokeWidth="3" style="margin-left: 10px"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="仓库SKU" :prop="`returnInfoList.${index}.materialSku`">
                <el-input v-if="isCustomOrder(item)"
                          v-model="item.materialSku"
                          placeholder="请输入仓库SKU"
                          clearable
                          style="width: 100%"/>
                <el-select v-else v-model="item.materialSku" filterable allow-create
                           placeholder="请输入选择/输入仓库SKU" clearable style="width: 100%"
                           :disabled="isEdit">
                  <el-option v-for="sku in selectedMaterialSkuOptions(index)" :key="sku" :label="sku" :value="sku"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="退件跟踪号" :prop="`returnInfoList.${index}.trackingNum`">
                <el-input v-model="item.trackingNum" placeholder="请输入退件跟踪号" clearable style="width:100%"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="退达仓库" :prop="`returnInfoList.${index}.warehouse`">
                <el-select v-model="item.warehouse" filterable @change="handleWarehouseChange(index)"
                           placeholder="请输入选择退达仓库" style="width: 100%" @blur="handleSecondSkuChange(index)">
                  <el-option v-for="(w, index) in warehouseOptions" :key="index" :label="w" :value="w"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="原仓发出" :prop="`returnInfoList.${index}.fromType`">
                <el-select v-model="item.fromType"
                           placeholder="请择原仓发出" style="width: 100%">
                  <el-option :key="1" label="Y" :value="1"/>
                  <el-option :key="0" label="N" :value="0"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="退件状态" :prop="`returnInfoList.${index}.status`">
                <el-select v-model="item.status"
                           placeholder="请择退件状态" style="width: 100%">
                  <el-option :key="1" label="外箱完好" :value="1"/>
                  <el-option :key="2" label="外箱破损" :value="2"/>
                  <el-option :key="3" label="无原包装箱" :value="3"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="退达时间" :prop="`returnInfoList.${index}.arrivedTime`">
                <el-date-picker
                    v-model="item.arrivedTime"
                    type="date"
                    placeholder="请选择退达时间" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    style="width: 100%"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="退件原因" :prop="`returnInfoList.${index}.reason`">
                <el-select v-model="item.reason"
                           placeholder="请择退件原因" style="width: 100%">
                  <el-option :key="1" label="RTS" value="RTS"/>
                  <el-option :key="2" label="Faulty" value="Faulty"/>
                  <el-option :key="3" label="COM" value="COM"/>
                  <el-option :key="4" label="Wrong item" value="Wrong item"/>
                  <el-option :key="5" label="Courier issue" value="Courier issue"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="买家ID" :prop="`returnInfoList.${index}.buyerId`">
                <el-select
                    v-model="item.buyerId"
                    clearable filterable
                    placeholder="请选择买家ID"
                    style="width: 100%"
                >
                  <el-option
                      v-for="item in buyerIds"
                      :key="item"
                      :label="item"
                      :value="item"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="二手SKU">
                <el-input v-model="item.secondSku" placeholder="请输入二手SKU" @blur="handleSecondSkuChange(index)"/>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="处理方式" :prop="`returnInfoList.${index}.handleType`">
                <el-select v-model="item.handleType"
                           placeholder="请择处理方式" style="width: 100%">
                  <el-option :key="1" label="原SKU 上架" :value="1"/>
                  <el-option v-if="item.materialSku && item.materialSku.startsWith('A-')" :key="7" label="换SKU转正常销售"
                             :value="7"/>
                  <el-option v-if="item.materialSku && (item.materialSku.startsWith('U-')
                  || item.materialSku.startsWith('D-') || item.materialSku.startsWith('M-'))" :key="8" label="二手折价上架"
                             :value="8"/>
                  <el-option :key="3" label="留作配件" :value="3"/>
                  <el-option :key="4" label="销毁" :value="4"/>
                  <el-option :key="5" label="二手商保留" :value="5"/>
                  <el-option :key="6" label="二手SKU待创建/绑定" :value="6"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="备注">
                <el-input
                    v-model="item.remark"
                    type="textarea"
                    :autosize="{minRows: 4, maxRows: 6}"
                    maxlength="500"
                    show-word-limit
                    placeholder="请输入备注（非必填）"
                />
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item label="附件">
                <div class="return-attachments">
                  <div v-if="item.pictureUrls.length" class="historical-attachments">
                    <div
                        v-for="(url, pictureIndex) in item.pictureUrls"
                        :key="`${item.id || index}-${pictureIndex}-${url || 'empty'}`"
                        class="historical-attachment"
                    >
                      <video
                          v-if="url && isHistoricalVideoUrl(url)"
                          :src="url"
                          muted
                          preload="metadata"
                          class="historical-attachment-image"
                          @click="previewHistoricalPicture(url)"
                      />
                      <el-image
                          v-else-if="url"
                          :src="url"
                          :preview-src-list="historicalImageUrls(item)"
                          :initial-index="getHistoricalImageIndex(item, pictureIndex)"
                          :preview-teleported="true"
                          fit="cover"
                          class="historical-attachment-image"
                      />
                      <span v-else class="historical-attachment-missing">附件地址不可用</span>
                      <el-button
                          type="danger"
                          link
                          class="historical-attachment-remove"
                          @click="removeHistoricalPicture(item, pictureIndex)"
                      >删除
                      </el-button>
                    </div>
                  </div>
                  <el-upload
                      action="#"
                      :auto-upload="false"
                      :file-list="item.pictureFiles"
                      :limit="getPictureUploadLimit(item)"
                      :disabled="getPictureUploadLimit(item) <= 0"
                      list-type="picture-card"
                      drag
                      multiple
                      :on-change="(file, fileList) => handlePictureChange(item, file, fileList)"
                      :on-remove="(file) => handlePictureRemove(item, file)"
                      :on-preview="previewPicture"
                  >
                    <el-icon class="el-icon--upload">
                      <UploadFilled/>
                    </el-icon>
                    <div class="el-upload__text">点击上传或拖拽文件到此处</div>
                    <div class="el-upload__tip">
                      支持格式：JPG、PNG、GIF、MP4、AVI、MOV
                      <br>文件大小：不超过10MB，最多上传10个文件
                    </div>
                  </el-upload>
                </div>
              </el-form-item>
            </el-col>
          </el-row>
        </el-col>
        <el-col :span="2" v-if="!isEdit">
          <el-form-item>
            <el-button type="success" @click="addRow(index)" :disabled="!canAddRow">
              <el-icon>
                <Plus/>
              </el-icon>
            </el-button>
            <el-button type="danger" v-if="returnInfoList.length > 1"
                       @click="deleteRow(index)">
              <el-icon>
                <Minus/>
              </el-icon>
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import {computed, onMounted, ref} from "vue";
import CopyText from "@/utils/copy_text";
import {Copy} from "@icon-park/vue-next";
import {Minus, Plus, QuestionFilled, UploadFilled} from "@element-plus/icons-vue";
import {normalizePictureIdList, useReturnAttachments} from "../composables/useReturnAttachments";
import {useReturnRecordRows} from "../composables/useReturnRecordRows";
import {getBuyerIds} from "@/api/amazon/order/returnLabel.js";

const emit = defineEmits(['handleClose']);

const props = defineProps({
  isEdit: {
    type: Boolean,
    default: false,
  },
});

// 附件与行数据互相依赖：附件上传校验需要读取当前行列表，行重置时需要释放附件资源，
// getRows 延迟求值，因此可以先创建附件 composable 再创建行 composable。
const attachments = useReturnAttachments({
  getRows: () => rows.state.returnInfoList,
});
const rows = useReturnRecordRows({
  getIsEdit: () => props.isEdit,
  emit,
  releasePictureFiles: attachments.releasePictureFiles,
});

const buyerIds = ref([]);

const {
  state,
  returnInfoList,
  loading,
  orderList,
  warehouseOptions,
  canAddRow,
  isCustomOrder,
  isEditableCustomOrderId,
  isOrderItemIdTextInput,
  normalizeOptionValue,
  findOrderItemOption,
  initWarehouseItems,
  fetchOrderList,
  handleOrderSearchFocus,
  handleOrderNumChange,
  handleOrderItemIdChange,
  handleOrderItemIdClear,
  handleWarehouseChange,
  handleSecondSkuChange,
  availableOrderItemOptions,
  selectedMaterialSkuOptions,
  addRow,
  deleteRow,
  initWithReturnInfoList,
  resetReturnInfoList,
} = rows;

const {
  handlePictureChange,
  handlePictureRemove,
  removeHistoricalPicture,
  previewPicture,
  previewHistoricalPicture,
  historicalImageUrls,
  getHistoricalImageIndex,
  isHistoricalVideoUrl,
  getPictureUploadLimit,
} = attachments;

// 弹窗 destroy-on-close，挂载时行列表必为空，直接重置为一条空行
onMounted(() => {
  resetReturnInfoList();
  initWarehouseItems();
  fetchBuyerIds();
});

const returnFormRef = ref();
const formModel = state;

/** 全部行的必填规则 */
const defaultFormRules = {
  orderId: [{required: true, message: '请选择平台订单号', trigger: 'change'}],
  orderItemId: [{required: true, message: '请选择ERP订单号', trigger: 'change'}],
  materialSku: [{required: true, message: '请选择仓库SKU', trigger: 'change'}],
  trackingNum: [{required: true, message: '请输入退件跟踪号', trigger: 'blur'}],
  warehouse: [{required: true, message: '请选择退达仓库', trigger: 'change'}],
  fromType: [{required: true, message: '请选择原仓发出', trigger: 'change'}],
  status: [{required: true, message: '请选择退件状态', trigger: 'change'}],
  arrivedTime: [{required: true, message: '请选择退达时间', trigger: 'change'}],
  // buyerId: [{required: true, message: '请选择买家ID', trigger: 'change'}],
};

/**
 * 构造“值必须命中指定集合”的表单校验器。
 * 编辑态下订单号/ERP订单号/仓库SKU 为禁用字段且后端更新时忽略，仅需必填校验；
 * 新增态额外校验所选值来自已加载的订单/订单项数据。
 */
function createMembershipValidator(message, isMember) {
  return (_rule, value, callback) => {
    if (!normalizeOptionValue(value) || !isMember(value)) {
      callback(new Error(message));
      return;
    }
    callback();
  };
}

/** 新增态：平台订单号须来自已加载的搜索结果（自定义订单除外） */
function isValidOrderIdSelection(item, orderId) {
  if (!item || !normalizeOptionValue(orderId)
      || normalizeOptionValue(item.orderId) !== normalizeOptionValue(orderId)) {
    return false;
  }
  if (isCustomOrder(item)) {
    return true;
  }
  return normalizeOptionValue(item.loadedOrderId) === normalizeOptionValue(orderId);
}

/** 新增态：ERP 订单号须在当前订单的订单项中（自定义订单除外） */
function isValidOrderItemSelection(item, orderItemId) {
  if (!item || !normalizeOptionValue(orderItemId)) {
    return false;
  }
  if (isCustomOrder(item)) {
    return true;
  }
  if (item.orderItemLookupStatus !== 'loaded') {
    return false;
  }
  return !!findOrderItemOption(item, orderItemId);
}

/** 新增态：仓库 SKU 须与所选订单项的合并 SKU 一致（自定义订单除外） */
function isValidMaterialSkuSelection(item, materialSku) {
  if (!item || !normalizeOptionValue(materialSku)) {
    return false;
  }
  if (isCustomOrder(item)) {
    return true;
  }
  if (item.orderItemLookupStatus !== 'loaded') {
    return false;
  }
  const orderItem = findOrderItemOption(item, item.orderItemId);
  if (!orderItem) {
    return false;
  }
  return normalizeOptionValue(orderItem.materialSku) === normalizeOptionValue(materialSku);
}

/**
 * 构造第 index 行的表单规则。row() 在校验时才取行对象——
 * 若闭包直接持有行对象，删行后旧对象仍会被校验。
 */
function createRowRules(index) {
  if (props.isEdit) {
    return defaultFormRules;
  }
  const row = () => state.returnInfoList[index];
  return {
    ...defaultFormRules,
    orderId: [
      ...defaultFormRules.orderId,
      {
        validator: createMembershipValidator('请选择已加载的平台订单号', value =>
            isValidOrderIdSelection(row(), value),
        ),
        trigger: 'change',
      },
    ],
    orderItemId: [
      ...defaultFormRules.orderItemId,
      {
        validator: createMembershipValidator('请选择当前订单的ERP订单号', value =>
            isValidOrderItemSelection(row(), value),
        ),
        trigger: 'change',
      },
    ],
    // materialSku: [
    //   ...defaultFormRules.materialSku,
    //   {
    //     validator: createMembershipValidator('请选择当前ERP订单的仓库SKU', value =>
    //         isValidMaterialSkuSelection(row(), value),
    //     ),
    //     trigger: 'change',
    //   },
    // ],
  };
}

const returnFormRules = computed(() => ({
  returnInfoList: state.returnInfoList.map((_item, index) => createRowRules(index)),
}));

// 提交给后端的记录字段白名单（pictureIds 单独规整后附加）
const RECORD_FIELDS = [
  'id',
  'orderId',
  'orderItemId',
  'materialSku',
  'trackingNum',
  'warehouse',
  'fromType',
  'status',
  'arrivedTime',
  'reason',
  'buyerId',
  'handleType',
  'remark',
  'secondSku',
];

/**
 * 构造提交后端的数据：记录白名单字段 + 保留的附件 ID，
 * 以及待上传文件与各行文件的对应索引（fileIndexes）。
 */
function getSubmitPayload() {
  const files = [];
  const fileIndexes = state.returnInfoList.map(item => {
    const indexes = [];
    const pictureFiles = Array.isArray(item.pictureFiles) ? item.pictureFiles : [];
    pictureFiles.forEach(file => {
      // pictureFiles 只存放 el-upload 文件对象，真实文件在 raw 上
      if (!file?.raw) {
        return;
      }
      indexes.push(files.length);
      files.push(file.raw);
    });
    return indexes;
  });
  const records = state.returnInfoList.map(item => {
    const record = {
      pictureIds: normalizePictureIdList(item.pictureIds).join(','),
    };
    RECORD_FIELDS.forEach(field => {
      record[field] = item[field];
    });
    return record;
  });
  return {records, fileIndexes, files};
}

/** 触发整表校验（供父组件提交前调用） */
function validate() {
  return returnFormRef.value.validate();
}

function fetchBuyerIds() {
  getBuyerIds().then(res => {
    buyerIds.value = res.data || [];
  });
}

defineExpose({
  state,
  validate,
  getSubmitPayload,
  initWithReturnInfoList,
  resetReturnInfoList,
});
</script>

<style scoped>
.return-attachments {
  width: 100%;
}

.historical-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 12px;
}

.historical-attachment {
  width: 96px;
  text-align: center;
}

.historical-attachment-image {
  display: block;
  width: 80px;
  height: 80px;
  margin: 0 auto 4px;
  border-radius: 4px;
  object-fit: cover;
  cursor: pointer;
}

:deep(.historical-attachment-image .el-image__inner) {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.historical-attachment-missing {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin: 0 auto 4px;
  padding: 4px;
  color: #909399;
  font-size: 12px;
  text-align: center;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  box-sizing: border-box;
}

/* 自定义图片卡片模式上传组件的布局 */
:deep(.el-upload--picture-card) {
  width: auto;
  height: auto;
  min-width: 100px;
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
  top: 20% !important;
  transform: translateX(-50%) translateY(-50%) !important;
}
</style>
