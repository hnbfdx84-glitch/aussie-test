<template>
  <div class="main-sty amz-supply-page">
    <el-tabs v-model="activeTab" @tab-change="onTabChange">
      <el-tab-pane label="店铺绑定" name="relation">
        <div class="con-header">
          <el-form :model="relationQuery" :inline="true">
            <el-form-item label="店铺">
              <el-select v-model="relationQuery.shopAuthId" clearable filterable placeholder="请选择店铺"
                         style="width: 260px" @change="queryRelation">
                <el-option v-for="item in shopOptions" :key="item.id" :label="item.shopId" :value="item.id"/>
              </el-select>
            </el-form-item>
            <el-form-item label="发货仓">
              <el-select v-model="relationQuery.supplySourceId" clearable filterable placeholder="请选择发货仓"
                         style="width: 240px" @change="queryRelation">
                <el-option v-for="item in sourceOptions" :key="item.id" :label="sourceLabel(item)" :value="item.id"/>
              </el-select>
            </el-form-item>
            <el-form-item label="关键字">
              <el-input v-model="relationQuery.keyword" clearable
                        placeholder="SKU前缀、仓库编码、平台SKU"
                        style="width: 320px" @keyup.enter="queryRelation"/>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="queryRelation">查询</el-button>
              <el-button @click="resetRelationQuery">重置</el-button>
              <el-button v-hasPerm="'erp:amzAuthSource:add'" type="primary" @click="openRelationAdd">新增绑定</el-button>
              <el-button v-hasPerm="'erp:amzAuthSource:delete'" type="danger" :disabled="relationMultiple"
                         @click="handleRelationBatchDelete">删除</el-button>
            </el-form-item>
          </el-form>
        </div>
        <div class="table-panel">
          <GlobalTable ref="relationTableRef" height="calc(100vh - 390px)" :tableData="relationTable"
                       @loadTable="loadRelationTable" border @selectionChange="onRelationSelection">
            <template #field>
              <el-table-column type="selection" width="48"/>
              <el-table-column prop="salesChannel" label="店铺" width="200" show-overflow-tooltip sortable="custom">
                <template #default="scope">
                  <div>{{ scope.row.salesChannel }}</div>
                </template>
              </el-table-column>
              <el-table-column prop="alias" label="发货仓" min-width="180" show-overflow-tooltip sortable="custom">
                <template #default="scope">
                  <el-popover v-if="getWarehouseAddress(scope.row)" placement="right" :width="360" trigger="click">
                    <template #reference>
                      <el-button link type="primary" class="warehouse-link">{{ scope.row.alias || '-' }}</el-button>
                    </template>
                    <div class="address-text">{{ getWarehouseAddress(scope.row) }}</div>
                  </el-popover>
                  <span v-else>{{ scope.row.alias || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="skuPrefix" label="SKU前缀" width="100" show-overflow-tooltip sortable="custom"/>
              <el-table-column prop="warehouseCode" label="仓库编码" min-width="180" sortable="custom">
                <template #default="scope">
                  <div v-if="multiItems(scope.row.warehouseCode).length" class="multi-cell">
                    <span class="multi-text">{{ multiPreview(scope.row.warehouseCode) }}</span>
                    <el-popover v-if="multiItems(scope.row.warehouseCode).length > multiPreviewLimit"
                                placement="left" :width="280" trigger="click">
                      <template #reference>
                        <el-button link type="primary" class="multi-more">
                          共 {{ multiItems(scope.row.warehouseCode).length }} 个
                        </el-button>
                      </template>
                      <div class="multi-pop">
                        <div v-for="(item, index) in multiItems(scope.row.warehouseCode)" :key="index"
                             class="multi-pop-item">{{ item }}</div>
                      </div>
                    </el-popover>
                  </div>
                  <span v-else>-</span>
                </template>
              </el-table-column>
              <el-table-column prop="platformSku" label="平台SKU" min-width="240" sortable="custom">
                <template #default="scope">
                  <div v-if="multiItems(scope.row.platformSku).length" class="multi-cell">
                    <span class="multi-text">{{ multiPreview(scope.row.platformSku) }}</span>
                    <el-popover v-if="multiItems(scope.row.platformSku).length > multiPreviewLimit"
                                placement="left" :width="320" trigger="click">
                      <template #reference>
                        <el-button link type="primary" class="multi-more">
                          共 {{ multiItems(scope.row.platformSku).length }} 个
                        </el-button>
                      </template>
                      <div class="multi-pop">
                        <div v-for="(item, index) in multiItems(scope.row.platformSku)" :key="index"
                             class="multi-pop-item">{{ item }}</div>
                      </div>
                    </el-popover>
                  </div>
                  <span v-else>-</span>
                </template>
              </el-table-column>

              <el-table-column label="操作" width="150" fixed="right">
                <template #default="scope">
                  <div class="row-actions">
                    <el-button v-hasPerm="'erp:amzAuthSource:edit'" type="primary" size="small"
                               @click="openRelationEdit(scope.row)">编辑</el-button>
                    <el-popconfirm title="确认解除该绑定？" @confirm="confirmRelationDelete(scope.row)">
                      <template #reference>
                        <el-button v-hasPerm="'erp:amzAuthSource:delete'" type="danger" size="small" plain>删除</el-button>
                      </template>
                    </el-popconfirm>
                  </div>
                </template>
              </el-table-column>
            </template>
          </GlobalTable>
        </div>
      </el-tab-pane>

      <el-tab-pane label="发货仓" name="source">
        <div class="con-header">
          <el-form :model="sourceQuery" :inline="true">
<!--            <el-form-item label="编码">-->
<!--              <el-input v-model="sourceQuery.supplySourceCode" clearable placeholder="供应源编码"-->
<!--                        style="width: 180px" @keyup.enter="querySource"/>-->
<!--            </el-form-item>-->
            <el-form-item label="发货仓">
              <el-input v-model="sourceQuery.alias" clearable placeholder="发货仓" @keyup.enter="querySource"/>
            </el-form-item>
            <el-form-item label="国家">
              <el-select v-model="sourceQuery.countryCode" clearable filterable placeholder="请选择国家" @change="querySource">
                <el-option v-for="item in countryOptions" :key="item.code" :label="countryOptionLabel(item)"
                           :value="item.code"/>
              </el-select>
            </el-form-item>
            <el-form-item label="状态">
              <el-select v-model="sourceQuery.status" clearable placeholder="全部" @change="querySource">
                <el-option label="启用" :value="1"/>
                <el-option label="禁用" :value="0"/>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="querySource">查询</el-button>
              <el-button @click="resetSourceQuery">重置</el-button>
              <el-button v-hasPerm="'erp:supplySource:add'" type="primary" @click="openSourceAdd">新增发货仓</el-button>
              <el-button v-hasPerm="'erp:supplySource:delete'" type="danger" :disabled="sourceMultiple"
                         @click="handleSourceBatchDelete">删除</el-button>
            </el-form-item>
          </el-form>
        </div>
        <div class="table-panel">
          <GlobalTable ref="sourceTableRef" height="calc(100vh - 390px)" :tableData="sourceTable"
                       @loadTable="loadSourceTable" border @selectionChange="onSourceSelection">
            <template #field>
              <el-table-column type="selection" width="48"/>
<!--              <el-table-column prop="supplySourceCode" label="供应源编码" min-width="140" show-overflow-tooltip-->
<!--                               sortable="custom"/>-->
              <el-table-column prop="alias" label="发货仓" min-width="180" show-overflow-tooltip sortable="custom"/>
<!--              <el-table-column prop="supplySourceId" label="供应源ID" min-width="280" show-overflow-tooltip/>-->
              <el-table-column prop="countryCode" label="国家" width="100" show-overflow-tooltip sortable="custom">
                <template #default="scope">
                  {{ scope.row.countryCode }}
                </template>
              </el-table-column>
              <el-table-column prop="stateOrRegion" label="州/地区" min-width="120" show-overflow-tooltip/>
              <el-table-column prop="city" label="城市" min-width="120" show-overflow-tooltip sortable="custom"/>
              <el-table-column label="地址" min-width="220" show-overflow-tooltip>
                <template #default="scope">
                  {{ formatAddress(scope.row) || '-' }}
                </template>
              </el-table-column>
              <el-table-column prop="postalCode" label="邮编" width="110" show-overflow-tooltip/>
              <el-table-column prop="status" label="状态" width="90" sortable="custom">
                <template #default="scope">
                  <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
                    {{ scope.row.status === 1 ? '启用' : '禁用' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="updateTime" label="更新时间" width="170" sortable="custom">
                <template #default="scope">
                  {{ dateTimesFormat(scope.row.updateTime) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="150" fixed="right">
                <template #default="scope">
                  <div class="row-actions">
                    <el-button v-hasPerm="'erp:supplySource:edit'" type="primary" size="small"
                               @click="openSourceEdit(scope.row)">编辑</el-button>
                    <el-popconfirm title="确认删除该发货仓？" @confirm="confirmSourceDelete(scope.row)">
                      <template #reference>
                        <el-button v-hasPerm="'erp:supplySource:delete'" type="danger" size="small" plain>删除</el-button>
                      </template>
                    </el-popconfirm>
                  </div>
                </template>
              </el-table-column>
            </template>
          </GlobalTable>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>

  <el-dialog v-model="sourceDialog.visible" :title="sourceForm.id ? '编辑发货仓' : '新增发货仓'"
             destroy-on-close width="780px">
    <el-form ref="sourceFormRef" :model="sourceForm" :rules="sourceRules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="发货仓" prop="alias">
            <el-input v-model="sourceForm.alias" maxlength="255" placeholder="请输入发货仓"/>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态" prop="status">
            <el-radio-group v-model="sourceForm.status">
              <el-radio :label="1">启用</el-radio>
              <el-radio :label="0">禁用</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="S2 ID" prop="supplySourceId">
        <el-input v-model="sourceForm.supplySourceId" maxlength="36" placeholder="请输入36位UUID"/>
      </el-form-item>
      <el-form-item label="S2 代码" prop="supplySourceCode">
        <el-input v-model="sourceForm.supplySourceCode" maxlength="64" placeholder="请输入S2 代码"/>
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="国家" prop="countryCode">
            <el-select v-model="sourceForm.countryCode" clearable filterable placeholder="请选择国家" style="width: 100%">
              <el-option v-for="item in formCountryOptions" :key="item.code" :label="countryOptionLabel(item)"
                         :value="item.code"/>
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="州/地区" prop="stateOrRegion">
            <el-input v-model="sourceForm.stateOrRegion" maxlength="100" placeholder="州/地区"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="城市" prop="city">
            <el-input v-model="sourceForm.city" maxlength="100" placeholder="城市"/>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="邮编" prop="postalCode">
            <el-input v-model="sourceForm.postalCode" maxlength="20" placeholder="邮编"/>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="地址1" prop="addressLine1">
        <el-input v-model="sourceForm.addressLine1" maxlength="255" placeholder="地址1"/>
      </el-form-item>
      <el-form-item label="地址2" prop="addressLine2">
        <el-input v-model="sourceForm.addressLine2" maxlength="255" placeholder="地址2"/>
      </el-form-item>
      <el-form-item label="地址3" prop="addressLine3">
        <el-input v-model="sourceForm.addressLine3" maxlength="255" placeholder="地址3"/>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="sourceDialog.visible = false">取消</el-button>
      <el-button type="primary" :loading="sourceSaving" @click="submitSource">提交</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="relationDialog.visible" :title="relationForm.id ? '编辑绑定' : '新增绑定'"
             destroy-on-close width="680px">
    <el-form ref="relationFormRef" :model="relationForm" :rules="relationRules" label-width="110px">
      <el-form-item label="店铺" prop="shopAuthId">
        <el-select v-model="relationForm.shopAuthId" filterable placeholder="请选择Amazon店铺" style="width: 100%">
          <el-option v-for="item in formShopOptions" :key="item.id" :label="item.shopId" :value="item.id"/>
        </el-select>
      </el-form-item>
      <el-form-item label="发货仓" prop="supplySourceId">
        <el-select v-model="relationForm.supplySourceId" filterable placeholder="请选择发货仓" style="width: 100%">
          <el-option v-for="item in formSourceOptions" :key="item.id" :label="sourceLabel(item)" :value="item.id"/>
        </el-select>
      </el-form-item>
      <el-form-item class="rule-form-item" prop="bindMode">
        <template #label>
          <span class="rule-label">
            <span>特殊规则</span>
            <el-tooltip placement="top" effect="dark">
              <template #content>
                <div>默认不设置。若设置，SKU前缀与仓库编码/平台SKU只能二选一。</div>
                <div>仓库编码和平台SKU可同时填写，多个值用回车或空格或英文逗号分隔。</div>
              </template>
              <el-icon class="rule-help">
                <QuestionFilled/>
              </el-icon>
            </el-tooltip>
          </span>
        </template>
        <el-radio-group v-model="relationForm.bindMode" @change="onBindModeChange">
          <el-radio label="none">无</el-radio>
          <el-radio label="prefix">SKU前缀</el-radio>
          <el-radio label="specify">仓库编码 / 平台SKU</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="relationForm.bindMode === 'prefix'" label="SKU前缀" prop="skuPrefix">
        <el-input v-model="relationForm.skuPrefix" maxlength="50" placeholder="请输入平台SKU前缀"/>
      </el-form-item>
      <template v-else-if="relationForm.bindMode === 'specify'">
        <el-form-item label="仓库编码" prop="warehouseCode">
          <el-input v-model="relationForm.warehouseCode" type="textarea" :rows="3" maxlength="500"
                    placeholder="多个值可用回车、空格或英文逗号分隔"/>
        </el-form-item>
        <el-form-item label="平台SKU" prop="platformSku">
          <el-input v-model="relationForm.platformSku" type="textarea" :rows="3" maxlength="500"
                    placeholder="多个值可用回车、空格或英文逗号分隔"/>
        </el-form-item>
      </template>
    </el-form>
    <template #footer>
      <el-button @click="relationDialog.visible = false">取消</el-button>
      <el-button type="primary" :loading="relationSaving" @click="submitRelation">提交</el-button>
    </template>
  </el-dialog>
</template>

<script>
export default {
  name: "AMZ发货仓"
};
</script>

<script setup>
import {computed, nextTick, onMounted, reactive, ref, toRefs} from 'vue';
import {ElMessage, ElMessageBox} from 'element-plus';
import {DocumentCopy, QuestionFilled} from '@element-plus/icons-vue';
import {copyText, dateTimesFormat} from '@/utils/index.js';
import supplySourceApi from '@/api/erp/amz_supply_source/supplySourceApi.js';
import orderRuleApi from '@/api/erp/order/orderRuleApi.js';

const sourceTableRef = ref();
const relationTableRef = ref();
const sourceFormRef = ref();
const relationFormRef = ref();
const activeTab = ref('relation');
const multiPreviewLimit = 3;

function emptySourceForm() {
  return {
    id: undefined,
    supplySourceId: '',
    supplySourceCode: '',
    alias: '',
    countryCode: '',
    stateOrRegion: '',
    city: '',
    addressLine1: '',
    addressLine2: '',
    addressLine3: '',
    postalCode: '',
    status: 1,
  };
}

function emptyRelationForm() {
  return {
    id: undefined,
    shopAuthId: undefined,
    supplySourceId: undefined,
    bindMode: 'none',
    skuPrefix: '',
    warehouseCode: '',
    platformSku: '',
  };
}

const state = reactive({
  sourceIds: [],
  sourceMultiple: true,
  relationIds: [],
  relationMultiple: true,
  sourceSaving: false,
  relationSaving: false,
  shopOptions: [],
  sourceOptions: [],
  countryOptions: [],
  sourceTable: {records: [], total: 0},
  relationTable: {records: [], total: 0},
  sourceDialog: {visible: false},
  relationDialog: {visible: false},
  sourceQuery: {
    supplySourceCode: '',
    alias: '',
    countryCode: '',
    status: undefined,
  },
  relationQuery: {
    shopAuthId: undefined,
    supplySourceId: undefined,
    keyword: '',
  },
  sourceForm: emptySourceForm(),
  relationForm: emptyRelationForm(),
  sourceRules: {
    alias: [{required: true, message: '请输入发货仓', trigger: 'blur'}],
    supplySourceId: [{required: true, message: '请输入S2 ID', trigger: 'blur'}],
    supplySourceCode: [{required: true, message: '请输入S2 代码', trigger: 'blur'}],
    status: [{required: true, message: '请选择状态', trigger: 'change'}],
  },
  relationRules: {
    shopAuthId: [{required: true, message: '请选择店铺', trigger: 'change'}],
    supplySourceId: [{required: true, message: '请选择发货仓', trigger: 'change'}],
    skuPrefix: [{
      validator: (rule, value, callback) => {
        if (state.relationForm.bindMode === 'prefix' && !(value || '').trim()) {
          callback(new Error('请输入SKU前缀'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    }],
    warehouseCode: [{
      validator: (rule, value, callback) => {
        if (state.relationForm.bindMode !== 'specify') {
          callback();
          return;
        }
        const warehouse = (value || '').trim();
        const sku = (state.relationForm.platformSku || '').trim();
        if (!warehouse && !sku) {
          callback(new Error('请填写仓库编码或平台SKU'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    }],
    platformSku: [{
      validator: (rule, value, callback) => {
        if (state.relationForm.bindMode !== 'specify') {
          callback();
          return;
        }
        const warehouse = (state.relationForm.warehouseCode || '').trim();
        const sku = (value || '').trim();
        if (!warehouse && !sku) {
          callback(new Error('请填写仓库编码或平台SKU'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    }],
  },
});

const {
  sourceMultiple,
  relationMultiple,
  sourceSaving,
  relationSaving,
  shopOptions,
  sourceOptions,
  countryOptions,
  sourceTable,
  relationTable,
  sourceDialog,
  relationDialog,
  sourceQuery,
  relationQuery,
  sourceForm,
  relationForm,
  sourceRules,
  relationRules,
} = toRefs(state);

const formShopOptions = computed(() => withCurrentOption(state.shopOptions, state.relationForm.shopAuthId, {
  id: state.relationForm.shopAuthId,
  shopId: '当前店铺',
}));

const formSourceOptions = computed(() => withCurrentOption(state.sourceOptions, state.relationForm.supplySourceId, {
  id: state.relationForm.supplySourceId,
  supplySourceCode: '当前发货仓',
  status: 1,
}));

const formCountryOptions = computed(() => {
  const current = displayCountryCode(state.sourceForm.countryCode);
  if (!current || state.countryOptions.some(item => item.code === current)) {
    return state.countryOptions;
  }
  return [{code: current, name: current}, ...state.countryOptions];
});

onMounted(() => {
  loadOptions();
  loadCountries();
  nextTick(() => {
    sourceTableRef.value.loadTable();
    relationTableRef.value.loadTable();
  });
});

function loadCountries() {
  orderRuleApi.getCountryList().then(res => {
    const list = Array.isArray(res.data) ? res.data : [];
    const seen = new Set();
    state.countryOptions = list.filter(item => {
      if (!item || !item.code) {
        return false;
      }
      item.code = displayCountryCode(item.code);
      if (seen.has(item.code)) {
        return false;
      }
      seen.add(item.code);
      return true;
    });
  });
}

function displayCountryCode(code) {
  const text = String(code || '').trim();
  return text.toUpperCase() === 'UK' ? 'GB' : text;
}

function countryOptionLabel(item) {
  if (!item) {
    return '';
  }
  const code = displayCountryCode(item.code);
  if (!item.name) {
    return code;
  }
  return String(item.name).replace(/^UK\b/i, 'GB');
}

function countryLabel(code) {
  if (!code) {
    return '-';
  }
  const matched = state.countryOptions.find(item => String(item.code).toUpperCase() === String(code).toUpperCase());
  return matched ? countryOptionLabel(matched) : displayCountryCode(code);
}

function loadOptions() {
  supplySourceApi.shopOptions().then(res => {
    state.shopOptions = Array.isArray(res.data) ? res.data : [];
  });
  supplySourceApi.sourceOptions().then(res => {
    state.sourceOptions = Array.isArray(res.data) ? res.data : [];
  });
}

function shopLabel(item) {
  if (!item) {
    return '';
  }
  const main = item.shopId || item.id;
  const extra = [item.region, item.sellerName, item.platformCode].filter(Boolean);
  return extra.length ? `${main} / ${extra.join(' / ')}` : String(main);
}

function sourceLabel(item) {
  if (!item) {
    return '';
  }
  const name = item.alias ? item.alias : item.supplySourceCode;
  return item.status === 0 ? `${name}（已禁用）` : name;
}

function withCurrentOption(list, id, fallback) {
  if (id == null || list.some(item => item.id === id)) {
    return list;
  }
  return [fallback, ...list];
}

function formatAddress(row) {
  return [row.addressLine1, row.addressLine2, row.addressLine3].filter(Boolean).join(' ');
}

function multiItems(value) {
  if (!value) {
    return [];
  }
  return String(value)
      .split(/[,\s]+/)
      .map(item => item.trim())
      .filter(Boolean);
}

function toMultiline(value) {
  return multiItems(value).join('\n');
}

function multiPreview(value) {
  return multiItems(value).slice(0, multiPreviewLimit).join('\n');
}

function getWarehouseAddress(row) {
  const cityStateZip = [row.city, row.stateOrRegion, row.postalCode].filter(Boolean).join(', ');
  const parts = [
    row.addressLine1 || '',
    row.addressLine2 || '',
    row.addressLine3 || '',
    cityStateZip,
    displayCountryCode(row.countryCode),
  ];
  return parts.filter(Boolean).join('\n');
}

function onTabChange() {
  nextTick(() => {
    const table = activeTab.value === 'source' ? sourceTableRef.value : relationTableRef.value;
    table?.doLayout?.();
  });
}

function querySource() {
  sourceTableRef.value.loadTable();
}

function resetSourceQuery() {
  state.sourceQuery.supplySourceCode = '';
  state.sourceQuery.alias = '';
  state.sourceQuery.countryCode = '';
  state.sourceQuery.status = undefined;
  sourceTableRef.value.clearSort();
  querySource();
}

function loadSourceTable(data) {
  const status = state.sourceQuery.status;
  supplySourceApi.pageSource({
    currentpage: data.currentpage,
    pagesize: data.pagesize,
    sort: data.sort,
    order: data.order,
    supplySourceCode: trimOrUndefined(state.sourceQuery.supplySourceCode),
    alias: trimOrUndefined(state.sourceQuery.alias),
    countryCode: trimOrUndefined(state.sourceQuery.countryCode),
    status: status === 0 || status === 1 ? status : undefined,
  }).then(res => {
    const page = res.data || {};
    state.sourceTable.records = page.records || [];
    state.sourceTable.total = page.total || 0;
  }).catch(() => {
    state.sourceTable.records = [];
    state.sourceTable.total = 0;
  });
}

function onSourceSelection(selection) {
  state.sourceIds = selection.map(item => item.id);
  state.sourceMultiple = !selection.length;
}

function openSourceAdd() {
  state.sourceForm = emptySourceForm();
  state.sourceDialog.visible = true;
}

function openSourceEdit(row) {
  state.sourceForm = {
    id: row.id,
    supplySourceId: row.supplySourceId || '',
    supplySourceCode: row.supplySourceCode || '',
    alias: row.alias || '',
    countryCode: displayCountryCode(row.countryCode),
    stateOrRegion: row.stateOrRegion || '',
    city: row.city || '',
    addressLine1: row.addressLine1 || '',
    addressLine2: row.addressLine2 || '',
    addressLine3: row.addressLine3 || '',
    postalCode: row.postalCode || '',
    status: row.status === 0 ? 0 : 1,
  };
  state.sourceDialog.visible = true;
}

function submitSource() {
  sourceFormRef.value.validate((valid) => {
    if (!valid) {
      return;
    }
    const payload = {
      id: state.sourceForm.id,
      supplySourceId: (state.sourceForm.supplySourceId || '').trim(),
      supplySourceCode: (state.sourceForm.supplySourceCode || '').trim(),
      alias: (state.sourceForm.alias || '').trim(),
      countryCode: displayCountryCode(state.sourceForm.countryCode),
      stateOrRegion: trimOrUndefined(state.sourceForm.stateOrRegion) || '',
      city: trimOrUndefined(state.sourceForm.city) || '',
      addressLine1: trimOrUndefined(state.sourceForm.addressLine1) || '',
      addressLine2: trimOrUndefined(state.sourceForm.addressLine2) || '',
      addressLine3: trimOrUndefined(state.sourceForm.addressLine3) || '',
      postalCode: trimOrUndefined(state.sourceForm.postalCode) || '',
      status: state.sourceForm.status,
    };
    state.sourceSaving = true;
    const request = payload.id ? supplySourceApi.updateSource(payload) : supplySourceApi.saveSource(payload);
    request.then(() => {
      ElMessage.success('保存成功');
      state.sourceDialog.visible = false;
      loadOptions();
      querySource();
      queryRelation();
    }).catch(() => {
    }).finally(() => {
      state.sourceSaving = false;
    });
  });
}

function confirmSourceDelete(row) {
  supplySourceApi.removeSource(row.id).then(() => {
    ElMessage.success('删除成功');
    loadOptions();
    querySource();
  });
}

function handleSourceBatchDelete() {
  batchDelete(state.sourceIds, supplySourceApi.removeSource, () => {
    loadOptions();
    querySource();
  });
}

function queryRelation() {
  relationTableRef.value.loadTable();
}

function resetRelationQuery() {
  state.relationQuery.shopAuthId = undefined;
  state.relationQuery.supplySourceId = undefined;
  state.relationQuery.keyword = '';
  relationTableRef.value.clearSort();
  queryRelation();
}

function loadRelationTable(data) {
  supplySourceApi.pageRelation({
    currentpage: data.currentpage,
    pagesize: data.pagesize,
    sort: data.sort,
    order: data.order,
    shopAuthId: state.relationQuery.shopAuthId || undefined,
    supplySourceId: state.relationQuery.supplySourceId || undefined,
    keyword: trimOrUndefined(state.relationQuery.keyword),
  }).then(res => {
    const page = res.data || {};
    state.relationTable.records = page.records || [];
    state.relationTable.total = page.total || 0;
  }).catch(() => {
    state.relationTable.records = [];
    state.relationTable.total = 0;
  });
}

function onRelationSelection(selection) {
  state.relationIds = selection.map(item => item.id);
  state.relationMultiple = !selection.length;
}

function onBindModeChange() {
  relationFormRef.value?.clearValidate(['skuPrefix', 'warehouseCode', 'platformSku']);
}

function openRelationAdd() {
  state.relationForm = emptyRelationForm();
  state.relationDialog.visible = true;
}

function openRelationEdit(row) {
  const hasPrefix = !!(row.skuPrefix && String(row.skuPrefix).trim());
  const hasSpecify = !!((row.warehouseCode && String(row.warehouseCode).trim())
      || (row.platformSku && String(row.platformSku).trim()));
  if (hasPrefix && hasSpecify) {
    ElMessage.warning('当前记录同时填写了两种特殊规则，保存时只会保留当前选中的规则');
  }
  state.relationForm = {
    id: row.id,
    shopAuthId: row.shopAuthId,
    supplySourceId: row.supplySourcePk,
    bindMode: hasPrefix ? 'prefix' : (hasSpecify ? 'specify' : 'none'),
    skuPrefix: row.skuPrefix || '',
    warehouseCode: toMultiline(row.warehouseCode),
    platformSku: toMultiline(row.platformSku),
  };
  state.relationDialog.visible = true;
}

function submitRelation() {
  relationFormRef.value.validate((valid) => {
    if (!valid) {
      return;
    }
    const mode = state.relationForm.bindMode;
    const payload = {
      id: state.relationForm.id,
      shopAuthId: state.relationForm.shopAuthId,
      supplySourceId: state.relationForm.supplySourceId,
      skuPrefix: mode === 'prefix' ? (state.relationForm.skuPrefix || '').trim() : '',
      warehouseCode: mode === 'specify' ? (state.relationForm.warehouseCode || '').trim() : '',
      platformSku: mode === 'specify' ? (state.relationForm.platformSku || '').trim() : '',
    };
    state.relationSaving = true;
    const request = payload.id ? supplySourceApi.updateRelation(payload) : supplySourceApi.saveRelation(payload);
    request.then(() => {
      ElMessage.success('保存成功');
      state.relationDialog.visible = false;
      queryRelation();
    }).catch(() => {
    }).finally(() => {
      state.relationSaving = false;
    });
  });
}

function confirmRelationDelete(row) {
  supplySourceApi.removeRelation(row.id).then(() => {
    ElMessage.success('删除成功');
    queryRelation();
  });
}

function handleRelationBatchDelete() {
  batchDelete(state.relationIds, supplySourceApi.removeRelation, queryRelation);
}

function batchDelete(ids, remove, refresh) {
  if (!ids.length) {
    ElMessage.warning('请选择要删除的记录');
    return;
  }
  ElMessageBox.confirm(`确定要删除选中的 ${ids.length} 条记录吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => Promise.all(ids.map(id => remove(id)))).then(() => {
    ElMessage.success('删除成功');
    refresh();
  }).catch((err) => {
    if (err === 'cancel' || err === 'close') {
      return;
    }
    refresh();
  });
}

function trimOrUndefined(value) {
  const text = (value || '').trim();
  return text || undefined;
}
</script>

<style scoped>
.con-header {
  background: #fff;
  padding: 12px 12px 0;
  border-radius: 8px;
  margin-bottom: 12px;
}

.con-header .el-form--inline .el-form-item {
  margin-right: 12px;
  margin-bottom: 12px;
}

.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row-actions :deep(.el-button) {
  margin-left: 0;
}

.sub-text {
  color: #909399;
  font-size: 12px;
  line-height: 18px;
}

.rule-form-item :deep(.el-form-item__label) {
  align-items: center;
  height: 32px;
}

.rule-form-item :deep(.el-form-item__content) {
  align-items: center;
  min-height: 32px;
}

.rule-label {
  display: inline-flex;
  align-items: center;
  height: 32px;
}

.rule-label :deep(.el-tooltip__trigger) {
  display: inline-flex;
  align-items: center;
  height: 32px;
}

.rule-help {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: 4px;
  cursor: help;
  font-size: 14px;
}

.warehouse-link {
  height: auto;
  padding: 0;
  white-space: normal;
  text-align: left;
  line-height: 18px;
}

.address-text,
.multi-text {
  white-space: pre-line;
  line-height: 18px;
}

.multi-cell {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.multi-more {
  height: auto;
  padding: 0;
  margin-top: 2px;
}

.multi-pop {
  max-height: 240px;
  overflow: auto;
}

.multi-pop-item {
  line-height: 22px;
  word-break: break-all;
}

.address-copy {
  cursor: pointer;
  color: #409EFF;
  margin-top: 2px;
  flex-shrink: 0;
}

.table-panel :deep(.el-pagination) {
  margin-top: 12px;
}
</style>
