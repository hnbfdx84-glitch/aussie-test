<template>
  <div class="split-warehouse-page">
    <h2 class="page-title">订单审核规则</h2>
    <div class="split-warehouse-container">
      <!-- 条件选择区 -->
      <div class="condition-section">
        <div class="optional-conditions">
          <h3>可选条件</h3>
          <div class="condition-tags column">
            <el-tag v-for="item in optionalConditions" :key="item.key" class="condition-tag"
              @click="addSelectedCondition(item)"
              :type="selectedConditions.some(cond => cond.key === item.key) ? 'success' : ''"
              style="cursor:pointer; margin-bottom: 10px;">
              {{ item.label }}
            </el-tag>
          </div>
        </div>
        <div class="selected-conditions">
          <h3>已选条件</h3>
          <el-form :model="form" label-width="160px" class="condition-form">
            <!-- 动态展示已选条件 -->
            <el-form-item v-for="(cond, idx) in selectedConditions" :key="cond.key" :label="cond.label"
              class="selected-condition-item">

              <!-- 有无买家留言、有无电话号码、有无邮箱、有无门牌号、有无公司名、有无同买家同时间下单特殊处理 -->
              <el-radio-group v-if="cond.key === ConditionEnum.BUYER_MESSAGE
                || cond.key === ConditionEnum.EXIST_PHONE
                || cond.key === ConditionEnum.EXIST_HOUSE_NUMBER
                || cond.key === ConditionEnum.EXIST_COMPANY_NAME
                || cond.key === ConditionEnum.EXIST_EMAIL
                || cond.key === ConditionEnum.EXIST_SAME_BUYER_SAME_TIME"
                v-model="cond.value" style="margin-right: 8px;">
                <el-radio v-for="option in existOptions" :key="option.id" :label="option.id">{{ option.name
                }}</el-radio>
              </el-radio-group>

              <!-- 包含WI订单特殊处理 -->
              <el-radio-group v-if="cond.key === ConditionEnum.CONTAIN_WI_ORDER"
                v-model="cond.value" style="margin-right: 8px;">
                <el-radio v-for="option in containWiOrderOptions" :key="option.id" :label="option.id">{{ option.name
                }}</el-radio>
              </el-radio-group>

              <!-- 操作符选择 -->
              <el-select v-if="cond.key !== ConditionEnum.BUYER_MESSAGE
                && cond.key !== ConditionEnum.EXIST_PHONE
                && cond.key !== ConditionEnum.EXIST_HOUSE_NUMBER
                && cond.key !== ConditionEnum.EXIST_COMPANY_NAME
                && cond.key !== ConditionEnum.CONTAIN_WI_ORDER
                && cond.key !== ConditionEnum.EXIST_EMAIL
                && cond.key !== ConditionEnum.EXIST_SAME_BUYER_SAME_TIME"
                v-model="cond.operator"
                style="width: 95px; margin-right: 8px;" filterable>
                <el-option v-for="op in getOperatorOptions(cond.key)" :key="op.value" :label="op.label"
                  :value="op.value" />
              </el-select>

              <!-- 订单货品总数量特殊处理 -->
              <template v-if="cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小值" style="width: 110px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大值" style="width: 110px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入数量" style="width: 65%;" type="number" />
                </template>
              </template>

              <!-- 地址1、地址2、地址(1+2)、姓名、州/省、门牌号字符长度范围 -->
              <template v-else-if="cond.key === ConditionEnum.ADDRESS1_LENGTH
                || cond.key === ConditionEnum.ADDRESS2_LENGTH
                || cond.key === ConditionEnum.INTACT_ADDRESS_LENGTH
                || cond.key === ConditionEnum.NAME_LENGTH
                || cond.key === ConditionEnum.PROVINCE_LENGTH
                || cond.key === ConditionEnum.HOUSE_NUMBER_LENGTH">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小长度" style="width: 110px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大长度" style="width: 110px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入长度" style="width: 65%;" type="number" />
                </template>
              </template>

              <!-- 订单金额范围 -->
              <template v-else-if="cond.key === ConditionEnum.ORDER_AMOUNT">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小金额" style="width: 110px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大金额" style="width: 110px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入金额" style="width: 65%;" type="number" />
                </template>
              </template>

              <!-- 订单运费范围 -->
              <template v-else-if="cond.key === ConditionEnum.FREIGHT_AMOUNT">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小运费" style="width: 110px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大运费" style="width: 110px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入运费" style="width: 65%;" type="number" />
                </template>
              </template>

              <!-- 订单试算运费占比 -->
              <template v-else-if="cond.key === ConditionEnum.FREIGHT_PERCENT">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小占比" style="width: 110px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大占比" style="width: 110px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入占比" style="width: 60%;" type="number" />
                </template>
                <span style="margin-left: 8px; color: #606266;">%</span>
              </template>

              <!-- 仓库SKU可售库存 -->
              <template v-else-if="cond.key === ConditionEnum.INVENTORY_QUANTITY">
                <template v-if="cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN">
                  <el-input v-model="cond.qtyMin" placeholder="最小可售库存" style="width: 110px;" type="number" />
                  <span style="margin: 0 4px;">~</span>
                  <el-input v-model="cond.qtyMax" placeholder="最大可售库存" style="width: 110px;" type="number" />
                </template>
                <template v-else>
                  <el-input v-model="cond.value" placeholder="请输入可售库存" style="width: 65%;" type="number" />
                </template>
              </template>

              <!-- 仓库SKU/平台SKU特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.WAREHOUSE_SKU || cond.key === ConditionEnum.PLATFORM_SKU">
                <el-input v-model="cond.value" type="textarea" :rows="5" placeholder="多个请使用换行或空格或逗号分隔"
                  style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 零库存预售特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.PRESALE_WAREHOUSE_SKU">
                <el-input v-model="cond.value" type="textarea" :rows="5" placeholder="多个预售SKU请使用换行或空格或逗号分隔"
                  style="width: 65%; margin-right: 8px;" />
              </template>

             <!-- 州/省、电话号码格式、跟踪号格式 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.PROVINCE || cond.key === ConditionEnum.PHONE_FORMAT || cond.key === ConditionEnum.TRACKING_NUMBER_FORMAT">
                <el-input v-model="cond.value" type="textarea" :rows="3"
                  placeholder="多个请使用换行或空格或逗号分隔" show-word-limit
                  style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 邮编 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.POST_CODE">
                <el-input v-model="cond.value" type="textarea" :rows="5"
                  placeholder="多个请使用换行或逗号分隔,邮编区间使用~连接,如10000~10002" show-word-limit
                  style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 特殊日期 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.SPECIAL_DATES">
                <el-input v-model="cond.value" type="textarea" :rows="3"
                  placeholder="多个请使用换行或逗号分隔,如01-01,12-25" show-word-limit
                  style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 工作日时间区间 特殊处理 -->
              <template v-else-if="cond.key === ConditionEnum.TIME_INTERVAL">
                <el-input v-model="cond.value" type="textarea" :rows="3"
                  placeholder="多个请使用换行或逗号分隔,工作日时间区间使用~连接,如08:00~15:00" show-word-limit
                  style="width: 65%; margin-right: 8px;" />
              </template>

              <!-- 其他下拉选择条件 -->
              <el-select v-else-if="cond.key !== ConditionEnum.BUYER_MESSAGE
                && cond.key !== ConditionEnum.EXIST_PHONE
                && cond.key !== ConditionEnum.EXIST_HOUSE_NUMBER
                && cond.key !== ConditionEnum.EXIST_COMPANY_NAME
                && cond.key !== ConditionEnum.CONTAIN_WI_ORDER
                && cond.key !== ConditionEnum.EXIST_EMAIL
                && cond.key !== ConditionEnum.EXIST_SAME_BUYER_SAME_TIME"
                v-model="cond.value" :placeholder="cond.label"
                style="width: 65%; margin-right: 8px;" multiple filterable
                @focus="cond.key === ConditionEnum.LOGISTICS_TYPE ? handleLogisticsTypeFocus() : null">
                <el-option v-for="option in getConditionOptions(cond.key)" :key="option.id" :label="option.name"
                  :value="option.id"
                  v-show="option && option.id !== undefined && option.id !== null && option.id !== ''" />
                <el-option v-if="getConditionOptions(cond.key).length === 0" label="暂无数据" value="" disabled />
              </el-select>
              <span class="remove-btn" @click="removeSelectedCondition(cond.key)">移除</span>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- 审核规则设定动作区 -->
      <div class="action-section action-section-save">
        <h3>设定动作</h3>
        <el-form :model="form" label-width="100px" class="action-form">
          <el-form-item label="规则名称" :rules="nameRules">
            <el-input v-model="form.name" placeholder="请输入规则名称" />
          </el-form-item>
          <el-form-item label="审核规则" required>
            <el-radio-group v-model="form.auditType">
              <el-radio :label="AuditTypeEnum.MANUAL">人工审核</el-radio>
              <el-radio :label="AuditTypeEnum.AUTO">自动审核</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="自定义标记" v-if="form.auditType === AuditTypeEnum.MANUAL">
            <div style="display: flex; align-items: center; gap: 8px;">
              <el-select v-model="form.orderTagId" placeholder="请选择自定义标记" filterable style="flex: 1; min-width: 270px;">
                <el-option v-for="option in customMarkOptions.filter(option => option && option.id)" :key="option.id"
                  :label="option.name" :value="option.id">
                  <div style="display: flex; align-items: center; justify-content: space-between;">
                    <span>{{ option.name }}</span>
                    <span style="width: 12px; height: 12px; border-radius: 2px; margin-left: 8px;"
                      :style="{ backgroundColor: option.code }"></span>
                  </div>
                </el-option>
                <el-option v-if="customMarkOptions.length === 0" label="暂无数据" value="" disabled />
              </el-select>
              <el-button size="small" type="primary" @click="showAddTagDialog">新增标记</el-button>
            </div>
          </el-form-item>
          <el-form-item label="优先级" required>
            <el-input-number v-model="form.level" :min="1" :max="99" style="width: 120px;" />
            <span style="margin-left: 10px; color: red;">(1~99，数字越大，优先级越高)</span>
          </el-form-item>
          <el-form-item label="状态">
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

  <!-- 新增自定义标记弹窗 -->
  <el-dialog v-model="addTagDialogVisible" title="新增自定义标记规则" width="600px" :close-on-click-modal="false">
    <el-form :model="tagForm" label-width="120px" :rules="tagRules" ref="tagFormRef">
      <el-form-item label="标记名称:" prop="name">
        <el-input v-model="tagForm.name" placeholder="请输入标记名称" maxlength="50" show-word-limit />
      </el-form-item>

      <el-form-item label="标记颜色:" prop="conditions">
        <el-color-picker v-model="tagForm.conditions" size="default" />
        <span style="margin-left: 10px; color: #606266;">{{ tagForm.conditions || '#409EFF' }}</span>
      </el-form-item>

      <el-form-item label="冻结订单:" prop="method">
        <el-switch v-model="tagForm.method" active-text="是" inactive-text="否" active-value="1" inactive-value="0" />
      </el-form-item>

      <el-form-item prop="status" label="状态:">
        <el-switch v-model="tagForm.status" active-text="启用" inactive-text="禁用" />
      </el-form-item>

      <el-form-item label="备注:" prop="remark">
        <el-input v-model="tagForm.remark" type="textarea" :rows="3" placeholder="请输入备注信息（可选）" maxlength="200"
          show-word-limit />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="addTagDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveNewTag" :loading="savingTag">确定</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import orderRuleApi from '@/api/erp/order/orderRuleApi.js'
import { ElMessage } from 'element-plus'

const ConditionEnum = {
  PLATFORM: 'PLATFORM',              // 订单平台
  ORDER_SOURCE: 'ORDER_SOURCE',      // 订单来源
  PLATFORM_SKU: 'PLATFORM_SKU',         // 平台SKU
  WAREHOUSE_SKU: 'WAREHOUSE_SKU',    // 仓库SKU
  PRESALE_WAREHOUSE_SKU: 'PRESALE_WAREHOUSE_SKU',    // 预售仓库SKU
  WAREHOUSE: 'WAREHOUSE',            // 仓库
  LOGISTICS_TYPE: 'LOGISTICS_TYPE',  // 运输方式
  ADDRESS1_LENGTH: 'ADDRESS1_LENGTH',  // 地址1字符长度范围
  ADDRESS2_LENGTH: 'ADDRESS2_LENGTH',  // 地址2字符长度范围
  INTACT_ADDRESS_LENGTH: 'INTACT_ADDRESS_LENGTH',  // 地址(1+2)字符长度范围
  NAME_LENGTH: 'NAME_LENGTH',        // 收件人字符长度范围
  PROVINCE_LENGTH: 'PROVINCE_LENGTH',  // 州/省字符长度范围
  HOUSE_NUMBER_LENGTH: 'HOUSE_NUMBER_LENGTH',  // 门牌号字符长度范围
  ORDER_DESTINATION: 'ORDER_DESTINATION', // 订单目的地（国家）
  ORDER_AMOUNT: 'ORDER_AMOUNT',      // 订单金额范围
  FREIGHT_AMOUNT: 'FREIGHT_AMOUNT',  // 订单运费范围
  ORDER_TOTAL_QUANTITY: 'ORDER_TOTAL_QUANTITY', // 订单货品总数量
  PROVINCE: 'PROVINCE',  // 州/省
  POST_CODE: 'POST_CODE', // 邮编
  ADDRESS_BLACK: 'ADDRESS_BLACK', // 地址黑名单
  INVENTORY_QUANTITY: 'INVENTORY_QUANTITY', // 仓库SKU可售库存
  FREIGHT_PERCENT: 'FREIGHT_PERCENT', // 订单运费占比
  BUYER_MESSAGE: 'BUYER_MESSAGE', // 有无买家留言
  EXIST_PHONE: 'EXIST_PHONE', // 有无电话号码
  EXIST_EMAIL: 'EXIST_EMAIL', // 有无邮箱
  EXIST_HOUSE_NUMBER: 'EXIST_HOUSE_NUMBER', // 有无门牌号
  EXIST_COMPANY_NAME: 'EXIST_COMPANY_NAME', // 有无公司名
  EXIST_SAME_BUYER_SAME_TIME: 'EXIST_SAME_BUYER_SAME_TIME', // 有无同买家同时间下单
  SPECIAL_DATES: 'SPECIAL_DATES', // 特殊日期
  TIME_INTERVAL: 'TIME_INTERVAL', // 工作日时间区间
  CONTAIN_WI_ORDER: 'CONTAIN_WI_ORDER', // 包含WI订单
  PHONE_FORMAT: 'PHONE_FORMAT', // 电话号码格式
  TRACKING_NUMBER_FORMAT: 'TRACKING_NUMBER_FORMAT' // 跟踪号格式
}

const OperatorEnum = {
  CONTAIN: 'CONTAIN',       // 包含
  NOT_CONTAIN: 'NOT_CONTAIN', // 不包含
  PREFIX: 'PREFIX',         // 前缀是
  NOT_PREFIX: 'NOT_PREFIX', // 前缀不是
  SUFFIX: 'SUFFIX',         // 后缀是
  NOT_SUFFIX: 'NOT_SUFFIX', // 后缀不是
  EQUAL: 'EQUAL',           // 等于
  NOT_EQUAL: 'NOT_EQUAL',   // 不等于
  LESS_THAN: 'LESS_THAN',   // 小于
  GREATER_THAN: 'GREATER_THAN', // 大于
  LESS_THAN_EQUAL: 'LESS_THAN_EQUAL', // 小于等于
  GREATER_THAN_EQUAL: 'GREATER_THAN_EQUAL', // 大于等于
  BETWEEN: 'BETWEEN',       // 介于
  NOT_BETWEEN: 'NOT_BETWEEN', // 不介于
  MATCH: 'MATCH' // 匹配
}

const AuditTypeEnum = {
  MANUAL: 1,  // 人工审核
  AUTO: 2     // 自动审核
}

const RuleTypeEnum = {
  AUTO_AUDIT: 3 // 订单审核规则类型
}

const StatusEnum = {
  DISABLED: false, // 禁用
  ENABLED: true   // 启用
}

const router = useRouter()
const route = useRoute()
const form = reactive({
  name: '',
  auditType: AuditTypeEnum.MANUAL,
  orderTagId: '',
  level: 1,
  status: StatusEnum.ENABLED,
  remark: ''
})

// 可选条件配置
const optionalConditions = [
  { key: ConditionEnum.PLATFORM, label: '订单平台' },
  { key: ConditionEnum.ORDER_SOURCE, label: '订单来源' },
  { key: ConditionEnum.WAREHOUSE_SKU, label: '仓库SKU' },
  { key: ConditionEnum.PLATFORM_SKU, label: '平台SKU' },
  { key: ConditionEnum.WAREHOUSE, label: '仓库' },
  { key: ConditionEnum.LOGISTICS_TYPE, label: '运输方式' },
  { key: ConditionEnum.PROVINCE_LENGTH, label: '州/省字符长度范围' },
  { key: ConditionEnum.ADDRESS1_LENGTH, label: '地址1字符长度范围' },
  { key: ConditionEnum.ADDRESS2_LENGTH, label: '地址2字符长度范围' },
  { key: ConditionEnum.INTACT_ADDRESS_LENGTH, label: '地址(1+2)字符长度范围' },
  { key: ConditionEnum.NAME_LENGTH, label: '收件人字符长度范围' },
  { key: ConditionEnum.ORDER_DESTINATION, label: '订单目的地' },
  { key: ConditionEnum.ORDER_AMOUNT, label: '订单金额范围' },
  { key: ConditionEnum.FREIGHT_AMOUNT, label: '订单运费范围' },
  { key: ConditionEnum.ORDER_TOTAL_QUANTITY, label: '订单货品总数量' },
  { key: ConditionEnum.PROVINCE, label: '州/省' },
  { key: ConditionEnum.POST_CODE, label: '邮编' },
  { key: ConditionEnum.ADDRESS_BLACK, label: '地址黑名单' },
  { key: ConditionEnum.PRESALE_WAREHOUSE_SKU, label: '零库存预售' },
  // { key: ConditionEnum.INVENTORY_QUANTITY, label: '仓库SKU可售库存' },
  { key: ConditionEnum.FREIGHT_PERCENT, label: '订单试算运费占比' },
  { key: ConditionEnum.BUYER_MESSAGE, label: '有无买家留言' },
  { key: ConditionEnum.EXIST_PHONE, label: '有无电话号码' },
  { key: ConditionEnum.EXIST_EMAIL, label: '有无邮箱' },
  { key: ConditionEnum.EXIST_HOUSE_NUMBER, label: '有无门牌号' },
  { key: ConditionEnum.EXIST_COMPANY_NAME, label: '有无公司名' },
  { key: ConditionEnum.EXIST_SAME_BUYER_SAME_TIME, label: '有无同买家同时间下单' },
  { key: ConditionEnum.HOUSE_NUMBER_LENGTH, label: '门牌号字符长度范围' },
  { key: ConditionEnum.SPECIAL_DATES, label: '特殊日期' },
  { key: ConditionEnum.TIME_INTERVAL, label: '工作日时间区间' },
  { key: ConditionEnum.CONTAIN_WI_ORDER, label: '包含WI订单' },
  { key: ConditionEnum.PHONE_FORMAT, label: '电话号码格式' },
  { key: ConditionEnum.TRACKING_NUMBER_FORMAT, label: '跟踪号格式' }
]


// 自定义标记选项
const customMarkOptions = ref([])

// 新增标记相关
const addTagDialogVisible = ref(false)
const savingTag = ref(false)
const tagFormRef = ref(null)
const tagForm = reactive({
  name: '',
  conditions: '#409EFF', // 默认颜色
  method: '0', // 默认不冻结
  status: true,
  remark: ''
})

// 标记规则
const tagRules = {
  name: [
    { required: true, message: '请输入标记名称', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  conditions: [
    { required: true, message: '请选择标记颜色', trigger: 'change' }
  ]
}

// 添加规则名称验证
const nameRules = [
  { required: true, message: '请输入规则名称', trigger: 'blur' },
  { min: 1, max: 100, message: '长度在 1 到 100 个字符', trigger: 'blur' }
]

// 各条件下拉选项
const platformOptions = ref([])
const orderSourceOptions = ref([])
const warehouseSkuOptions = ref([])
const presaleWarehouseSkuOptions = ref([])
const warehouseOptions = ref([])
const logisticsTypeOptions = ref([])
const countryOptions = ref([])
const addressBlackOptions = ref([])
const inventoryQuantityOptions = ref([])
const freightPercentOptions = ref([])
const freightAmountOptions = ref([])
const existOptions = ref([
  { id: 1, name: '有' },
  { id: 0, name: '无' }
])
const containWiOrderOptions = ref([
  { id: 1, name: '包含' },
  { id: 0, name: '不包含' }
])

// 加载状态标记
const optionsLoaded = ref({
  platform: false,
  orderSource: false,
  warehouse: false,
  logisticsType: false,
  country: false,
  customMark: false,
  addressBlack: false
})

// 条件下拉选项对象映射
const conditionOptionsMap = {
  [ConditionEnum.PLATFORM]: platformOptions,
  [ConditionEnum.ORDER_SOURCE]: orderSourceOptions,
  [ConditionEnum.PLATFORM_SKU]: warehouseSkuOptions,
  [ConditionEnum.WAREHOUSE_SKU]: warehouseSkuOptions,
  [ConditionEnum.PRESALE_WAREHOUSE_SKU]: presaleWarehouseSkuOptions,
  [ConditionEnum.WAREHOUSE]: warehouseOptions,
  [ConditionEnum.LOGISTICS_TYPE]: logisticsTypeOptions,
  [ConditionEnum.ORDER_DESTINATION]: countryOptions,
  [ConditionEnum.ADDRESS_BLACK]: addressBlackOptions,
  [ConditionEnum.INVENTORY_QUANTITY]: inventoryQuantityOptions,
  [ConditionEnum.FREIGHT_PERCENT]: freightPercentOptions,
  [ConditionEnum.FREIGHT_AMOUNT]: freightAmountOptions,
  [ConditionEnum.BUYER_MESSAGE]: existOptions,
  [ConditionEnum.EXIST_PHONE]: existOptions,
  [ConditionEnum.EXIST_EMAIL]: existOptions,
  [ConditionEnum.EXIST_HOUSE_NUMBER]: existOptions,
  [ConditionEnum.EXIST_COMPANY_NAME]: existOptions,
  [ConditionEnum.EXIST_SAME_BUYER_SAME_TIME]: existOptions,
  [ConditionEnum.CONTAIN_WI_ORDER]: containWiOrderOptions,
  [ConditionEnum.PHONE_FORMAT]: warehouseSkuOptions,
  [ConditionEnum.TRACKING_NUMBER_FORMAT]: warehouseSkuOptions
}

function getConditionOptions(key) {
  const options = conditionOptionsMap[key]?.value || []
  // 为仓库和运输方式返回统一的id/name结构
  if (key === ConditionEnum.WAREHOUSE) {
    return options.map(item => ({
      id: item.warehouseId,
      name: item.warehouseName,
      code: item.warehouse
    }))
  }
  if (key === ConditionEnum.LOGISTICS_TYPE) {
    return options.map(item => ({
      id: item.logisticsId,
      name: item.logisticsName,
      code: item.shoppingCode
    }))
  }
  return options
}

// 操作符选项
const operators = [
  { label: '包含', value: OperatorEnum.CONTAIN },
  { label: '不包含', value: OperatorEnum.NOT_CONTAIN }
]

// 操作符选项
const singleOperator = [
  { label: '匹配', value: OperatorEnum.MATCH }
]

const numberOperators = [
  { label: '等于', value: OperatorEnum.EQUAL },
  { label: '不等于', value: OperatorEnum.NOT_EQUAL },
  { label: '小于', value: OperatorEnum.LESS_THAN },
  { label: '小于等于', value: OperatorEnum.LESS_THAN_EQUAL },
  { label: '大于', value: OperatorEnum.GREATER_THAN },
  { label: '大于等于', value: OperatorEnum.GREATER_THAN_EQUAL },
  { label: '介于', value: OperatorEnum.BETWEEN },
  { label: '不介于', value: OperatorEnum.NOT_BETWEEN }
]

const skuOperators = [
  { label: '包含', value: OperatorEnum.CONTAIN },
  { label: '不包含', value: OperatorEnum.NOT_CONTAIN },
  { label: '前缀是', value: OperatorEnum.PREFIX },
  { label: '前缀不是', value: OperatorEnum.NOT_PREFIX },
  { label: '后缀是', value: OperatorEnum.SUFFIX },
  { label: '后缀不是', value: OperatorEnum.NOT_SUFFIX }
]

// 操作符下拉选项对象映射
const operatorOptionsMap = {
  [ConditionEnum.ORDER_TOTAL_QUANTITY]: numberOperators,
  [ConditionEnum.ADDRESS1_LENGTH]: numberOperators,
  [ConditionEnum.ADDRESS2_LENGTH]: numberOperators,
  [ConditionEnum.INTACT_ADDRESS_LENGTH]: numberOperators,
  [ConditionEnum.NAME_LENGTH]: numberOperators,
  [ConditionEnum.PROVINCE_LENGTH]: numberOperators,
  [ConditionEnum.HOUSE_NUMBER_LENGTH]: numberOperators,
  [ConditionEnum.ORDER_AMOUNT]: numberOperators,
  [ConditionEnum.FREIGHT_AMOUNT]: numberOperators,
  [ConditionEnum.PLATFORM_SKU]: skuOperators,
  [ConditionEnum.WAREHOUSE_SKU]: skuOperators,
  [ConditionEnum.PRESALE_WAREHOUSE_SKU]: skuOperators,
  [ConditionEnum.ADDRESS_BLACK]: singleOperator,
  [ConditionEnum.INVENTORY_QUANTITY]: numberOperators,
  [ConditionEnum.FREIGHT_PERCENT]: numberOperators,
  [ConditionEnum.FREIGHT_AMOUNT]: numberOperators,
  [ConditionEnum.PHONE_FORMAT]: skuOperators,
  [ConditionEnum.TRACKING_NUMBER_FORMAT]: skuOperators
}

function getOperatorOptions(key) {
  return operatorOptionsMap[key] || operators
}

// 动态已选条件
const selectedConditions = ref([])


// 按需加载选项数据
async function loadOptionsForCondition(key) {
  switch (key) {
    case ConditionEnum.PLATFORM:
      if (!optionsLoaded.value.platform) {
        await fetchPlatformOptions()
        optionsLoaded.value.platform = true
      }
      break
    case ConditionEnum.ORDER_SOURCE:
      if (!optionsLoaded.value.orderSource) {
        await fetchOrderSourceOptions()
        optionsLoaded.value.orderSource = true
      }
      break
    // case ConditionEnum.WAREHOUSE_SKU:
    //   // 仓库SKU改为input输入，不需要加载选项
    //   break
    case ConditionEnum.WAREHOUSE:
      if (!optionsLoaded.value.warehouse) {
        await fetchWarehouseOptions()
        optionsLoaded.value.warehouse = true
      }
      break
    case ConditionEnum.LOGISTICS_TYPE:
      if (!optionsLoaded.value.logisticsType) {
        await fetchLogisticsTypeOptions()
        optionsLoaded.value.logisticsType = true
      }
      break
    case ConditionEnum.ORDER_DESTINATION:
      if (!optionsLoaded.value.country) {
        await fetchCountryOptions()
        optionsLoaded.value.country = true
      }
      break
    case ConditionEnum.ADDRESS_BLACK:
      if (!optionsLoaded.value.addressBlack) {
        await fetchAddressBlackOptions()
        optionsLoaded.value.addressBlack = true
      }
      break
  }
}

let mountedReady = ref(false)

onMounted(async () => {
  const id = route.query.id
  if (id) {
    // 编辑模式：先获取详情数据
    await fetchRuleDetail(id)
  } else {
    // 新增模式：只加载自定义标记选项（因为可能需要显示）
    await fetchCustomMarkOptions()
    optionsLoaded.value.customMark = true
  }
  mountedReady.value = true
})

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

// fetchRuleDetail 只做赋值，不自动联动
async function fetchRuleDetail(id) {
  try {
    const res = await orderRuleApi.getAuditOrderRuleDetail({ id })
    if (res.code === '201' && res.data) {
      const detail = res.data
      // 填充表单数据
      form.name = detail.name
      form.auditType = detail.auditType
      if (detail.orderTag) {
        form.orderTagId = typeof detail.orderTag === 'object' ? detail.orderTag.id : detail.orderTag
      }
      form.level = detail.level
      form.status = detail.status
      form.remark = detail.remark
      await fetchCustomMarkOptions()
      optionsLoaded.value.customMark = true
      const neededConditions = detail.conditions.map(cond => cond.key)
      const uniqueConditions = [...new Set(neededConditions)]
      await Promise.all(uniqueConditions.map(key => loadOptionsForCondition(key)))
      // 先填充条件（不赋值运输方式）
      selectedConditions.value = detail.conditions.map(cond => {
        const condition = {
          key: cond.key,
          label: cond.label,
          operator: cond.operator
        }
        if ((cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY
          || cond.key === ConditionEnum.ADDRESS1_LENGTH
          || cond.key === ConditionEnum.ADDRESS2_LENGTH
          || cond.key === ConditionEnum.INTACT_ADDRESS_LENGTH
          || cond.key === ConditionEnum.NAME_LENGTH
          || cond.key === ConditionEnum.PROVINCE_LENGTH
          || cond.key === ConditionEnum.HOUSE_NUMBER_LENGTH
          || cond.key === ConditionEnum.ORDER_AMOUNT
          || cond.key === ConditionEnum.FREIGHT_AMOUNT
          || cond.key === ConditionEnum.FREIGHT_PERCENT
          || cond.key === ConditionEnum.INVENTORY_QUANTITY)
          && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
          condition.qtyMin = cond.qtyMin
          condition.qtyMax = cond.qtyMax
        } else if (cond.key === ConditionEnum.PLATFORM_SKU || cond.key === ConditionEnum.WAREHOUSE_SKU
        || cond.key === ConditionEnum.PRESALE_WAREHOUSE_SKU || cond.key === ConditionEnum.PHONE_FORMAT
        || cond.key === ConditionEnum.TRACKING_NUMBER_FORMAT) {
          condition.value = cond.value || ''
        } else if (cond.key === ConditionEnum.BUYER_MESSAGE
          || cond.key === ConditionEnum.EXIST_PHONE
          || cond.key === ConditionEnum.EXIST_HOUSE_NUMBER
          || cond.key === ConditionEnum.EXIST_COMPANY_NAME
          || cond.key === ConditionEnum.CONTAIN_WI_ORDER
          || cond.key === ConditionEnum.EXIST_EMAIL
          || cond.key === ConditionEnum.EXIST_SAME_BUYER_SAME_TIME) {
          condition.value = cond.value === '1' ? 1 : 0
        } else if (Array.isArray(cond.valueList) && cond.key !== ConditionEnum.LOGISTICS_TYPE) {
          let filteredValueList = cond.valueList
          if (cond.key === ConditionEnum.PLATFORM) {
            filteredValueList = cond.valueList.filter(item => item.code !== 'IE_HRN' && item.code !== 'UK_HRN' &&
                !item.code.includes('_SHEIN'))
          }
          condition.value = filteredValueList.map(item => item.id)
        } else if (cond.key !== ConditionEnum.LOGISTICS_TYPE) {
          condition.value = cond.value
        }
        return condition
      })
      // 运输方式单独处理
      const logisticsCond = selectedConditions.value.find(cond => cond.key === ConditionEnum.LOGISTICS_TYPE)
      const logisticsRaw = detail.conditions.find(cond => cond.key === ConditionEnum.LOGISTICS_TYPE)

      if (logisticsCond && logisticsRaw && Array.isArray(logisticsRaw.valueList)) {
        // 直接赋值运输方式
        logisticsCond.value = logisticsRaw.valueList.map(item => item.id)
      }
    }
  } catch (error) {
    ElMessage.error('获取规则详情失败')
  }
}

// 添加选中条件时加载对应的选项数据
async function addSelectedCondition(item) {
  if (!selectedConditions.value.some(cond => cond.key === item.key)) {
    // 根据不同类型初始化不同的结构
    if (item.key === ConditionEnum.ORDER_TOTAL_QUANTITY
      || item.key === ConditionEnum.ADDRESS1_LENGTH
      || item.key === ConditionEnum.ADDRESS2_LENGTH
      || item.key === ConditionEnum.INTACT_ADDRESS_LENGTH
      || item.key === ConditionEnum.NAME_LENGTH
      || item.key === ConditionEnum.PROVINCE_LENGTH
      || item.key === ConditionEnum.HOUSE_NUMBER_LENGTH
      || item.key === ConditionEnum.ORDER_AMOUNT
      || item.key === ConditionEnum.FREIGHT_AMOUNT
      || item.key === ConditionEnum.FREIGHT_PERCENT
      || item.key === ConditionEnum.INVENTORY_QUANTITY) {
      selectedConditions.value.push({
        key: item.key,
        label: item.label,
        operator: OperatorEnum.EQUAL,
        value: '',
        qtyMin: '',
        qtyMax: ''
      })
    } else if (item.key === ConditionEnum.BUYER_MESSAGE
      || item.key === ConditionEnum.EXIST_PHONE
      || item.key === ConditionEnum.EXIST_HOUSE_NUMBER
      || item.key === ConditionEnum.EXIST_COMPANY_NAME
      || item.key === ConditionEnum.CONTAIN_WI_ORDER
      || item.key === ConditionEnum.EXIST_EMAIL
      || item.key === ConditionEnum.EXIST_SAME_BUYER_SAME_TIME) {
      selectedConditions.value.push({
        key: item.key,
        label: item.label,
        value: 1
      })
    } else {
      // 为地址黑名单设置正确的默认操作符
      const defaultOperator = item.key === ConditionEnum.ADDRESS_BLACK
        ? OperatorEnum.MATCH : OperatorEnum.CONTAIN

      selectedConditions.value.push({
        key: item.key,
        label: item.label,
        operator: defaultOperator,
        value: ''
      })
      // 按需加载选项数据
      await loadOptionsForCondition(item.key)
    }

  }
}

function removeSelectedCondition(key) {
  selectedConditions.value = selectedConditions.value.filter(cond => cond.key !== key)
}

// 获取各种选项数据
async function fetchOrderSourceOptions() {
  try {
    const res = await orderRuleApi.getOrderSourceList()
    if (res.code === '201' && res.data) {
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

async function fetchPlatformOptions() {
  try {
    const res = await orderRuleApi.getPlatformList()
    if (res.code === '201' && res.data) {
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

async function fetchCountryOptions() {
  try {
    const res = await orderRuleApi.getCountryList()
    if (res.code === '201' && res.data) {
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

async function fetchWarehouseOptions() {
  try {
    const res = await orderRuleApi.getWarehouseList()
    if (res.code === '201' && res.data) {
      const rawData = Array.isArray(res.data) ? res.data : []
      warehouseOptions.value = rawData.filter(item => item && item.warehouseId)
    } else {
      warehouseOptions.value = []
    }
  } catch (error) {
    console.error('获取仓库列表失败:', error)
    warehouseOptions.value = []
  }
}

async function fetchLogisticsTypeOptions() {
  try {
    const res = await orderRuleApi.getLogisticsTypeList()
    if (res.code === '201' && res.data) {
      const rawData = Array.isArray(res.data) ? res.data : []
      logisticsTypeOptions.value = rawData.filter(item =>
        item &&
        item.logisticsId !== undefined &&
        item.logisticsId !== null &&
        item.logisticsId !== '' &&
        item.logisticsName
      )
    } else {
      logisticsTypeOptions.value = []
    }
  } catch (error) {
    console.error('获取运输方式列表失败:', error)
    logisticsTypeOptions.value = []
  }
}

// 获取自定义标记列表
async function fetchCustomMarkOptions() {
  try {
    const res = await orderRuleApi.getOrderTagList()
    if (res.code === '201' && res.data) {
      const rawData = Array.isArray(res.data) ? res.data : []
      customMarkOptions.value = rawData.filter(item => item && item.id)
    } else {
      customMarkOptions.value = []
    }
  } catch (error) {
    console.error('获取自定义标记列表失败:', error)
  }
}

async function fetchAddressBlackOptions() {
  try {
    const res = await orderRuleApi.getAddressBlackRuleList()
    if (res.code === '201' && res.data) {
      const rawData = Array.isArray(res.data) ? res.data : []
      addressBlackOptions.value = rawData.filter(item => item && item.id)
    } else {
      addressBlackOptions.value = []
    }
  } catch (error) {
    console.error('获取地址黑名单列表失败:', error)
    addressBlackOptions.value = []
  }
}

// 显示新增自定义标记弹窗
function showAddTagDialog() {
  // 重置表单
  Object.assign(tagForm, {
    name: '',
    conditions: '#409EFF',
    method: '0',
    status: true,
    remark: ''
  })
  addTagDialogVisible.value = true
}

// 保存新标记
async function saveNewTag() {
  if (!tagFormRef.value) return

  try {
    await tagFormRef.value.validate()
    savingTag.value = true

    // 构建保存参数
    const params = {
      name: tagForm.name,
      conditions: tagForm.conditions,
      method: tagForm.method,
      status: tagForm.status ? 1 : 0,
      remark: tagForm.remark || "",
      ruleType: 6
    }

    const res = await orderRuleApi.editOrderTagRule(params)
    if (res.code === '200' || res.code === '201') {
      ElMessage.success('添加成功')
      addTagDialogVisible.value = false
      // 重新获取标记列表
      await fetchCustomMarkOptions()
      // 自动选中新创建的标记
      if (res.data && res.data.id) {
        form.orderTagId = res.data.id
      }
    } else {
      ElMessage.error(res.msg || '操作失败')
    }
  } catch (error) {
    if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
      console.log('请求被取消:', error.message)
      return
    }
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
  } finally {
    savingTag.value = false
  }
}

function onSave() {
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
  // 验证表单
  if (selectedConditions.value.length === 0) {
    ElMessage.error('请至少选择一个条件')
    return
  }
  if (!form.name) {
    ElMessage.error('请输入规则名称')
    return
  }
  if (!form.auditType) {
    ElMessage.error('请选择审核规则')
    return
  }
  if (form.auditType === AuditTypeEnum.MANUAL && !form.orderTagId) {
    ElMessage.error('请选择自定义标记')
    return
  }

  // 组装条件
  const conditions = selectedConditions.value.map(cond => {
    // 订单货品总数量区间处理
    if (cond.key === ConditionEnum.ORDER_TOTAL_QUANTITY
      && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        qtyMin: cond.qtyMin,
        qtyMax: cond.qtyMax
      }
    }
    // 地址1、地址2、地址(1+2)、姓名、州/省、门牌号字符长度区间处理
    if ((cond.key === ConditionEnum.ADDRESS1_LENGTH
      || cond.key === ConditionEnum.ADDRESS2_LENGTH
      || cond.key === ConditionEnum.INTACT_ADDRESS_LENGTH
      || cond.key === ConditionEnum.NAME_LENGTH
      || cond.key === ConditionEnum.PROVINCE_LENGTH
      || cond.key === ConditionEnum.HOUSE_NUMBER_LENGTH)
      && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        qtyMin: cond.qtyMin,
        qtyMax: cond.qtyMax
      }
    }
    // 订单金额区间处理
    if (cond.key === ConditionEnum.ORDER_AMOUNT
      && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        qtyMin: cond.qtyMin,
        qtyMax: cond.qtyMax
      }
    }
    // 运费区间处理
    if (cond.key === ConditionEnum.FREIGHT_AMOUNT
      && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        qtyMin: cond.qtyMin,
        qtyMax: cond.qtyMax
      }
    }
    // 订单试算运费占比、仓库SKU可售库存区间处理
    if ((cond.key === ConditionEnum.FREIGHT_PERCENT
      || cond.key === ConditionEnum.INVENTORY_QUANTITY)
      && (cond.operator === OperatorEnum.BETWEEN || cond.operator === OperatorEnum.NOT_BETWEEN)) {
      return {
        key: cond.key,
        label: cond.label,
        operator: cond.operator,
        qtyMin: cond.qtyMin,
        qtyMax: cond.qtyMax
      }
    }
    // 多选下拉处理
    if (Array.isArray(cond.value)) {
      let valueList = []

      // 仓库SKU/平台SKU/手机号码格式/跟踪号格式特殊处理：处理输入的文本
      if (cond.key === ConditionEnum.WAREHOUSE_SKU || cond.key === ConditionEnum.PLATFORM_SKU
          || cond.key === ConditionEnum.PHONE_FORMAT || cond.key === ConditionEnum.TRACKING_NUMBER_FORMAT) {
        // 仓库SKU改为input输入，直接使用value值
        // 不需要构建valueList，直接返回单输入框的处理逻辑
        return {
          key: cond.key,
          label: cond.label,
          operator: cond.operator,
          value: typeof cond.value === 'string' ? cond.value.replace(/，/g, ',') : cond.value
        }
      } else {
        // 其他条件：从选项中查找完整对象
        valueList = cond.value.map(item => {
          const option = getConditionOptions(cond.key).find(opt => opt.id === item)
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
        if (auHrnExists) {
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
        if (sheinExists) {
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
    // 单输入框处理
    return {
      key: cond.key,
      label: cond.label,
      operator: cond.operator,
      value: typeof cond.value === 'string' ? cond.value.replace(/，/g, ',') : cond.value
    }
  })

  // 组装最终数据
  const data = {
    ruleType: RuleTypeEnum.AUTO_AUDIT,
    name: form.name,
    auditType: form.auditType,
    orderTagId: form.auditType === AuditTypeEnum.MANUAL ? form.orderTagId : null,
    level: form.level,
    status: form.status,
    remark: form.remark,
    conditions
  }

  const id = route.query.id
  if (id) {
    data.id = id
  }

  orderRuleApi.editAuditOrderRule(data).then(res => {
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
  }).catch(error => {
    console.error('保存失败:', error)
    ElMessage.error('保存失败')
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

.condition-form {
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

/* 弹窗表单样式 */
:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #303133;
}



:deep(.el-color-picker) {
  vertical-align: middle;
}
</style>
