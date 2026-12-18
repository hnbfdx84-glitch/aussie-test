<!-- 新增或编辑SKU配对弹窗 -->
<template>
  <el-dialog v-model="dialog.visiable" top="8vh" width="700px" @close="closeRuleDialog" v-loading="dialog.loading"
    draggable="true">
    <template #header="{ titleId, titleClass }">
      <div class="dialog-header">
        <span :id="titleId" :class="titleClass">
          {{ '编辑箱规信息' }}
        </span>
      </div>
      <div class="dialog-header__tip">
        <el-icon class="dialog-header__tip-icon">
          <WarningFilled />
        </el-icon>
        <span>仅支持已配置SKU映射关系的仓库SKU才可进行箱规调整，目前仅开放TNW平台</span>
      </div>
    </template>

    <el-form ref="dataFormRef" :model="formData" :rules="dynamicRules" label-width="120px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属平台" prop="platformCode">
            <el-select v-model="formData.platformCode" placeholder="请选择平台" style="width: 100%" clearable
              @change="handlePlatformChange">
              <!-- <el-option v-for="item in state.platformList" :key="item.platformCode" :label="item.platformName"
                :value="item.platformCode" /> -->
              <!-- 目前只开放了TNW平台 -->
              <el-option key="AU_TNW" label="TNW" value="AU_TNW" />

            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="细分平台" prop="hrnType">
            <!-- 平台类型下拉框 - 只有当选择AU_HRN时才显示 -->
            <el-select v-if="formData.platformCode === 'AU_HRN'" v-model="formData.hrnType" placeholder="选择细分平台"
              style="width: 100%" clearable>
              <el-option label="AU_HRN" value="AU_HRN" />
              <el-option label="IE_HRN" value="IE_HRN" />
              <el-option label="UK_HRN" value="UK_HRN" />
            </el-select>
            <el-select v-else-if="formData.platformCode === 'SHEIN'" v-model="formData.hrnType" placeholder="选择细分平台"
              style="width: 100%" clearable>
              <el-option label="UK_SHEIN" value="UK_SHEIN" />
              <el-option label="EU_SHEIN" value="EU_SHEIN" />
              <el-option label="AU_SHEIN" value="AU_SHEIN"/>
              <el-option label="US_SHEIN" value="US_SHEIN"/>
              <el-option label="UK_SHEIN_HK" value="UK_SHEIN_HK"/>
              <el-option label="EU_SHEIN_HK" value="EU_SHEIN_HK"/>
              <el-option label="UK_SHEIN_HK_SELF" value="UK_SHEIN_HK_SELF"/>
              <el-option label="EU_SHEIN_HK_SELF" value="EU_SHEIN_HK_SELF"/>
            </el-select>
            <el-select v-else clearable disabled style="width: 100%">
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="仓库SKU" prop="materialSku">
            <el-autocomplete v-model="formData.materialSku" placeholder="选择平台后再输入仓库SKU"
              :disabled="!formData.platformCode" :fetch-suggestions="queryMaterialSkuSuggestions" :debounce="400"
              :trigger-on-focus="false" :loading="searchLoading" @select="handleMaterialSkuSelect"
              style="width: 100%;" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="长度(cm)" prop="length">
            <el-input-number v-model="formData.length" :min="0" :precision="2" :step="0.1" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="宽度(cm)" prop="width">
            <el-input-number v-model="formData.width" :min="0" :precision="2" :step="0.1" style="width: 100%;" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="高度(cm)" prop="height">
            <el-input-number v-model="formData.height" :min="0" :precision="2" :step="0.1" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="重量(kg)" prop="weight">
            <el-input-number v-model="formData.weight" :min="0" :precision="2" :step="0.1" style="width: 100%;" />
          </el-form-item>
        </el-col>
      </el-row>

    </el-form>
    <template #footer>
      <el-button @click="closeRuleDialog">取消</el-button>
      <el-button type="primary" @click="submitForm">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, toRefs, watch } from 'vue';
import { selectPlatformList } from '@/api/amazon/platform/platform.js'
import { ElMessage } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'
import listingApi from '@/api/amazon/listing/listingApi';

const emit = defineEmits(['confirm']);
let props = defineProps({ ftype: "", marketList: [], groupList: [] })
const {
  marketList,
  groupList,
} = toRefs(props);

const dataFormRef = ref();

const state = reactive({
  platformList: [],
  searchLoading: false, // 搜索loading状态
  formData: {
    id: null,
    variantSku: '',
    platformCode: '',
    hrnType: '',
    materialSku: '',
    qtySwitch: 0,
    discontinuedFlag: 0,
    platformSkuId: '',
    platformSkuBarcode: '',
    upperLimit: null,
    lowerLimit: null,
    length: null,
    width: null,
    height: null,
    weight: null,
    variantSkuRelationList: [
      {
        materialId: '',
        materialSku: '',
        locationType: '',
        productQuantity: 1
      }
    ]
  },
  dialog: {
    visiable: false,
    loading: false,
  },
})

const {
  formData,
  dialog,
  searchLoading,
} = toRefs(state);

// 表单验证规则
const rules = reactive({
  platformCode: [
    { required: true, message: '请选择所属平台', trigger: 'change' }
  ],
  materialSku: [
    { required: true, message: '请输入或选择仓库SKU', trigger: 'blur' }
  ]
});

const dynamicRules = computed(() => {
  const type = formData.value.platformCode;
  let extra = {};
  if (type === 'SHEIN' || type === 'AU_HRN') {
    extra = {
      hrnType: [
        { required: true, message: '请选择细分平台', trigger: 'change' }
      ],
    };
  }
  return { ...rules, ...extra };
});

watch(() => state.formData.platformCode, (newVal, oldVal) => {
  if (newVal !== oldVal && (oldVal === 'AU_HRN' || oldVal === 'SHEIN')) {
    state.formData.hrnType = ''
  }
})

function closeRuleDialog() {
  state.dialog.visiable = false
  // 重置表单数据
  state.formData = {
    id: null,
    variantSku: '',
    platformCode: '',
    hrnType: '',
    materialSku: '',
    qtySwitch: 0,
    platformSkuId: '',
    platformSkuBarcode: '',
    upperLimit: null,
    lowerLimit: null,
    length: null,
    width: null,
    height: null,
    weight: null,
    variantSkuRelationList: [
      {
        materialId: '',
        materialSku: '',
        locationType: '',
        productQuantity: 1
      }
    ]
  }
  // 清除表单验证
  if (dataFormRef.value) {
    dataFormRef.value.resetFields();
  }
}

function submitForm() {
  // 表单验证
  dataFormRef.value.validate((valid) => {
    if (!valid) {
      return false;
    }

    if (!state.formData.materialSku) {
      ElMessage.error('请选择仓库SKU');
      return;
    }

    const resolvedPlatformCode =
      state.formData.platformCode === 'AU_HRN' ||
        state.formData.platformCode === 'IE_HRN' ||
        state.formData.platformCode === 'UK_HRN' ||
      state.formData.platformCode.includes('SHEIN')
        ? state.formData.hrnType
        : state.formData.platformCode;

    const payload = {
      platformCode: resolvedPlatformCode,
      materialSku: state.formData.materialSku,
      length: state.formData.length,
      width: state.formData.width,
      height: state.formData.height,
      weight: state.formData.weight
    };

    state.dialog.loading = true;
    listingApi.editSpec(payload).then(() => {
      ElMessage.success("操作成功！");
      closeRuleDialog();
      emit("confirm");
    }).catch(error => {
      console.error("操作失败：" + (error.message || '未知错误'));
    }).finally(() => {
      state.dialog.loading = false;
    });
  });
}

function selectPlatform() {
  selectPlatformList({}).then(res => {
    state.platformList = res.data || []
  })
}

// 处理平台变更
function handlePlatformChange() {
  // 清空平台SKU
  state.formData.variantSku = '';
  state.formData.platformSkuId = '';
  state.formData.materialSku = '';
  state.formData.length = null;
  state.formData.width = null;
  state.formData.height = null;
  state.formData.weight = null;

  // 清除表单验证错误信息
  nextTick(() => {
    if (dataFormRef.value) {
      dataFormRef.value.clearValidate();
    }
  });
}

onMounted(() => {
  selectPlatform()
})

function queryMaterialSkuSuggestions(queryString, cb) {
  if (!state.formData.platformCode) {
    cb([]);
    return;
  }

  const keyword = (queryString || '').trim();
  if (!keyword) {
    cb([]);
    return;
  }

  state.searchLoading = true;
  listingApi.getDistinctMaterialSkuList({
    platformCode: state.formData.platformCode === 'AU_HRN' || state.formData.platformCode === 'IE_HRN' || state.formData.platformCode === 'UK_HRN'
    || state.formData.platformCode.includes('SHEIN')
      ? state.formData.hrnType
      : state.formData.platformCode,
    materialSku: keyword
  }).then(res => {
    const list = (res.data || []).map(item => ({
      ...item,
      value: item.materialSku || ''
    }));
    cb(list);
    state.searchLoading = false;
  }).catch(() => {
    state.searchLoading = false;
    cb([]);
  });
}

function handleMaterialSkuSelect(item) {
  if (!item) {
    return;
  }
  state.formData.materialSku = item.materialSku || '';
  state.formData.length = normalizeNumberValue(item.length);
  state.formData.width = normalizeNumberValue(item.width);
  state.formData.height = normalizeNumberValue(item.height);
  state.formData.weight = normalizeNumberValue(item.weight);
}

function normalizeNumberValue(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
}

function show(row) {
  state.dialog.visiable = true;
  state.dialog.loading = false;

  // 确保平台列表已加载
  if (!state.platformList || state.platformList.length === 0) {
    selectPlatform();
  }
  if (row && row.id) {
    // 编辑模式 - 设置表单数据
    state.formData = {
      id: row.id,
      variantSku: row.platformSku || row.variantSku, // 兼容字段名变化
      platformCode: row.platformCode,
      hrnType: row.hrnType,
      materialSku: row.materialSku || (row.variantSkuRelationList && row.variantSkuRelationList[0]?.materialSku) || '',
      qtySwitch: row.qtySwitch || 0,
      platformSkuBarcode: row.platformSkuBarcode,
      upperLimit: row.upperLimit,
      lowerLimit: row.lowerLimit,
      discontinuedFlag: row.discontinuedFlag,
      platformSkuId: row.platformSkuId,
      length: row.length || null,
      width: row.width || null,
      height: row.height || null,
      weight: row.weight || null,
      variantSkuRelationList: row.variantSkuRelationList && row.variantSkuRelationList.length > 0
        ? row.variantSkuRelationList.map(item => ({
          id: item.id,
          materialId: item.materialId,
          materialSku: item.materialSku,
          locationType: item.locationType,
          productQuantity: item.productQuantity
        }))
        : [{
          materialId: '',
          materialSku: '',
          locationType: '',
          productQuantity: 1
        }]
    }
  } else {
    // 新增模式 - 重置表单
    state.formData = {
      id: null,
      variantSku: '',
      platformCode: '',
      hrnType: '',
      materialSku: '',
      qtySwitch: 0,
      platformSkuBarcode: '',
      upperLimit: null,
      lowerLimit: null,
      platformSkuId: '',
      length: null,
      width: null,
      height: null,
      weight: null,
      variantSkuRelationList: [
        {
          materialId: '',
          materialSku: '',
          locationType: '',
          productQuantity: 1
        }
      ]
    }
  }
}

defineExpose({
  show,
})
</script>

<style scoped>
.el-form-item {
  margin-bottom: 18px;
}

.dialog-header {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.dialog-header__tip {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  margin-top: 6px;
  padding: 8px 12px;
  border-radius: 4px;
  background: #fff7e6;
  border: 1px solid #ffe7ba;
  font-size: 13px;
  color: #ad4e00;
  line-height: 1.5;
}

.dialog-header__tip-icon {
  color: #fa8c16;
  line-height: 1;
}
</style>
