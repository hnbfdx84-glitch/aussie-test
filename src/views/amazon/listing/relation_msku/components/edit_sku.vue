<!-- 新增或编辑SKU配对弹窗 -->
<template>
  <el-dialog
      v-model="dialog.visiable"
      :title="formData.id ? '编辑SKU配对' : '新增SKU配对'"
      top="8vh"
      width="1100px"
      @close="closeRuleDialog"
      v-loading="dialog.loading"
      draggable="true"
  >
    <el-form ref="dataFormRef" :model="formData"
             :rules="dynamicRules"
             label-width="120px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属平台" prop="platformCode">
            <el-select
                v-model="formData.platformCode"
                placeholder="请选择平台"
              filterable
              style="width: 100%"
              @change="handlePlatformChange"
            >
              <el-option
                  v-for="item in state.platformList"
                  :key="item.platformCode"
                  :label="item.platformName"
                  :value="item.platformCode"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="细分平台" prop="hrnType">
            <!-- 平台类型下拉框 - 只有当选择AU_HRN时才显示 -->
							<el-select v-if="formData.platformCode === 'AU_HRN'" v-model="formData.hrnType"
								placeholder="选择细分平台" style="width: 100%" clearable>
								<el-option label="AU_HRN" value="AU_HRN" />
								<el-option label="IE_HRN" value="IE_HRN" />
								<el-option label="UK_HRN" value="UK_HRN" />
							</el-select>
              <el-select v-else-if="formData.platformCode === 'SHEIN'" v-model="formData.hrnType"
                         placeholder="选择细分平台" style="width: 100%" clearable>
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
        <el-col :span="12">
          <el-form-item label="平台SKU" prop="variantSku">
            <el-input
                v-model="formData.variantSku"
              placeholder="选择平台 - 输入平台SKU - 点击查询"
              :disabled="!formData.platformCode"
            >
              <template #append>
                <el-button
                    type="primary"
                  @click="searchSkuRelation"
                  :loading="searchLoading"
                  :disabled="!formData.platformCode || !formData.variantSku"
                  style="width: 80px;"
                >
                查询
                </el-button>
              </template>
            </el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-row :gutter="10">
            <el-col :span="12">
              <el-form-item label="锁定状态" prop="qtySwitch">
                <el-switch v-model="formData.qtySwitch" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="TNW停售" prop="discontinuedFlag">
                <el-switch v-model="formData.discontinuedFlag" :active-value="1" :inactive-value="0" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="平台SKUCode" prop="platformSkuId">
            <el-input v-model="formData.platformSkuId" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="平台SKU条形码" prop="platformSkuBarcode">
            <el-input v-model="formData.platformSkuBarcode" style="width: 100%;"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="库存上限" prop="upperLimit">
            <template #label>
              <span>
                <span>库存上限</span>
                <el-tooltip
                    content="全平台库存上限默认为200"
                    placement="top"
                    effect="dark"
                >
                  <el-icon class="field-tip-icon">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <el-input-number v-model="formData.upperLimit" :min="0" :max="999" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="库存下限" prop="lowerLimit">
            <template #label>
              <span>
                <span>库存下限</span>
                <el-tooltip
                    content="除 Amazon 和 eBay 外，其他平台下限值默认5"
                    placement="top"
                    effect="dark"
                >
                  <el-icon class="field-tip-icon">
                    <QuestionFilled/>
                  </el-icon>
                </el-tooltip>
              </span>
            </template>
            <el-input-number v-model="formData.lowerLimit" :min="0" :max="999" style="width: 100%;" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="ASIN" prop="asin">
            <el-input v-model="formData.asin" style="width: 100%;"/>
          </el-form-item>
        </el-col>
        <el-col :span="6" v-if="formData.qtySwitch === 1">
          <el-form-item label="锁定原因" prop="lockReason">
            <el-select v-model="formData.lockReason" placeholder="请选择锁定原因" style="width: 100%" clearable>
              <el-option label="预售" value="预售"/>
              <el-option label="TNW独家" value="TNW独家" />
              <el-option label="低库存锁定" value="低库存锁定" />
              <el-option label="其他" value="其他" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="6" v-if="formData.qtySwitch === 1 && formData.lockReason === '其他'">
            <el-input v-model="formData.otherReason"
                      placeholder="请输入锁定原因说明" maxlength="20" show-word-limit />
        </el-col>
      </el-row>


      <el-divider content-position="center">
        <template #default>
          <el-button type="primary" :icon="Plus" @click="addMaterialSkuSku" size="small" class="im-but-one">
            <span>添加仓库SKU</span>
          </el-button>
        </template>
      </el-divider>

      <el-row :gutter="0" v-for="(item,index) in formData.variantSkuRelationList" :key="index">
        <el-col :span="9">
          <el-form-item label="仓库SKU" :prop="`variantSkuRelationList.${index}.materialSku`">
            <el-select
              v-model="item.materialSku"
              placeholder="请选择仓库SKU"
              style="width: 350px;"
              filterable
              remote
              :remote-method="(query) => searchWarehouseSku(query, index)"
              :loading="warehouseSkuLoading"
              clearable
              @focus="() => loadWarehouseSkuList('', index)"
              @change="(value) => handleSkuChange(value, index)"
            >
              <el-option
                v-for="sku in getFilteredSkuOptions(index)"
                :key="sku.id"
                :label="sku.name"
                :value="sku.code"
                :data-id="sku.id"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="5">
          <el-form-item label="产品件数" :prop="`variantSkuRelationList.${index}.productQuantity`">
            <el-input-number
                v-model="item.productQuantity"
                :min="1"
                :max="999"
                :step="1"
              controls-position="right"
                style="width: 100px;"
              placeholder="件数"
            />
          </el-form-item>
        </el-col>
        <el-col :span="9">
          <el-form-item label="物流分类(WI专用)" :prop="`variantSkuRelationList.${index}.locationType`" label-width="140px">
            <el-input v-model="item.locationType" style="width: 95%;" placeholder="请输入WI物流分类" />
          </el-form-item>
        </el-col>
        <el-col :span="1">
          <el-button
              type="danger"
              :icon="Delete"
              @click="decrMaterialSkuSku(index)"
              size="small"
            style="margin-top: 3px"
            v-if="formData.variantSkuRelationList.length > 1"
          />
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
import {computed, nextTick, onMounted, reactive, ref, toRefs, watch} from 'vue';
import {selectPlatformList} from '@/api/amazon/platform/platform.js'
import {ElMessage} from 'element-plus'
import {useRouter} from "vue-router";
import {Delete, Plus, QuestionFilled} from '@element-plus/icons-vue'
import listingApi from '@/api/amazon/listing/listingApi';
import orderRuleApi from '@/api/erp/order/orderRuleApi';

const emit = defineEmits(['confirm']);
let props = defineProps({ ftype: "", marketList: [], groupList: [] })
const {
  marketList,
  groupList,
} = toRefs(props);

const router = useRouter()
const dataFormRef = ref();

const state = reactive({
  platformList: [],
  warehouseSkuOptions: [], // 仓库SKU选项列表
  warehouseSkuLoading: false, // 仓库SKU加载状态
  searchLoading: false, // 搜索loading状态
  formData: {
    id: null,
    variantSku: '',
    platformCode: '',
    hrnType: '',
    qtySwitch: 0,
    lockReason: '',
    otherReason: '',
    discontinuedFlag: 0,
    platformSkuId: '',
    platformSkuBarcode: '',
    asin: '',
    upperLimit: null,
    lowerLimit: null,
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
  warehouseSkuOptions,
  warehouseSkuLoading,
  searchLoading,
} = toRefs(state);

// 表单验证规则
const rules = reactive({
  platformCode: [
    { required: true, message: '请选择所属平台', trigger: 'change' }
  ],
  variantSku: [
    { required: true, message: '请输入平台SKU', trigger: 'blur' }
  ]
});

const dynamicRules = computed(() => {
  const type = formData.value.platformCode;
  let extra = {};
  if (type === 'SHEIN') {
    extra = {
      platformSkuId: [
        { required: true, message: '请输入平台SKUCode', trigger: 'blur' }
      ],
      hrnType: [
        { required: true, message: '请选择细分平台', trigger: 'change' }
      ],
    };
  } else if (type === 'AU_HRN') {
    extra = {
      hrnType: [
        { required: true, message: '请选择细分平台', trigger: 'change' }
      ],
    };
  }
  return { ...rules, ...extra };
});

watch(()=>state.formData.platformCode, (newVal, oldVal) => {
  if (newVal !== oldVal && (oldVal === 'AU_HRN' || oldVal === 'SHEIN')) {
    state.formData.hrnType = ''
  }
})

function addMaterialSkuSku() {
  state.formData.variantSkuRelationList.push({
    materialId: '',
    materialSku: '',
    locationType: '',
    productQuantity: 1
  })
}

function decrMaterialSkuSku(index) {
  let skuList = state.formData.variantSkuRelationList;
  let len = skuList.length
  if (len === 1) {
    ElMessage.error("至少要有一个仓库SKU");
    return;
  }
  skuList.splice(index, 1);
}

function closeRuleDialog() {
  state.dialog.visiable = false
  // 重置表单数据
  state.formData = {
    id: null,
    variantSku: '',
    platformCode: '',
    hrnType: '',
    qtySwitch: 0,
    lockReason: '预售',
    otherReason: '',
    platformSkuId: '',
    platformSkuBarcode: '',
    asin: '',
    upperLimit: null,
    lowerLimit: null,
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

    let skuList = state.formData.variantSkuRelationList;
    let len = skuList.length;
    let errorInfo = "";

    // 验证是否至少有一条仓库SKU数据
    if (!skuList || len === 0) {
      ElMessage.error("至少需要添加一条仓库SKU数据");
      return;
    }

    // 验证仓库SKU列表
    let skuSet = new Set(); // 用于检查重复的仓库SKU

    for (let i = 0; i < len; i++) {
      if (!skuList[i].materialSku) {
        errorInfo += `第 ${i + 1} 行仓库SKU不可为空; `;
      } else {
        // 检查仓库SKU是否重复
        if (skuSet.has(skuList[i].materialSku)) {
          errorInfo += `第 ${i + 1} 行仓库SKU重复，请选择不同的SKU; `;
        } else {
          skuSet.add(skuList[i].materialSku);
        }
      }
      if (!skuList[i].productQuantity) {
        errorInfo += `第 ${i + 1} 行商品件数不可为空; `;
      }
    }

    if (errorInfo) {
      ElMessage.error(errorInfo);
      return;
    }

    // 构造提交数据，按照新的数据结构
    const submitData = {
      id: state.formData.id, // 新增时为null，修改时有值
      variantSku: state.formData.variantSku.trim(),
      platformCode: state.formData.platformCode,
      hrnType: state.formData.hrnType,
      qtySwitch: state.formData.qtySwitch,
      lockReason: state.formData.lockReason !== '其他'? state.formData.lockReason : state.formData.otherReason,
      platformSkuId: state.formData.platformSkuId,
      discontinuedFlag: state.formData.discontinuedFlag,
      platformSkuBarcode: state.formData.platformSkuBarcode,
      asin: state.formData.asin,
      upperLimit: state.formData.upperLimit,
      lowerLimit: state.formData.lowerLimit,
      variantSkuRelationList: skuList.map(item => ({
        id: item.id || null, // 新增的子项id为null
        materialId: item.materialId,
        materialSku: item.materialSku,
        locationType: item.locationType,
        productQuantity: parseInt(item.productQuantity)
      }))
    };

    // 调用统一的保存接口
    listingApi.editVariantSku(submitData).then(res => {
      ElMessage.success("操作成功！")
      closeRuleDialog()
      emit("confirm");
    }).catch(error => {
      // ElMessage.error("操作失败：" + (error.message || '未知错误'));
      console.log("操作失败：" + (error.message || '未知错误'))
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
  // 清空仓库SKU选项
  state.warehouseSkuOptions = [];
  // 重新加载仓库SKU列表
  loadWarehouseSkuList();

  // 清除表单验证错误信息
  nextTick(() => {
    if (dataFormRef.value) {
      dataFormRef.value.clearValidate();
    }
  });
}

onMounted(() => {
  selectPlatform()
  loadWarehouseSkuList() // 初始化仓库SKU列表
})

function show(row) {
  state.dialog.visiable = true;
  state.dialog.loading = false;

  // 确保平台列表已加载
  if (!state.platformList || state.platformList.length === 0) {
    selectPlatform();
  }

  console.log('编辑行数据:', row)

  if (row && row.id) {
    // 编辑模式 - 设置表单数据
    const presetOptions = ['预售', 'TNW独家', '低库存锁定'];
    const isPresetOption = row.lockReason && presetOptions.includes(row.lockReason);

    console.log('锁定原因:', row.lockReason)
    console.log('是否为预设选项:', isPresetOption)
    console.log('qtySwitch:', row.qtySwitch)

    state.formData = {
      id: row.id,
      variantSku: row.platformSku || row.variantSku, // 兼容字段名变化
      platformCode: row.platformCode,
      hrnType: row.hrnType,
      qtySwitch: row.qtySwitch || 0,
      lockReason: isPresetOption ? row.lockReason : (row.lockReason ? '其他' : ''),
      otherReason: isPresetOption ? '' : (row.lockReason || ''),
      platformSkuBarcode: row.platformSkuBarcode,
      asin: row.asin,
      upperLimit: row.upperLimit,
      lowerLimit: row.lowerLimit,
      discontinuedFlag: row.discontinuedFlag,
      platformSkuId: row.platformSkuId,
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

    console.log('formData.lockReason:', state.formData.lockReason)
    console.log('formData.otherReason:', state.formData.otherReason)
    console.log('formData.qtySwitch:', state.formData.qtySwitch)

    // 编辑模式下，预加载已选择的仓库SKU到选项列表
    const existingSkus = state.formData.variantSkuRelationList
      .filter(item => item.materialSku && item.materialId)
      .map(item => ({
        id: item.materialId,
        code: item.materialSku,
        name: item.materialSku // 暂时用code作为name，实际使用中可能需要调用API获取完整信息
      }));

    if (existingSkus.length > 0) {
      state.warehouseSkuOptions = existingSkus;
    }
  } else {
    // 新增模式 - 重置表单
    state.formData = {
      id: null,
      variantSku: '',
      platformCode: '',
      hrnType: '',
      qtySwitch: 0,
      lockReason: '预售',
      otherReason: '',
      platformSkuBarcode: '',
      asin: '',
      upperLimit: null,
      lowerLimit: null,
      platformSkuId: '',
      variantSkuRelationList: [
        {
          materialId: '',
          materialSku: '',
          locationType: '',
          productQuantity: 1
        }
      ]
    }
    // 新增模式下清空选项列表
    state.warehouseSkuOptions = [];
  }
}

defineExpose({
  show,
})

// 加载仓库SKU列表
function loadWarehouseSkuList(keyword = '', index = null) {
  state.warehouseSkuLoading = true;
  orderRuleApi.getWarehouseSkuList({ keyword }).then(res => {
    const newOptions = res.data || [];

    // 如果是搜索，需要合并已选择的SKU和搜索结果
    if (keyword) {
      // 获取当前已选择的SKU
      const selectedSkus = state.formData.variantSkuRelationList
        .filter(item => item.materialSku && item.materialId)
        .map(item => ({
          id: item.materialId,
          code: item.materialSku,
          name: item.materialSku // 这里可能需要从之前的选项中获取完整名称
        }));

      // 合并已选择的SKU和搜索结果，去重
      const allOptions = [...selectedSkus];
      newOptions.forEach(option => {
        if (!allOptions.find(existing => existing.id === option.id)) {
          allOptions.push(option);
        }
      });

      state.warehouseSkuOptions = allOptions;
    } else {
      state.warehouseSkuOptions = newOptions;
    }

    state.warehouseSkuLoading = false;
  }).catch(error => {
    console.error('获取仓库SKU列表失败:', error);
    state.warehouseSkuLoading = false;
  });
}

// 搜索仓库SKU
function searchWarehouseSku(query, index) {
  if (query !== '') {
    loadWarehouseSkuList(query, index);
  } else {
    state.warehouseSkuOptions = [];
  }
}

// 搜索SKU关系
function searchSkuRelation() {
  // 检查平台是否选择
  if (!state.formData.platformCode) {
    ElMessage.error('请先选择所属平台');
    return;
  }

  // 检查平台SKU是否输入
  if (!state.formData.variantSku || !state.formData.variantSku.trim()) {
    ElMessage.error('请输入平台SKU');
    return;
  }

  state.searchLoading = true;

  // 调用接口
  listingApi.getSkuRelationList({
    platformCode: state.formData.platformCode === 'AU_HRN' || state.formData.platformCode === 'IE_HRN' || state.formData.platformCode === 'UK_HRN'
    || state.formData.platformCode.includes('SEHIN') ?
        state.formData.hrnType : state.formData.platformCode,
    platformSku: state.formData.variantSku.trim(),
    exactQuery: true
  }).then(res => {
    state.searchLoading = false;

    if (res.data && res.data.length > 0) {
      if (res.data[0].variantSkuId) {
        state.formData.id = res.data[0].variantSkuId;
      }

      // 处理接口返回的数据
      const newSkuList = res.data.map(item => ({
        id: item.id || null,
        materialId: item.materialId || '',
        materialSku: item.materialSku || '',
        locationType: item.locationType || '',
        productQuantity: item.productQuantity || 1
      }));

      // 获取当前已存在的仓库SKU列表
      const existingSkus = state.formData.variantSkuRelationList
        .filter(item => item.materialSku)
        .map(item => item.materialSku);

      // 过滤出不重复的新数据
      const uniqueNewSkuList = newSkuList.filter(newItem =>
        !existingSkus.includes(newItem.materialSku)
      );

      if (uniqueNewSkuList.length === 0) {
        ElMessage.info('搜索到的仓库SKU记录已存在，无需重复添加');
        return;
      }

      // 如果当前列表为空或只有一个空项，则替换
      if (state.formData.variantSkuRelationList.length === 1 &&
          !state.formData.variantSkuRelationList[0].materialSku) {
        state.formData.variantSkuRelationList = uniqueNewSkuList;
      } else {
        // 否则追加不重复的新数据
        state.formData.variantSkuRelationList.push(...uniqueNewSkuList);
      }

      // 将搜索到的SKU添加到选项列表中
      const newOptions = uniqueNewSkuList.map(item => ({
        id: item.materialId,
        code: item.materialSku,
        name: item.materialSku
      })).filter(option => option.code && option.id);

      // 合并到现有选项中，避免重复
      const existingOptions = [...state.warehouseSkuOptions];
      newOptions.forEach(option => {
        if (!existingOptions.find(existing => existing.id === option.id)) {
          existingOptions.push(option);
        }
      });
      state.warehouseSkuOptions = existingOptions;

      ElMessage.success(`成功添加 ${uniqueNewSkuList.length} 条新的仓库SKU记录`);
    } else {
      ElMessage.info('当前输入的平台SKU未找到相关的仓库SKU记录');
    }
  }).catch(error => {
    state.searchLoading = false;
    ElMessage.error('搜索失败：' + (error.message || '未知错误'));
  });
}

function handleSkuChange(value, index) {
  console.log('handleSkuChange called:', { value, index });

  if (!value) {
    // 如果清空了选择，也清空materialId
    state.formData.variantSkuRelationList[index].materialId = '';
    console.log('Cleared materialId for index:', index);
    return;
  }

  // 检查是否重复
  const isDuplicate = state.formData.variantSkuRelationList.some((item, i) =>
    i !== index && item.materialSku === value
  );

  if (isDuplicate) {
    ElMessage.error('仓库SKU不能重复，请选择其他SKU');
    // 清空当前选择
    state.formData.variantSkuRelationList[index].materialSku = '';
    state.formData.variantSkuRelationList[index].materialId = '';
    return;
  }

  // 根据选择的SKU code找到对应的SKU对象
  const selectedSku = state.warehouseSkuOptions.find(sku => sku.code === value);
  console.log('Found selectedSku:', selectedSku);
  console.log('Current warehouseSkuOptions:', state.warehouseSkuOptions);

  if (selectedSku) {
    // 设置materialId
    state.formData.variantSkuRelationList[index].materialId = selectedSku.id;
    console.log('Set materialId:', selectedSku.id, 'for index:', index);
    // materialSku已经通过v-model自动设置了
  } else {
    console.log('SKU not found in options, calling API...');
    // 如果在当前选项中找不到，重新调用API获取
    orderRuleApi.getWarehouseSkuList({ keyword: value }).then(res => {
      const skuList = res.data || [];
      const foundSku = skuList.find(sku => sku.code === value);
      console.log('API response:', skuList);
      console.log('Found SKU from API:', foundSku);

      if (foundSku) {
        state.formData.variantSkuRelationList[index].materialId = foundSku.id;
        console.log('Set materialId from API:', foundSku.id, 'for index:', index);

        // 合并到现有选项中，避免覆盖
        const existingOptions = [...state.warehouseSkuOptions];
        if (!existingOptions.find(option => option.id === foundSku.id)) {
          existingOptions.push(foundSku);
          state.warehouseSkuOptions = existingOptions;
        }
      } else {
        console.warn('未找到对应的仓库SKU:', value);
        state.formData.variantSkuRelationList[index].materialId = '';
      }
    }).catch(error => {
      console.error('获取仓库SKU详情失败:', error);
      state.formData.variantSkuRelationList[index].materialId = '';
    });
  }
}

// 获取过滤后的SKU选项，排除已选择的SKU
function getFilteredSkuOptions(index) {
  // 获取当前行的SKU，允许显示
  const currentSku = state.formData.variantSkuRelationList[index]?.materialSku;

  // 获取其他行已选择的SKU
  const otherSelectedSkus = state.formData.variantSkuRelationList
    .filter((item, i) => i !== index && item.materialSku)
    .map(item => item.materialSku);

  // 过滤选项：排除其他行已选择的SKU，但保留当前行的SKU
  return state.warehouseSkuOptions.filter(sku =>
    !otherSelectedSkus.includes(sku.code) || sku.code === currentSku
  );
}
</script>

<style scoped>
.el-form-item {
  margin-bottom: 18px;
}

.field-tip-icon {
  margin-left: 2px;
  cursor: help;
  font-size: 16px;
}
</style>
