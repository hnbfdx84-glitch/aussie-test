<template>
  <div class="split-warehouse-page">
    <h2 class="page-title">订单自动分仓规则</h2>
    <div class="split-warehouse-container">
      <!-- 条件选择区 -->
      <div class="condition-section">
        <div class="optional-conditions">
          <h3>可选条件</h3>
          <div class="condition-tags column">
            <el-tag
              v-for="item in optionalConditions"
              :key="item.key"
              class="condition-tag"
              @click="addSelectedCondition(item)"
              :type="selectedConditions.some(cond => cond.key === item.key) ? 'success' : ''"
              style="cursor:pointer; margin-bottom: 10px;"
            >
              {{ item.label }}
            </el-tag>
          </div>
        </div>
        <div class="selected-conditions">
          <h3>已选条件</h3>
          <el-form :model="form" label-width="150px" class="condition-form">
            <!-- 动态展示已选条件，均为多选下拉 -->
            <el-form-item
              v-for="(cond, idx) in selectedConditions"
              :key="cond.key"
              :label="cond.label"
              class="selected-condition-item"
            >
              <!-- 优化：统一el-select操作符渲染 -->
              <el-select
                v-if="cond.key !== ConditionEnum.DELIVERY_TYPE && cond.key !== ConditionEnum.PRIME_ORDER && cond.key !== ConditionEnum.CONTAIN_WI_ORDER"
                v-model="cond.operator"
                style="width: 95px; margin-right: 8px;"
                filterable
              >
                <el-option v-for="op in getOperatorOptions(cond.key)" :key="op.value" :label="op.label" :value="op.value" />
              </el-select>

              <!-- orderTotalQuantity 特殊处理 -->
              <template v-if="cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小值" style="width: 100px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大值" style="width: 100px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入数量" style="width: 65%;" type="number" />
                </template>
              </template>

              <!-- warehouseSku、platformSku 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.WAREHOUSE_SKU
              || cond.key === ConditionEnum.PLATFORM_SKU">
                <el-input v-model="cond.value"
                type="textarea"
                :rows="5"
                placeholder="多个请使用换行或空格或逗号分隔"
                style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 指定仓库ID、买家ID、州/省 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.WAYFAIR_SPECIFY
              || cond.key === ConditionEnum.BUYER_ID
              || cond.key === ConditionEnum.PROVINCE">
                <el-input v-model="cond.value"
                type="textarea"
                :rows="3"
                placeholder="多个请使用换行或空格或逗号分隔"
                style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 邮编 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.POST_CODE">
                <el-input v-model="cond.value" type="textarea" :rows="5"
                  placeholder="多个请使用换行或逗号分隔,邮编区间使用~连接,如10000~10002" show-word-limit
                  style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 配送方式单选按钮 -->
              <el-radio-group
                v-else-if="cond.key === ConditionEnum.DELIVERY_TYPE"
                v-model="cond.value"
                style="margin-right: 8px;"
              >
                <el-radio v-for="option in deliveryTypeOptions" :key="option.value" :label="option.value">{{ option.label }}</el-radio>
              </el-radio-group>

              <!-- Prime Order单选按钮 -->
              <el-radio-group
                v-else-if="cond.key === ConditionEnum.PRIME_ORDER"
                v-model="cond.value"
                style="margin-right: 8px;"
              >
                <el-radio v-for="option in primeOrderOptions" :key="option.value" :label="option.value">{{ option.label }}</el-radio>
              </el-radio-group>

              <!-- 包含WI订单单选按钮 -->
              <el-radio-group
                v-else-if="cond.key === ConditionEnum.CONTAIN_WI_ORDER"
                v-model="cond.value"
                style="margin-right: 8px;"
              >
                <el-radio v-for="option in containWiOrderOptions" :key="option.value" :label="option.value">{{ option.label }}</el-radio>
              </el-radio-group>

              <!-- 其他条件 -->
              <el-select
                v-else
                v-model="cond.value"
                :placeholder="cond.label"
                style="width: 65%; margin-right: 8px;"
                multiple
                filterable
              >
                <el-option
                  v-for="option in getConditionOptions(cond.key)"
                  :key="option.id"
                  :label="option.name"
                  :value="option.id"
                  v-show="option && option.id !== undefined && option.id !== null && option.id !== ''"
                />
                <el-option
                  v-if="getConditionOptions(cond.key).length === 0"
                  label="暂无数据"
                  value=""
                  disabled
                />
              </el-select>
              <span class="remove-btn" @click="removeSelectedCondition(cond.key)">移除</span>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- 分仓动作设置区 -->
      <div class="action-section action-section-save">
        <h3>设定动作</h3>
        <el-form :model="form" label-width="100px" class="action-form">
			<el-form-item label="规则名称"  :rules="nameRules">
            <el-input v-model="form.name" placeholder="请输入规则名称" />
          </el-form-item>
          <el-form-item label="方式" required>
            <el-select v-model="form.method" placeholder="取价依据" filterable style="width: 120px;">
              <el-option label="取价格低" :value="MethodEnum.PRICE"/>
              <!-- <el-option label="取时效快" :value="PriorityEnum.QUICK" /> -->
            </el-select>
            <template v-if="form.method === MethodEnum.PRICE">
              <span style="margin: 0 5px; color: red;">扩展：当价格相差不到</span>
              <el-input v-model="form.threshold" placeholder="不填不启用" style="margin: 0 10px; width: 130px;" />
              <el-select v-model="form.currencyType" placeholder="类型" style="width: 80px;" filterable>
                <el-option label="币种" :value="CurrencyTypeEnum.CURRENCY" />
                <el-option label="%" :value="CurrencyTypeEnum.PERCENT" />
              </el-select>
              <template v-if="form.currencyType === CurrencyTypeEnum.CURRENCY">
                <el-select v-model="form.currency" placeholder="RMB" style="margin: 0 5px; width: 150px;" filterable>
                  <el-option
                      v-for="item in currencyOptions"
                      :key="item.id"
                      :label="item.name"
                      :value="item.code"
                  />
                  <el-option
                    v-if="currencyOptions.length === 0"
                    label="暂无数据"
                    value=""
                    disabled
                  />
                </el-select>
              </template>
              <template v-else-if="form.currencyType === CurrencyTypeEnum.PERCENT"/>
              <span style="margin: 0 5px; color: red;">时，优先</span>
              <el-select v-model="form.priority" placeholder="优先项" filterable style="width: 120px;">
                <el-option label="库龄高" :value="PriorityEnum.HIGH" />
              </el-select>
            </template>
          </el-form-item>
          <el-form-item label="仓库">
            <el-select
              v-model="form.warehouseOperator"
              style="width: 95px; margin-right: 8px;"
              filterable
            >
              <el-option label="包含" :value="OperatorEnum.CONTAIN" />
              <el-option label="不包含" :value="OperatorEnum.NOT_CONTAIN" />
            </el-select>
            <el-select
              v-model="form.warehouse"
              multiple
              placeholder="请选择仓库"
              style="width: 400px;"
              filterable

            >
              <el-option
                  v-for="item in warehouseOptions.filter(item => item && item.warehouseId)"
                  :key="item.warehouseId"
                  :label="item.warehouseName"
                :value="item.warehouseId"
              />
              <el-option
                v-if="!warehouseOptions || warehouseOptions.length === 0"
                label="暂无数据"
                value=""
                disabled
              />
            </el-select>
            <span style="margin-left: 10px; color: red;">(不选则默认包含全部仓库)</span>
          </el-form-item>
          <el-form-item label="运输方式">
            <el-select
              v-model="form.logisticsOperator"
              style="width: 95px; margin-right: 8px;"
              filterable
            >
              <el-option label="包含" :value="OperatorEnum.CONTAIN" />
              <el-option label="不包含" :value="OperatorEnum.NOT_CONTAIN" />
            </el-select>
            <el-select
              v-model="form.logisticsType"
              multiple
              placeholder="请选择运输方式"
              style="width: 400px;"
              filterable
              :loading="isLogisticsTypeLoading"
              @focus="handleLogisticsTypeFocus"
            >
              <el-option
                  v-for="item in logisticsTypeOptions"
                  :key="item.logisticsId"
                  :label="item.logisticsName"
                :value="item.logisticsId"
                v-show="item && item.logisticsId !== undefined && item.logisticsId !== null && item.logisticsId !== '' && item.logisticsName"
              />
              <el-option
                v-if="(!logisticsTypeOptions || logisticsTypeOptions.length === 0) && !isLogisticsTypeLoading"
                label="暂无数据"
                value=""
                disabled
              />
            </el-select>
            <span style="margin-left: 10px; color: red;">(不选则默认包含全部运输方式)</span>
          </el-form-item>
          <el-form-item label="优先级" required>
            <el-input-number v-model="form.level" :min="1" :max="99" style="width: 120px;" />
            <span style="margin-left: 10px; color: red;">(1~99，数字越大，匹配优先级越高)</span>
          </el-form-item>
          <el-form-item label="匹配下条规则">
              <el-switch v-model="form.runNextFlag" active-text="是" inactive-text="否" />
            <span
                style="margin-left: 10px; font-size: 14px; color: red;">(若选择【是】，当所选仓库库存不足时，自动匹配下条规则)</span>
            </el-form-item>
            <el-form-item label="规则状态">
              <el-switch v-model="form.status" active-text="启用" inactive-text="禁用" />
            </el-form-item>
          <el-form-item label="规则说明">
            <el-input v-model="form.remark" placeholder="请输入规则说明" />
          </el-form-item>
        </el-form>
        <div class="action-save-btn-bottom">
          <el-button type="primary" @click="onSave" class="long-btn">保存</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import orderRuleApi from '@/api/erp/order/orderRuleApi.js'
import { ElMessage } from 'element-plus'


// 条件类型枚举
const ConditionEnum = {
  PLATFORM: 'PLATFORM',                 // 订单平台
  SITE: 'SITE',                         // 订单站点
  ORDER_SOURCE: 'ORDER_SOURCE',         // 订单来源
  COUNTRY: 'COUNTRY',                   // 国家
  PROVINCE: 'PROVINCE',  // 州/省
  POST_CODE: 'POST_CODE', // 邮编
  WAREHOUSE_SKU: 'WAREHOUSE_SKU',       // 仓库SKU
  PLATFORM_SKU: 'PLATFORM_SKU',         // 平台SKU
  DELIVERY_TYPE: 'DELIVERY_TYPE',       // 配送方式
  BUYER_ID: 'BUYER_ID',                 // 买家ID
  ORDER_TOTAL_QUANTITY: 'ORDER_TOTAL_QUANTITY', // 订单货品总数量
  WAREHOUSE: 'WAREHOUSE',               // 仓库
  LOGISTICS_TYPE: 'LOGISTICS_TYPE',     // 运输方式
  SERVICE_LEVEL: 'SERVICE_LEVEL',       // 服务等级-分类
  PRIME_ORDER: 'PRIME_ORDER',           // Prime Order
  BUYER_CHOOSE_LOGISTICS_TYPE: 'BUYER_CHOOSE_LOGISTICS_TYPE', // 买家选择的运输类型
  WAYFAIR_SPECIFY: 'WAYFAIR_SPECIFY',    // 指定仓库ID
  CONTAIN_WI_ORDER: 'CONTAIN_WI_ORDER'  // 包含WI订单
}

// 操作符枚举
const OperatorEnum = {
  CONTAIN: 'CONTAIN',                   // 包含
  NOT_CONTAIN: 'NOT_CONTAIN',           // 不包含
  PREFIX: 'PREFIX',                     // 前缀是
  NOT_PREFIX: 'NOT_PREFIX',             // 前缀不是
  SUFFIX: 'SUFFIX',                     // 后缀是
  NOT_SUFFIX: 'NOT_SUFFIX',             // 后缀不是
  EQUAL: 'EQUAL',                       // 等于
  NOT_EQUAL: 'NOT_EQUAL',               // 不等于
  LESS_THAN: 'LESS_THAN',               // 小于
  GREATER_THAN: 'GREATER_THAN',         // 大于
  LESS_THAN_EQUAL: 'LESS_THAN_EQUAL',   // 小于等于
  GREATER_THAN_EQUAL: 'GREATER_THAN_EQUAL', // 大于等于
  BETWEEN: 'BETWEEN',                   // 介于
  NOT_BETWEEN: 'NOT_BETWEEN'            // 不介于
}

// 配送方式枚举
const DeliveryTypeEnum = {
  SELF: '0',                            // 自提
  WAREHOUSE: '1'                        // 仓库配送
}

// Prime Order枚举
const PrimeOrderEnum = {
  YES: '1',                            // 是
  NO: '0'                               // 否
}

// 处理WI订单枚举
const ContainWiOrderEnum = {
  CONTAIN: '1',                            // 包含
  NOT_CONTAIN: '0'                               // 不包含
}

// 方法枚举
const MethodEnum = {
  PRICE: 'PRICE'                        // 取价格低
  // QUICK: 'QUICK'                     // 取时效快（暂未启用）
}

// 货币类型枚举
const CurrencyTypeEnum = {
  CURRENCY: 'CURRENCY',                 // 币种
  PERCENT: 'PERCENT'                    // 百分比
}

// 优先级枚举
const PriorityEnum = {
  HIGH: 'HIGH'                          // 库龄高
}

// 规则类型枚举
const RuleTypeEnum = {
  AUTO_SPLIT: 1,                        // 自动分仓
  AUTO_SPLIT_ORDER: 2,                  // 自动拆单
  AUTO_AUDIT: 3,                        // 自动审核
  SPLIT_HOUSE_NUMBER: 4,                // 门牌号拆分
  ADDRESS_BLACKLIST: 5                  // 地址黑名单
}

// 状态枚举
const StatusEnum = {
  DISABLED: false,                      // 禁用
  ENABLED: true                         // 启用
}


const router = useRouter()
const route = useRoute()
const form = reactive({
  name: '',
  method: '',
  threshold: '',
  currencyType: '',
  currency: '',
  priority: '',
  warehouse: [],
  warehouseOperator: OperatorEnum.CONTAIN,
  logisticsType: [],
  logisticsOperator: OperatorEnum.CONTAIN,
  level: 1,
  status: StatusEnum.ENABLED,
  runNextFlag: StatusEnum.ENABLED,
  remark: ''
})

// 可选条件配置（全部用枚举key）
const optionalConditions = [
  { key: ConditionEnum.PLATFORM, label: '订单平台' },
  { key: ConditionEnum.SITE, label: '订单站点' },
  { key: ConditionEnum.ORDER_SOURCE, label: '订单来源' },
  { key: ConditionEnum.COUNTRY, label: '国家' },
  { key: ConditionEnum.PROVINCE, label: '州/省' },
  { key: ConditionEnum.POST_CODE, label: '邮编' },
  { key: ConditionEnum.WAREHOUSE_SKU, label: '仓库SKU' },
  { key: ConditionEnum.PLATFORM_SKU, label: '平台SKU' },
  { key: ConditionEnum.DELIVERY_TYPE, label: '配送方式' },
  { key: ConditionEnum.BUYER_ID, label: '买家ID' },
  { key: ConditionEnum.ORDER_TOTAL_QUANTITY, label: '订单货品总数量' },
  { key: ConditionEnum.SERVICE_LEVEL, label: '服务等级-分类' },
  { key: ConditionEnum.PRIME_ORDER, label: 'Prime Order' },
  { key: ConditionEnum.BUYER_CHOOSE_LOGISTICS_TYPE, label: '买家选择的运输类型' },
  { key: ConditionEnum.WAYFAIR_SPECIFY, label: '指定仓库ID' },
  { key: ConditionEnum.CONTAIN_WI_ORDER, label: '包含WI订单' }
]

// 各条件下拉选项（全部ref，预留接口）
const orderSourceOptions = ref([])
const platformOptions = ref([])
const siteOptions = ref([])
const countryOptions = ref([])
const buyerIdOptions = ref([])
const warehouseSkuOptions = ref([])
const platformSkuOptions = ref([])
const orderTotalQuantity = ref([])
const currencyOptions = ref([])  // 添加币种选项
const deliveryTypeOptions = ref([
  { label: '自提', value: DeliveryTypeEnum.SELF },
  { label: '仓库配送', value: DeliveryTypeEnum.WAREHOUSE }
])
const serviceLevelOptions = ref([])
const primeOrderOptions = ref([
  { label: '是', value: PrimeOrderEnum.YES },
  { label: '否', value: PrimeOrderEnum.NO }
])
const buyerChooseLogisticsTypeOptions = ref([])
const wayfairSpecifyOptions = ref([])
const provinceOptions = ref([])
const postCodeOptions = ref([])
const containWiOrderOptions = ref([
  { label: '包含', value: ContainWiOrderEnum.CONTAIN },
  { label: '不包含', value: ContainWiOrderEnum.NOT_CONTAIN }
])
// 加载状态标记
const optionsLoaded = ref({
  orderSource: false,
  platform: false,
  site: false,
  country: false,
  currency: false,
  warehouse: false,
  logisticsType: false,
  serviceLevel: false,
  buyerChooseLogisticsType: false
})

// 优化：条件下拉选项对象映射
const conditionOptionsMap = {
  [ConditionEnum.ORDER_SOURCE]: orderSourceOptions,
  [ConditionEnum.PLATFORM]: platformOptions,
  [ConditionEnum.SITE]: siteOptions,
  [ConditionEnum.COUNTRY]: countryOptions,
  [ConditionEnum.BUYER_ID]: buyerIdOptions,
  [ConditionEnum.WAREHOUSE_SKU]: warehouseSkuOptions,
  [ConditionEnum.PLATFORM_SKU]: platformSkuOptions,
  [ConditionEnum.DELIVERY_TYPE]: deliveryTypeOptions,
  [ConditionEnum.ORDER_TOTAL_QUANTITY]: orderTotalQuantity,
  [ConditionEnum.SERVICE_LEVEL]: serviceLevelOptions,
  [ConditionEnum.PRIME_ORDER]: primeOrderOptions,
  [ConditionEnum.BUYER_CHOOSE_LOGISTICS_TYPE]: buyerChooseLogisticsTypeOptions,
  [ConditionEnum.WAYFAIR_SPECIFY]: wayfairSpecifyOptions,
  [ConditionEnum.PROVINCE]: provinceOptions,
  [ConditionEnum.POST_CODE]: postCodeOptions,
  [ConditionEnum.CONTAIN_WI_ORDER]: containWiOrderOptions
}

function getConditionOptions(key) {
  const options = conditionOptionsMap[key]?.value || []
  return options
}

// 操作符选项（全部用枚举值）
const operators = [
  { label: '包含', value: OperatorEnum.CONTAIN },
  { label: '不包含', value: OperatorEnum.NOT_CONTAIN }
]
const warehouseSkuOperators = [
  { label: '包含', value: OperatorEnum.CONTAIN },
  { label: '不包含', value: OperatorEnum.NOT_CONTAIN },
  { label: '前缀是', value: OperatorEnum.PREFIX },
  { label: '前缀不是', value: OperatorEnum.NOT_PREFIX },
  { label: '后缀是', value: OperatorEnum.SUFFIX },
  { label: '后缀不是', value: OperatorEnum.NOT_SUFFIX }
]
const orderTotalQuantityOperators = [
  { label: '等于', value: OperatorEnum.EQUAL },
  { label: '不等于', value: OperatorEnum.NOT_EQUAL },
  { label: '小于', value: OperatorEnum.LESS_THAN },
  { label: '大于', value: OperatorEnum.GREATER_THAN },
  { label: '小于等于', value: OperatorEnum.LESS_THAN_EQUAL },
  { label: '大于等于', value: OperatorEnum.GREATER_THAN_EQUAL },
  { label: '介于', value: OperatorEnum.BETWEEN },
  { label: '不介于', value: OperatorEnum.NOT_BETWEEN }
]

// 优化：操作符下拉选项对象映射
const operatorOptionsMap = {
  [ConditionEnum.WAREHOUSE_SKU]: warehouseSkuOperators,
  [ConditionEnum.PLATFORM_SKU]: warehouseSkuOperators,
  [ConditionEnum.ORDER_TOTAL_QUANTITY]: orderTotalQuantityOperators,
  [ConditionEnum.BUYER_ID]: operators
}
function getOperatorOptions(key) {
  return operatorOptionsMap[key] || operators
}

// 按需加载选项数据
async function loadOptionsForCondition(key) {
  switch (key) {
    case ConditionEnum.ORDER_SOURCE:
      if (!optionsLoaded.value.orderSource) {
        await fetchOrderSourceOptions()
        optionsLoaded.value.orderSource = true
      }
      break
    case ConditionEnum.PLATFORM:
      if (!optionsLoaded.value.platform) {
        await fetchPlatformOptions()
        optionsLoaded.value.platform = true
      }
      break
    case ConditionEnum.SITE:
      if (!optionsLoaded.value.site) {
        await fetchSiteOptions()
        optionsLoaded.value.site = true
      }
      break
    case ConditionEnum.COUNTRY:
      if (!optionsLoaded.value.country) {
        await fetchCountryOptions()
        optionsLoaded.value.country = true
      }
      break
    case ConditionEnum.SERVICE_LEVEL:
      if (!optionsLoaded.value.serviceLevel) {
        await fetchServiceLevelOptions()
        optionsLoaded.value.serviceLevel = true
      }
      break
    case ConditionEnum.BUYER_CHOOSE_LOGISTICS_TYPE:
      if (!optionsLoaded.value.buyerChooseLogisticsType) {
        await fetchBuyerChooseLogisticsTypeOptions()
        optionsLoaded.value.buyerChooseLogisticsType = true
      }
      break
  }
}

// 动态已选条件，结构为[{key, label, operator, value}]
const selectedConditions = ref([])

// 预留接口数据源（动作区）
const warehouseOptions = ref([])
const logisticsTypeOptions = ref([]) // 确保初始化为空数组
const isLogisticsTypeLoading = ref(false)


// 添加规则名称验证
const nameRules = [
  { required: true, message: '请输入规则名称', trigger: 'blur' },
  { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
]

// 优化：addSelectedCondition
async function addSelectedCondition(item) {
  if (!selectedConditions.value.some(cond => cond.key === item.key)) {
    if (item.key === ConditionEnum.ORDER_TOTAL_QUANTITY) {
      selectedConditions.value.push({ key: item.key, label: item.label, operator: OperatorEnum.EQUAL, value: '', qtyMin: '', qtyMax: '' })
    } else if (item.key === ConditionEnum.DELIVERY_TYPE) {
      selectedConditions.value.push({ key: item.key, label: item.label, value: DeliveryTypeEnum.SELF })
    } else if (item.key === ConditionEnum.PRIME_ORDER) {
      selectedConditions.value.push({ key: item.key, label: item.label, value: PrimeOrderEnum.YES })
    } else if (item.key === ConditionEnum.CONTAIN_WI_ORDER) {
      selectedConditions.value.push({ key: item.key, label: item.label, value: ContainWiOrderEnum.CONTAIN })
    } else {
      selectedConditions.value.push({ key: item.key, label: item.label, operator: OperatorEnum.CONTAIN, value: '' })
      // 按需加载选项数据
      await loadOptionsForCondition(item.key)
    }
  }
}
function removeSelectedCondition(key) {
  selectedConditions.value = selectedConditions.value.filter(cond => cond.key !== key)
}

// 获取运输方式列表
async function fetchLogisticsTypeOptions() {
  isLogisticsTypeLoading.value = true
  try {
    const res = await orderRuleApi.getLogisticsTypeList()
    if (res.code === '201' && res.data) {
      // 确保返回的数据是数组，并过滤掉null值
      const rawData = Array.isArray(res.data) ? res.data : []
      logisticsTypeOptions.value = rawData.filter(item =>
          item &&
          item.logisticsId !== undefined &&
          item.logisticsId !== null &&
        item.logisticsId !== '' &&
        item.logisticsName
      )
    } else {
      // 如果接口返回错误，设置为空数组
      logisticsTypeOptions.value = []
    }
  } catch (error) {
    console.error('获取运输方式列表失败:', error)
    // 发生错误时设置为空数组
    logisticsTypeOptions.value = []
  } finally {
    isLogisticsTypeLoading.value = false
  }
}

// 处理运输方式下拉框打开
async function handleLogisticsTypeFocus() {
  try {
    // 获取所有运输方式
    await fetchLogisticsTypeOptions()
  } catch (error) {
    console.error('获取运输方式失败:', error)
    // 确保即使出错也有空数组
    logisticsTypeOptions.value = []
  }
}

// 获取订单来源列表
async function fetchOrderSourceOptions() {
  try {
    const res = await orderRuleApi.getOrderSourceList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      orderSourceOptions.value = rawData.filter(item => item && item.id)
    } else {
      orderSourceOptions.value = []
    }
  } catch (error) {
    console.error('获取订单来源列表失败:', error)
    orderSourceOptions.value = []
  }
}

// 获取平台列表
async function fetchPlatformOptions() {
  try {
    const res = await orderRuleApi.getPlatformList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      platformOptions.value = rawData.filter(item => item && item.id)
    } else {
      platformOptions.value = []
    }
  } catch (error) {
    console.error('获取平台列表失败:', error)
    platformOptions.value = []
  }
}

// 获取站点列表
async function fetchSiteOptions() {
  try {
    const res = await orderRuleApi.getSiteList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      siteOptions.value = rawData.filter(item => item && item.id)
    } else {
      siteOptions.value = []
    }
  } catch (error) {
    console.error('获取站点列表失败:', error)
    siteOptions.value = []
  }
}

// 获取国家列表
async function fetchCountryOptions() {
  try {
    const res = await orderRuleApi.getCountryList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      countryOptions.value = rawData.filter(item => item && item.id)
    } else {
      countryOptions.value = []
    }
  } catch (error) {
    console.error('获取国家列表失败:', error)
    countryOptions.value = []
  }
}

// 获取仓库列表
async function fetchWarehouseOptions() {
  try {
    const res = await orderRuleApi.getWarehouseList()
    // console.log('仓库数据响应:', res)
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      warehouseOptions.value = rawData.filter(item => item && item.warehouseId)
      // console.log('设置仓库选项:', warehouseOptions.value)
    } else {
      warehouseOptions.value = []
      console.log('仓库接口返回错误:', res)
    }
  } catch (error) {
    console.error('获取仓库列表失败:', error)
    warehouseOptions.value = []
  }
}

// 获取币种列表
async function fetchCurrencyOptions() {
  try {
    const res = await orderRuleApi.getCurrencyList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      currencyOptions.value = rawData.filter(item => item && item.code)
    } else {
      currencyOptions.value = []
    }
  } catch (error) {
    console.error('获取币种列表失败:', error)
    currencyOptions.value = []
  }
}

// 获取服务等级列表(预留接口)
async function fetchServiceLevelOptions() {
  try {
    const res = await orderRuleApi.getServiceLevelList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      serviceLevelOptions.value = rawData.filter(item => item && item.id)
    } else {
      serviceLevelOptions.value = []
    }
  } catch (error) {
    console.error('获取服务等级列表失败:', error)
    serviceLevelOptions.value = []
  }
}

// 获取买家选择的运输方式类型列表(预留接口)
async function fetchBuyerChooseLogisticsTypeOptions() {
  try {
    const res = await orderRuleApi.getBuyerChooseLogisticsTypeList()
    if (res.code === '201') {
      const rawData = Array.isArray(res.data) ? res.data : []
      buyerChooseLogisticsTypeOptions.value = rawData.filter(item => item && item.id)
    } else {
      buyerChooseLogisticsTypeOptions.value = []
    }
  } catch (error) {
    console.error('获取买家选择的运输方式类型列表失败:', error)
    buyerChooseLogisticsTypeOptions.value = []
  }
}

// 获取详情数据
async function fetchRuleDetail(id) {
  try {
    const res = await orderRuleApi.getSplitWarehouseRuleDetail({ id })
    if (res.code === '201' && res.data) {
      const detail = res.data

      // 填充表单数据
      form.name = detail.name || ''
      form.method = detail.method || ''
      form.threshold = detail.threshold || ''
      form.currencyType = detail.currencyType || ''
      form.currency = detail.currency || ''
      form.priority = detail.priority || ''
      form.level = detail.level || 1
      form.status = detail.status !== undefined ? detail.status : StatusEnum.ENABLED
      form.runNextFlag = detail.runNextFlag !== undefined ? detail.runNextFlag : StatusEnum.ENABLED
      form.remark = detail.remark || ''

      // 等待选项数据加载完成后再设置选中值
      await Promise.all([
        fetchOrderSourceOptions(),
        fetchPlatformOptions(),
        fetchSiteOptions(),
        fetchCountryOptions(),
        fetchWarehouseOptions(),
        fetchLogisticsTypeOptions(),
        fetchCurrencyOptions(),
        fetchServiceLevelOptions(),
        fetchBuyerChooseLogisticsTypeOptions()
      ])

      // 标记所有选项已加载
      optionsLoaded.value = {
        orderSource: true,
        platform: true,
        site: true,
        country: true,
        currency: true,
        warehouse: true,
        logisticsType: true,
        serviceLevel: true,
        buyerChooseLogisticsType: true
      }

      // 提取仓库和运输方式条件（从conditionsAction中获取）
      const warehouseCondition = detail.conditionsAction?.find(cond => cond.key === 'WAREHOUSE')
      const logisticsCondition = detail.conditionsAction?.find(cond => cond.key === 'LOGISTICS_TYPE')

      // 设置仓库和物流方式的选中值
      if (warehouseCondition && warehouseCondition.warehouseValueList) {
        form.warehouse = warehouseCondition.warehouseValueList.map(item => item.warehouseId) || []
        form.warehouseOperator = warehouseCondition.operator || OperatorEnum.CONTAIN
      } else {
        form.warehouse = detail.warehouseList?.map(item => item.warehouseId) || []
        form.warehouseOperator = OperatorEnum.CONTAIN
      }

      if (logisticsCondition && logisticsCondition.logisticsTypeValueList) {
        form.logisticsType = logisticsCondition.logisticsTypeValueList.map(item => item.logisticsId) || []
        form.logisticsOperator = logisticsCondition.operator || OperatorEnum.CONTAIN
      } else {
        form.logisticsType = detail.logisticsList?.map(item => item.logisticsId) || []
        form.logisticsOperator = OperatorEnum.CONTAIN
      }

      // 填充条件数据（过滤掉仓库和运输方式条件）
      selectedConditions.value = (detail.conditions || []).filter(cond =>
        cond.key !== 'WAREHOUSE' && cond.key !== 'LOGISTICS_TYPE'
      ).map(cond => {
        const condition = {
          key: cond.key,
          label: cond.label || '',
          operator: cond.operator || OperatorEnum.CONTAIN
        }

        // 处理不同类型的值
        if (cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
          condition.qtyMin = cond.qtyMin || ''
          condition.qtyMax = cond.qtyMax || ''
        } else if (cond.key === ConditionEnum.DELIVERY_TYPE) {
          condition.value = cond.value || DeliveryTypeEnum.SELF
        } else if (cond.key === ConditionEnum.PRIME_ORDER) {
          condition.value = cond.value || PrimeOrderEnum.YES
        } else if (cond.key === ConditionEnum.CONTAIN_WI_ORDER) {
          condition.value = cond.value || ContainWiOrderEnum.CONTAIN
        } else if (cond.key === ConditionEnum.BUYER_ID || cond.key === ConditionEnum.WAREHOUSE_SKU
        || cond.key === ConditionEnum.PLATFORM_SKU || cond.key === ConditionEnum.WAYFAIR_SPECIFY
        || cond.key === ConditionEnum.PROVINCE || cond.key === ConditionEnum.POST_CODE) {
          condition.value = cond.value || ''
        } else if (Array.isArray(cond.valueList)) {
          // 回显时过滤掉IE_HRN/UK_HRN/UK_SHEIN/EU_SHEIN/UK_SHEIN_HK/EU_SHEIN_HK，只显示用户实际选择的条件
          let filteredValueList = cond.valueList
          if (cond.key === ConditionEnum.PLATFORM) {
            filteredValueList = cond.valueList.filter(item => item.code !== 'IE_HRN' && item.code !== 'UK_HRN' &&
                !item.code.includes('_SHEIN'))
          }
          condition.value = filteredValueList.map(item => item.id) || []
        } else {
          condition.value = cond.value || ''
        }

        return condition
      })
    }
  } catch (error) {
    console.error('获取规则详情失败:', error)
    ElMessage.error('获取规则详情失败')
  }
}

onMounted(async () => {
  const id = route.query.id
  const isPreloaded = route.query.preloaded === 'true'

  if (id) {
    if (isPreloaded) {
      // 使用预加载的数据
      try {
        const preloadDataStr = sessionStorage.getItem('splitWarehouseRulePreloadData')
        if (preloadDataStr) {
          const preloadData = JSON.parse(preloadDataStr)

          // 设置选项数据
          orderSourceOptions.value = preloadData.orderSources || []
          platformOptions.value = preloadData.platforms || []
          siteOptions.value = preloadData.sites || []
          countryOptions.value = preloadData.countries || []
          warehouseOptions.value = preloadData.warehouses || []
          logisticsTypeOptions.value = preloadData.logisticsTypes || []
          currencyOptions.value = preloadData.currencies || []
          serviceLevelOptions.value = preloadData.serviceLevels || []
          buyerChooseLogisticsTypeOptions.value = preloadData.buyerChooseLogisticsTypes || []

          // 标记所有选项已加载
          optionsLoaded.value = {
            orderSource: true,
            platform: true,
            site: true,
            country: true,
            currency: true,
            warehouse: true,
            logisticsType: true,
            serviceLevel: true,
            buyerChooseLogisticsType: true
          }

          // 使用预加载的详情数据
          const detail = preloadData.detail

          // 提取仓库和运输方式条件（从conditionsAction中获取）
          const warehouseCondition = detail.conditionsAction?.find(cond => cond.key === 'WAREHOUSE')
          const logisticsCondition = detail.conditionsAction?.find(cond => cond.key === 'LOGISTICS_TYPE')

          // 填充表单数据
          form.name = detail.name || ''
          form.method = detail.method || ''
          form.threshold = detail.threshold || ''
          form.currencyType = detail.currencyType || ''
          form.currency = detail.currency || ''
          form.priority = detail.priority || ''

          // 设置仓库和物流方式的选中值
          if (warehouseCondition && warehouseCondition.warehouseValueList) {
            form.warehouse = warehouseCondition.warehouseValueList.map(item => item.warehouseId) || []
            form.warehouseOperator = warehouseCondition.operator || OperatorEnum.CONTAIN
          } else {
            form.warehouse = detail.warehouseList?.map(item => item.warehouseId) || []
            form.warehouseOperator = OperatorEnum.CONTAIN
          }

          if (logisticsCondition && logisticsCondition.logisticsTypeValueList) {
            form.logisticsType = logisticsCondition.logisticsTypeValueList.map(item => item.logisticsId) || []
            form.logisticsOperator = logisticsCondition.operator || OperatorEnum.CONTAIN
          } else {
            form.logisticsType = detail.logisticsList?.map(item => item.logisticsId) || []
            form.logisticsOperator = OperatorEnum.CONTAIN
          }

          form.level = detail.level || 1
          form.status = detail.status !== undefined ? detail.status : StatusEnum.ENABLED
          form.runNextFlag = detail.runNextFlag !== undefined ? detail.runNextFlag : StatusEnum.ENABLED
          form.remark = detail.remark || ''

          // 填充条件数据（过滤掉仓库和运输方式条件）
          selectedConditions.value = (detail.conditions || []).filter(cond =>
            cond.key !== 'WAREHOUSE' && cond.key !== 'LOGISTICS_TYPE'
          ).map(cond => {
            const condition = {
              key: cond.key,
              label: cond.label || '',
              operator: cond.operator || OperatorEnum.CONTAIN
            }

            // 处理不同类型的值
            if (cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
              condition.qtyMin = cond.qtyMin || ''
              condition.qtyMax = cond.qtyMax || ''
            } else if (cond.key === ConditionEnum.DELIVERY_TYPE) {
              condition.value = cond.value || DeliveryTypeEnum.SELF
            } else if (cond.key === ConditionEnum.PRIME_ORDER) {
              condition.value = cond.value || PrimeOrderEnum.YES
            }else if (cond.key === ConditionEnum.CONTAIN_WI_ORDER) {
              condition.value = cond.value || ContainWiOrderEnum.CONTAIN
            } else if (cond.key === ConditionEnum.BUYER_ID || cond.key === ConditionEnum.WAREHOUSE_SKU
            || cond.key === ConditionEnum.PLATFORM_SKU || cond.key === ConditionEnum.WAYFAIR_SPECIFY) {
              condition.value = cond.value || ''
            } else if (Array.isArray(cond.valueList)) {
              // 回显时过滤掉IE_HRN/UK_HRN/UK_SHEIN/EU_SHEIN/UK_SHEIN_HK/EU_SHEIN_HK，只显示用户实际选择的条件
              let filteredValueList = cond.valueList
              if (cond.key === ConditionEnum.PLATFORM) {
                filteredValueList = cond.valueList.filter(item => item.code !== 'IE_HRN' && item.code !== 'UK_HRN' &&
                    !item.code.includes('_SHEIN'))
              }
              condition.value = filteredValueList.map(item => item.id) || []
            } else {
              condition.value = cond.value || ''
            }

            return condition
          })

          // 清除sessionStorage中的数据
          sessionStorage.removeItem('splitWarehouseRulePreloadData')
        } else {
          // 没有预加载数据，回退到原来的方式
          await fetchRuleDetail(id)
        }
      } catch (error) {
        console.error('使用预加载数据失败:', error)
        // 回退到原来的方式
        await fetchRuleDetail(id)
      }
    } else {
      // 编辑模式：先获取详情数据
      await fetchRuleDetail(id)
    }
  } else {
    // 新增模式：只加载设定动作区必需的基础数据
    await Promise.all([
      fetchWarehouseOptions(),
      fetchLogisticsTypeOptions(),
      fetchCurrencyOptions()
    ])
    // 标记基础数据已加载
    optionsLoaded.value.warehouse = true
    optionsLoaded.value.logisticsType = true
    optionsLoaded.value.currency = true
  }
})

function onSave() {
  // 组装条件
  // 新增：已选条件必填校验
  for (const cond of selectedConditions.value) {
    // 区间条件
    if ((cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      if (cond.qtyMin === '' || cond.qtyMax === '' || cond.qtyMin === undefined || cond.qtyMax === undefined) {
        ElMessage.error(`请填写"${cond.label}"的区间最小值和最大值`)
        return
      }
    } else {
      // 普通条件
      if (Array.isArray(cond.value)) {
        if (cond.value.length === 0) {
          ElMessage.error(`请填写/选择"${cond.label}"的内容`)
          return
        }
      } else {
        if (cond.value === '' || cond.value === undefined || cond.value === null) {
          ElMessage.error(`请填写/选择"${cond.label}"的内容`)
          return
        }
      }
    }
  }

  // 组装条件
  const conditions = selectedConditions.value.map(cond => {
    console.log('处理条件:', cond)
    // 订单货品总数量区间
    if (cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        qtyMin: cond.qtyMin,
        qtyMax: cond.qtyMax
      }
    }
    // 配送方式特殊处理
    if (cond.key === ConditionEnum.DELIVERY_TYPE || cond.key === ConditionEnum.PRIME_ORDER || cond.key === ConditionEnum.CONTAIN_WI_ORDER) {
      return {
        key: cond.key,
        label: cond.label,
        value: cond.value
      }
    }
    // 多选下拉
    if (Array.isArray(cond.value)) {
      let valueList = []

      // 买家ID/仓库SKU/平台SKU/指定仓库ID/州/省/邮编特殊处理：处理输入的文本
      if (cond.key === ConditionEnum.BUYER_ID || cond.key === ConditionEnum.WAREHOUSE_SKU
      || cond.key === ConditionEnum.PLATFORM_SKU || cond.key === ConditionEnum.WAYFAIR_SPECIFY
      || cond.key === ConditionEnum.PROVINCE || cond.key === ConditionEnum.POST_CODE) {
        return {
          key: cond.key,
          label: cond.label,
          operator: cond.operator,
          value: cond.value.replace(/，/g, ',')
        }
      } else {
        // 其他条件：从选项中查找完整对象
        valueList = cond.value.map(item => {
          const option = getConditionOptions(cond.key).find(opt => opt && opt.id === item)
          return {
            id: option?.id,
            name: option?.name,
            code: option?.code
          }
        }).filter(item => item.id && item.name)
      }

      // 特殊处理
      if (cond.key === ConditionEnum.PLATFORM) {
        // 当订单平台选择AU_HRN时，自动添加IE_HRN/UK_HRN
        const auHrnExists = valueList.some(item => item.code === 'AU_HRN')
        if(auHrnExists){
          const ukHrnExists = valueList.some(item => item.code === 'UK_HRN')
          if (!ukHrnExists) {
            valueList.push({
            id: "999",
            name: "HRN",
            code: "UK_HRN"
          })
          }
          const ieHrnExists = valueList.some(item => item.code === 'IE_HRN')
          if (!ieHrnExists) {
            valueList.push({
            id: "998",
            name: "HRN",
            code: "IE_HRN"
          })
          }
        }

        // 当订单平台选择SHEIN时，自动添加UK_SHEIN/EU_SHEIN/AU_SHEIN/EU_SHEIN_HK/UK_SHEIN_HK
        const sheinExists = valueList.some(item => item.code === 'SHEIN')
        if(sheinExists){
          const ukSheinExists = valueList.some(item => item.code === 'UK_SHEIN')
          if (!ukSheinExists) {
            valueList.push({
            id: "997",
            name: "SHEIN",
            code: "UK_SHEIN"
          })
          }
          const euSheinExists = valueList.some(item => item.code === 'EU_SHEIN')
          if (!euSheinExists) {
            valueList.push({
            id: "996",
            name: "SHEIN",
            code: "EU_SHEIN"
          })
          }
          const auSheinExists = valueList.some(item => item.code === 'AU_SHEIN')
          if (!auSheinExists) {
            valueList.push({
              id: "995",
              name: "SHEIN",
              code: "AU_SHEIN"
            })
          }
          const euSheinHKExists = valueList.some(item => item.code === 'EU_SHEIN_HK')
          if (!euSheinHKExists) {
            valueList.push({
              id: "994",
              name: "SHEIN",
              code: "EU_SHEIN_HK"
            })
          }
          const ukSheinHKExists = valueList.some(item => item.code === 'UK_SHEIN_HK')
          if (!ukSheinHKExists) {
            valueList.push({
              id: "993",
              name: "SHEIN",
              code: "UK_SHEIN_HK"
            })
          }
          const euSheinHKSelfExists = valueList.some(item => item.code === 'EU_SHEIN_HK_SELF')
          if (!euSheinHKSelfExists) {
            valueList.push({
              id: "992",
              name: "SHEIN",
              code: "EU_SHEIN_HK_SELF"
            })
          }
          const ukSheinHKSelfExists = valueList.some(item => item.code === 'UK_SHEIN_HK_SELF')
          if (!ukSheinHKSelfExists) {
            valueList.push({
              id: "991",
              name: "SHEIN",
              code: "UK_SHEIN_HK_SELF"
            })
          }
        }
      }

      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        valueList
      }
    }
    // 单输入框
    return {
      key: cond.key,
      label: cond.label,
      operator: cond.operator,
      // 如果input框中存在中文逗号，则将中文逗号替换为英文逗号
      value: cond.value.replace(/，/g, ',')
    }
  })

  // 组装仓库和运输方式条件
  const warehouseCondition = {
    key: "WAREHOUSE",
    label: "仓库",
    operator: form.warehouseOperator,
    warehouseValueList: form.warehouse.map(item => {
      // 从选项中查找完整对象
      const option = warehouseOptions.value.find(opt => opt && opt.warehouseId === item)
      return {
        warehouseCode: option?.warehouseId,
        warehouseId: option?.warehouseId,
        warehouseName: option?.warehouseName,
        warehouse: option?.warehouse
      }
    }).filter(item => item.warehouseId && item.warehouseName)
  }

  const logisticsCondition = {
    key: "LOGISTICS_TYPE",
    label: "运输方式",
    operator: form.logisticsOperator,
    logisticsTypeValueList: form.logisticsType.map(item => {
      // 从选项中查找完整对象
      const option = logisticsTypeOptions.value.find(opt => opt && opt.logisticsId === item)
      return {
        logisticsCode: option?.logisticsId,
        logisticsId: option?.logisticsId,
        logisticsName: option?.logisticsName,
        shoppingCode: option?.shoppingCode
      }
    }).filter(item => item.logisticsId && item.logisticsName)
  }

  // 将仓库和运输方式条件添加到conditionsAction数组中
  const conditionsAction = []

  // 如果有选择仓库，添加仓库条件
  if (form.warehouse.length > 0) {
    conditionsAction.push(warehouseCondition)
  }

  // 如果有选择运输方式，添加运输方式条件
  if (form.logisticsType.length > 0) {
    conditionsAction.push(logisticsCondition)
  }

  // 组装最终数据
  const data = {
    ruleType: RuleTypeEnum.AUTO_SPLIT,
    name: form.name,
    method: form.method,
    threshold: form.threshold,
    currencyType: form.currencyType,
    currency: form.currency,
    priority: form.priority,
    level: form.level,
    runNextFlag: form.runNextFlag,
    status: form.status,
    remark: form.remark,
    conditions: conditions,
    conditionsAction: conditionsAction
  }

  const id = route.query.id
  if (id) {
    data.id = id
  }

  orderRuleApi.editSplitWarehouseRule(data).then(res => {
    // console.log('自动分仓请求数据:', JSON.stringify(data))
    // 可选条件不能为空
    if (selectedConditions.value.length === 0) {
      ElMessage({
        type: 'error',
        message: '请至少选择一个条件',
        duration: 2000
      })
      return;
    }
    if (form.name == '') {
      ElMessage({
        type: 'error',
        message: '请输入规则名称',
        duration: 2000
      })
      return;
    }
    if (form.method == '') {
      ElMessage({
        type: 'error',
        message: '请选择取价依据',
        duration: 2000
      })
      return;
    }
    if (res && res.code === '201') {
      ElMessage({
        type: 'success',
        message: '保存成功',
        duration: 2000,
        onClose: () => {
          router.back();
        }
      })
    } else {
      ElMessage({
        type: 'error',
        message: res?.msg || '保存失败',
        duration: 2000
      })
    }
  })
}
</script>

<style scoped>
.split-warehouse-page {
  padding: 24px;
  background: #fff;
  min-height: 100vh;
}
.page-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 24px;
}
.split-warehouse-container {
  display: flex;
  gap: 32px;
}
.condition-section {
  flex: 1.2;
  display: flex;
  gap: 16px;
}
.optional-conditions {
  flex: 1;
  background: #f7f8fa;
  padding: 16px;
  border-radius: 6px;
  max-width: 25%;
  overflow-y: auto;
  text-align: left;
}
.selected-conditions {
  flex: 1;
  background: #f7f8fa;
  padding: 16px;
  border-radius: 6px;
  overflow-y: auto;
  text-align: left;
}
.condition-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.condition-tags.column {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-top: 15px;
}
.action-section {
  flex: 1.5;
  background: #fff;
  padding: 16px;
  border-radius: 6px;
  box-shadow: 0 2px 8px #f0f1f2;
}
.action-form {
  font-weight: bold;
  margin-top: 15px;
}
.footer-btns {
  margin-top: 32px;
  text-align: center;
}
.selected-condition-item {
  display: flex;
  margin-top: 10px;
}
.remove-btn {
  color: #f56c6c;
  cursor: pointer;
  margin-left: auto;
  font-size: 14px;
  /* padding: 0 8px; */
  transition: color 0.2s;
}
.remove-btn:hover {
  color: #c0392b;
  text-decoration: underline;
}
.action-section-save {
  position: relative;
}
.action-save-btn {
  display: none;
}
.action-save-btn-bottom {
  width: 100%;
  display: flex;
  justify-content: center;
  margin: 32px 0 0 0;
}
.long-btn {
  min-width: 220px;
  height: 42px;
  font-size: 16px;
  border-radius: 24px;
}

.condition-form{
  font-weight: bold;
}

/* 添加下拉框样式 */
:deep(.el-select) {
  width: 100%;
}
:deep(.el-select__tags) {
  flex-wrap: wrap;
  max-height: none;
  margin-top: 0;
}
:deep(.el-select__tags .el-tag) {
  margin: 2px 4px 2px 0;
}
:deep(.el-select .el-input__wrapper) {
  padding: 0 8px;
}
:deep(.el-select .el-input__inner) {
  height: auto;
  min-height: 32px;
}
:deep(.el-form-item__content) {
  display: flex;
  align-items: flex-start;
}
:deep(.el-select-dropdown__item) {
  height: auto;
  line-height: 1.5;
  padding: 3px 12px;
}

/* 暂无数据选项样式 */
:deep(.el-select-dropdown__item.is-disabled) {
  color: #c0c4cc;
  font-style: italic;
  text-align: center;
}
</style>
