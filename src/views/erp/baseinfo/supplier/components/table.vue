<template>
  <div class="supplier-table-wrap" ref="tableWrapRef">
  <GlobalTable ref="globalTable" :tableData="tableData" :height="tableHeight" @loadTable="loadTableData" :stripe="false" :border="true" style="width: 100%;">
    <template #field>
      <el-table-column label="序号" prop="Serialnumber" type="index" align="center"  width="50" sortable="custom" ></el-table-column>
      <el-table-column label="供应商代号" prop="supplierCode"  align="center"  width="150" sortable="custom" ></el-table-column>
      <el-table-column label="供应商中文名称" prop="supplierNameCn" align="left" header-align="center" width="200" sortable="custom" ></el-table-column>
      <el-table-column label="供应商英文名称" prop="supplierNameEn" align="left" width="150"  sortable="custom" ></el-table-column>
      <el-table-column label="产品线" prop="lineName" align="center" width="200" sortable="custom" class-name="line-name-column">
        <template #default="scope">
          <div v-for="(item, index) in splitLineNames(scope.row.lineName)" :key="index">{{ item }}</div>
        </template>
      </el-table-column>
      <el-table-column label="采购" prop="lineName" width="120" align="center" sortable="custom" class-name="line-name-column">
        <template #default="scope">
          <div v-for="(item, index) in splitLineNames(scope.row.purchaseNames)" :key="index">{{ item }}</div>
        </template>
      </el-table-column>
      <el-table-column label="工厂业务中文名称" width="180" align="left" header-align="center" prop="factoryBusinessCn"></el-table-column>
      <el-table-column label="工厂业务英文文名称" show-overflow-tooltip align="left" header-align="center" width="180" prop="factoryBusinessEn"></el-table-column>
      <el-table-column label="工厂业务联系电话" show-overflow-tooltip align="center"  width="180" prop="factoryContactNumber"></el-table-column>
      <el-table-column label="工厂业务联系邮箱" show-overflow-tooltip align="center"  width="180" prop="factoryContactEmail"></el-table-column>
      <el-table-column label="装运港口1" show-overflow-tooltip align="center" width="120" prop="port1"></el-table-column>
      <el-table-column label="装运港口2" align="center" width="120" prop="port2"></el-table-column>
      <el-table-column label="装运港口3" align="center" width="120" prop="port3"></el-table-column>
<!--      <el-table-column label="创建人" width="100" prop="createUserName"></el-table-column>-->
      <el-table-column label="是否启用" align="center" width="80" prop="status">
        <template #default="scope">
          <span style="color: green" v-if="scope.row.status === 1">是</span>
          <span style="color: red" v-else>否</span>
        </template>
      </el-table-column>
      <el-table-column label="条款" width="80" align="center" prop="terms">
        <template #default="scope">
          <el-popover placement="left" :width="480" trigger="hover">
            <template #reference>
              <el-icon class="terms-view-icon" @mouseenter="viewTerms(scope.row)">
                <View/>
              </el-icon>
            </template>
            <div class="terms-popover">
              <div class="terms-popover-header">{{ scope.row.supplierNameCn }} 的合同条款</div>
              <template v-if="viewTermsData.length">
                <div v-for="(item, index) in viewTermsData" :key="index" class="terms-view-item">
                  <span class="terms-view-index">{{ index + 1 }}</span>
                  <span class="terms-view-content">{{ item }}</span>
                </div>
              </template>
              <el-empty v-else description="暂无合同条款" :image-size="60"/>
            </div>
          </el-popover>
        </template>
      </el-table-column>

      <el-table-column label="操作" align="center"  width="100"  fixed="right" >
        <template #default='scope'>
          <el-space>
            <el-button @click="handleDetails(scope.row)" type="primary" link>编辑</el-button>
            <el-dropdown :hide-on-click="false">
				  <span class="el-dropdown-link">
				    <more-one class="ic-cen" theme="outline" size="16" fill="#333" :strokeWidth="3"/>
				  </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="rowRemove(scope.row)">删除</el-dropdown-item>
                  <el-dropdown-item v-if="scope.row.status === 1" @click="changeStatus(scope.row,0)">停用</el-dropdown-item>
                  <el-dropdown-item v-if="scope.row.status === 0" @click="changeStatus(scope.row,1)">启用</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </el-space>
        </template>
      </el-table-column>
    </template>
  </GlobalTable>
  </div>

  <el-dialog
      v-model="dialogVisible"
      title="查看/编辑供应商"
      width="1200px"
      top="4vh"
      class="supplier-dialog"
  >
    <el-tabs v-model="activeTab">
      <el-tab-pane label="基础信息" name="basic">
    <el-form
        ref="dataFormRef"
        :model="formData"
        :rules="rules"
        :inline="true"
        label-width="150px"
    >
      <el-row>
        <el-col :span="24">
          <h3>产品线</h3>
        </el-col>
      </el-row>
      <el-row :gutter="10">
        <el-col :span="24">
          <el-form-item label="产品线" style="width: 100% !important;">
            <el-select v-model="formData.lineIds" multiple filterable clearable collapse-tags
                       collapse-tags-tooltip placeholder="请选择产品线" style="width: 100%">
              <el-option v-for="item in lineOptions" :key="item.lineId" :label="item.lineName" :value="item.lineId"/>
            </el-select>
            <div v-if="(formData.lineIds || []).length" class="selected-line-tags">
              <el-tag v-for="lineId in (formData.lineIds || [])" :key="lineId" closable @close="removeLine(lineId)">
                {{ getLineName(lineId) }}
              </el-tag>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <h3>基本信息</h3>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8" >
          <el-form-item style="width: 100% !important;" label="供应商中文名" prop="supplierNameCn">
            <el-input v-model="formData.supplierNameCn" placeholder="请输入供应商中文名" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="供应商英文名" prop="supplierNameEn">
            <el-input v-model="formData.supplierNameEn" placeholder="请输入供应商英文名" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="供应商代号" prop="supplierCode">
            <el-input v-if="formData.id" disabled v-model="formData.supplierCode" placeholder="请输入供应商代号" />
            <el-input v-else  v-model="formData.supplierCode" placeholder="请输入供应商代号" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="工厂业务中文名" prop="factoryBusinessCn">
            <el-input v-model="formData.factoryBusinessCn" placeholder="请输入工厂业务中文名" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="工厂业务英文名" prop="factoryBusinessEn">
            <el-input v-model="formData.factoryBusinessEn" placeholder="请输入工厂业务英文名" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="工厂业务联系电话" prop="factoryContactNumber">
            <el-input v-model="formData.factoryContactNumber" placeholder="请输入工厂业务联系电话" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="工厂业务联系邮箱" prop="factoryContactEmail">
            <el-input v-model="formData.factoryContactEmail" placeholder="请输入工厂业务联系邮箱" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="工厂地址" prop="address">
            <el-input  v-model="formData.address" placeholder="请输入工厂地址" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="订金比例" prop="depositRatio">
            <div class="deposit-field">
              <el-switch
                  v-model="formData.needDepositFlag"
                  :active-value="1"
                  :inactive-value="0"
                  active-text="是"
                  inactive-text="否"
                  @change="onNeedDepositChange"
              />
              <el-input
                  v-if="formData.needDepositFlag === 1"
                  v-model="formData.depositRatio"
                  placeholder="比例(%)"
                  class="deposit-input"
                  style="width: 110px"
              />
            </div>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="24">
          <h3>港口信息</h3>
        </el-col>
      </el-row>

      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="装运港口1" prop="port1">
            <el-input v-model="formData.port1" placeholder="请输入装运港口1" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="装运港口2" prop="port2">
            <el-input v-model="formData.port2" placeholder="请输入装运港口2" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="装运港口3" prop="port3">
            <el-input v-model="formData.port3" placeholder="请输入装运港口3" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row>
        <el-col :span="24">
          <h3>收款信息一</h3>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="收款人" prop="receiver1">
            <el-input v-model="formData.receiver1" placeholder="请输入收款人" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="收款人地址" prop="receiverAddress1">
            <el-input v-model="formData.receiverAddress1" placeholder="请输入收款人地址" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="币种" prop="currency1">
            <el-select v-model="formData.currency1" placeholder="请选择币种" clearable filterable style="width: 100%">
              <el-option v-for="item in currencyOptions" :key="item.name" :label="item.name" :value="item.name"/>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="收款账号" prop="receivePaymentNumber1">
            <el-input v-model="formData.receivePaymentNumber1" placeholder="请输入收款账号" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="银行名称" prop="bankName1">
            <el-input v-model="formData.bankName1" placeholder="请输入银行名称" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="SWIFT代码" prop="swiftCode1">
            <el-input v-model="formData.swiftCode1" placeholder="请输入SWIFT代码" />
          </el-form-item>
        </el-col>
      </el-row>
        <el-row :gutter="10" >
          <el-col :span="8">
            <el-form-item style="width: 100% !important;" label="银行地址" prop="bankAddress1">
              <el-input v-model="formData.bankAddress1" placeholder="请输入银行地址" />
            </el-form-item>
          </el-col>
        </el-row>
      <el-row>
        <el-col :span="24">
          <h3>收款信息二</h3>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="收款人" prop="receiver2">
            <el-input v-model="formData.receiver2" placeholder="请输入收款人" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="收款人地址" prop="receiverAddress2">
            <el-input v-model="formData.receiverAddress2" placeholder="请输入收款人地址" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="币种" prop="currency2">
            <el-select v-model="formData.currency2" placeholder="请选择币种" clearable filterable style="width: 100%">
              <el-option v-for="item in currencyOptions" :key="item.name" :label="item.name" :value="item.name"/>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="收款账号" prop="receivePaymentNumber2">
            <el-input v-model="formData.receivePaymentNumber2" placeholder="请输入收款账号" />
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="银行名称" prop="bankName2">
            <el-input v-model="formData.bankName2" placeholder="请输入银行名称" />
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="SWIFT代码" prop="swiftCode2">
            <el-input v-model="formData.swiftCode2" placeholder="请输入SWIFT代码" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="银行地址" prop="bankAddress2">
            <el-input v-model="formData.bankAddress2" placeholder="请输入银行地址" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="24">
          <h3>公司信息</h3>
        </el-col>
      </el-row>

      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="社会信息代码" prop="creditCode">
            <el-input v-model="formData.creditCode" placeholder="请输入社会信息代码" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="注册资本" prop="registeredCapital">
            <el-input v-model="formData.registeredCapital" placeholder="请输入注册资本" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="成立日期" prop="establishDate">
            <el-date-picker v-model="formData.establishDate" type="date" value-format="YYYY-MM-DD"
                            placeholder="请选择成立日期" style="width: 100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="10" >
        <el-col :span="8">
          <el-form-item style="width: 100% !important;" label="营业期限" prop="businessTerm">
            <el-input v-model="formData.businessTerm" placeholder="请输入营业期限" />
          </el-form-item>
        </el-col>

      </el-row>

      <el-row>
        <el-col :span="24">
          <h3>备注信息</h3>
        </el-col>
      </el-row>

      <el-row :gutter="10" >
        <el-col :span="24">
          <el-form-item style="width: 100% !important;" label="备注" prop="creditCode">
            <el-input type="textarea" v-model="formData.remark1" :rows="2" placeholder="备注" />
          </el-form-item>
        </el-col>
      </el-row>


    </el-form>
      </el-tab-pane>
      <el-tab-pane label="合同条款" name="terms">
        <el-row style="margin-bottom: 10px">
          <el-col :span="24">
            <span style="margin-right: 10px;">条款模板</span>
            <el-select v-model="selectedTempId" placeholder="选择条款模板后自动填充条款内容" clearable filterable
                       style="width: 420px" @change="handleTempChange">
              <el-option v-for="item in tempOptions" :key="item.id"
                         :label="item.tempName + (item.tempCode ? '（' + item.tempCode + '）' : '')" :value="item.id"/>
            </el-select>
            <span style="margin-right: 10px; margin-left: 20px;">新增条款</span>
            <el-select v-model="selectedTermId" placeholder="选择条款后追加到列表末尾" clearable filterable
                       style="width: 420px" @change="handleTermAdd">
              <el-option v-for="item in termOptions" :key="item.id" :label="item.content" :value="item.id"/>
            </el-select>
          </el-col>
        </el-row>
        <el-row v-for="(term, index) in formData.contractTerms" :key="index" style="margin-bottom: 10px">
          <el-col :span="24">
            <div class="term-item">
              <el-input v-model="formData.contractTerms[index]" placeholder="请输入条款内容" maxlength="1000"/>
              <el-button :icon="ArrowUp" :disabled="index === 0" title="上移" @click="moveTerm(index, -1)"/>
              <el-button :icon="ArrowDown" :disabled="index === formData.contractTerms.length - 1" title="下移" @click="moveTerm(index, 1)"/>
              <el-button :icon="Delete" title="删除" @click="removeTerm(index)"/>
            </div>
          </el-col>
        </el-row>
        <el-button type="primary" plain :icon="Plus" @click="addTerm">增加条款</el-button>
      </el-tab-pane>
    </el-tabs>
    <template #footer>
	     <span class="dialog-footer">
	       <el-button type="primary" v-hasPerm="'sys:supplier:add'" :loading="state.submitLoading" @click="editSupplier">提 交</el-button>
		   <el-button @click="cancel">取 消</el-button>
	     </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {onMounted, onBeforeUnmount, reactive, ref, toRefs, nextTick} from "vue"
import {MoreOne} from '@icon-park/vue-next';
import {ArrowUp, ArrowDown, Delete, Plus, View} from '@element-plus/icons-vue';
import {ElForm, ElMessage, ElMessageBox} from 'element-plus'
import customerApi from '@/api/erp/material/customerApi.js';
import {selectDeptUserList} from "@/api/sys/admin/user";
import contractTempApi from '@/api/erp/purchase/contract/contractTempApi.js';
import {listDictsByCode} from '@/api/sys/admin/dict';
import lineApi from "@/api/erp/line/line.js";

let detailsRef =ref()
let activeTab = ref('basic')
let tempOptions = ref([])
let currencyOptions = ref([])
let lineOptions = ref([])
let selectedLineIds = ref([])
let selectedTempId = ref(null)
let termOptions = ref([])
let selectedTermId = ref(null)
let viewTermsData = ref([])
let globalTable=ref()
const tableWrapRef = ref()
const tableHeight = ref(360)
let tableResizeObserver = null
const dataFormRef = ref(ElForm);
let state = reactive({
  tableData: {records:[],total:0},
  selectRows:[],
  userList: [],
  dialogVisible:false,
  submitLoading: false,
  formData: {
    name: '',
    number: 1,
    lineIds: [],
    depositRatio: 0,
    needDepositFlag: 0,
  },
  rules: {
    supplierNameCn: [{ required: true, message: '请输入供应商中文名称', trigger: 'blur' }],
    supplierNameEn: [{ required: true, message: '请输入供应商英文名称', trigger: 'blur' }],
    supplierCode: [{ required: true, message: '请输入供应商编码', trigger: 'blur' }],
    factoryBusinessCn: [{ required: true, message: '请输入工厂业务中文名称', trigger: 'blur' }],
    factoryBusinessEn: [{ required: true, message: '请输入工厂业务英文文名称', trigger: 'blur' }],
    factoryContactNumber: [{ required: true, message: '请输入工厂联系电话', trigger: 'blur' }],
    factoryContactEmail: [{ required: true, message: '请输入工厂联系邮箱' ,trigger: 'blur' }],
    address: [{ required: true, message: '请输入工厂地址' ,trigger: 'blur' }],
    port1: [{ required: true, message: '请输入装运港口1' ,trigger: 'blur' }],
    receiver1: [{ required: true, message: '请输入收款人' ,trigger: 'blur' }],
    receiverAddress1: [{ required: true, message: '请输入收款人地址' ,trigger: 'blur' }],
    currency1: [{ required: true, message: '请选择币种' ,trigger: 'change' }],
    receivePaymentNumber1: [{ required: true, message: '请输入收款账号' ,trigger: 'blur' }],
    bankName1: [{ required: true, message: '请输入银行名称' ,trigger: 'blur' }],
    swiftCode1: [{ required: true, message: '请输入SWIFT代码' ,trigger: 'blur' }],
    bankAddress1: [{ required: true, message: '请输入银行地址' ,trigger: 'blur' }],
    depositRatio: [{
      validator: (rule, value, callback) => {
        if (Number(state.formData.needDepositFlag) !== 1) {
          callback()
          return
        }
        if (value === '' || value === null || value === undefined) {
          callback(new Error('请输入订金比例'))
          return
        }
        if (!/^\d+(\.\d+)?$/.test(String(value).trim())) {
          callback(new Error('订金必须为数字'))
          return
        }
        callback()
      },
      trigger: 'blur',
    }],
  },
})
let {
  tableData,formData,rules,selectRows,dialogVisible
} =toRefs(state);
defineExpose({
  state,
  loadData,
  openAddDialog,
})
let emits = defineEmits(['handleEdit'])
function handleSelect(rows){
  state.selectRows =rows;
}

function syncNeedDepositFlag(row){
  if (row && (row.needDepositFlag === 0 || row.needDepositFlag === 1)) {
    state.formData.needDepositFlag = Number(row.needDepositFlag)
  } else {
    const ratio = row && row.depositRatio
    state.formData.needDepositFlag = (ratio !== '' && ratio !== null && ratio !== undefined && Number(ratio) !== 0) ? 1 : 0
  }
  if (Number(state.formData.needDepositFlag) !== 1) {
    state.formData.depositRatio = 0
  }
}

function onNeedDepositChange(val){
  if (Number(val) !== 1) {
    state.formData.needDepositFlag = 0
    state.formData.depositRatio = 0
    nextTick(() => {
      dataFormRef.value && dataFormRef.value.clearValidate('depositRatio')
    })
  } else {
    state.formData.needDepositFlag = 1
    if (state.formData.depositRatio === 0 || state.formData.depositRatio === '0') {
      state.formData.depositRatio = ''
    }
  }
}

function editSupplier(){
  dataFormRef.value.validate((isValid) => {
    if (!isValid) {
      return
    }
    state.submitLoading = true
    // 选择“否”时订金比例置 0，并允许提交
    if (Number(state.formData.needDepositFlag) !== 1) {
      state.formData.needDepositFlag = 0
      state.formData.depositRatio = 0
    } else {
      state.formData.needDepositFlag = 1
    }
    state.formData.contractTerms = (state.formData.contractTerms || []).filter(item => item && item.trim());
    customerApi.editSupplier(state.formData).then(res=>{
      ElMessage.success('操作成功');
      state.dialogVisible = false
      loadData();
    }).finally(() => {
      state.submitLoading = false
    })
  })
}

// 加载条款模板下拉选项
function loadTempOptions(){
  contractTempApi.list({currentpage: 1, pagesize: 500}).then(page => {
    tempOptions.value = page.records || []
  })
}

// 币种下拉（全局字典 CURRENCY_SYMBOLS，取字典项名称）
function loadCurrencyOptions(){
  listDictsByCode('CURRENCY_SYMBOLS').then(res => {
    currencyOptions.value = res.data || []
  })
}

// 产品线下拉（与采购规划页一致）
function loadLineOptions(){
  lineApi.userLineRelation({}).then(res => {
    lineOptions.value = res.data || []
  })
}

// 移除已选产品线标签，与下拉联动
function removeLine(lineId){
  const ids = Array.isArray(formData.value.lineIds) ? formData.value.lineIds : []
  formData.value.lineIds = ids.filter(id => id !== lineId)
}

// 根据lineId取产品线名称
function getLineName(lineId){
  const line = lineOptions.value.find(item => item.lineId === lineId)
  return line ? line.lineName : lineId
}

// “产品线 / 采购”列内容拆分为多行展示：入参可能为数组（list），也可能为逗号拼接的字符串（兼容中英文逗号）
function splitLineNames(lineNames){
  if (lineNames === null || lineNames === undefined) {
    return []
  }
  const list = Array.isArray(lineNames) ? lineNames : [lineNames]
  return list
    .map(item => {
      if (item === null || item === undefined) return ''
      // 数组元素可能是对象（如 {lineId, lineName}），取名称字段
      if (typeof item === 'object') return item.lineName || item.name || item.label || ''
      return String(item)
    })
    .reduce((result, item) => result.concat(item.split(/[,，]/)), [])
    .map(item => item.trim())
    .filter(Boolean)
}

// 加载全部可用条款下拉选项
function loadTermOptions(){
  contractTempApi.listTerms({currentpage: 1, pagesize: 2000}).then(page => {
    termOptions.value = page.records || []
  })
}

// 选择模板后，通过接口获取模板条款，清空原有输入框后重新赋值，复制后内容可任意修改
function handleTempChange(tempId){
  if (!tempId) {
    return
  }
  contractTempApi.getTermsByTempId(tempId).then(terms => {
    state.formData.contractTerms = (terms || []).map(item => typeof item === 'string' ? item : item.content)
  })
}

// 选择条款后追加到列表末尾，追加后可任意修改
function handleTermAdd(termId){
  if (!termId) {
    return
  }
  let term = termOptions.value.find(item => item.id === termId)
  if (term) {
    if (!state.formData.contractTerms) {
      state.formData.contractTerms = []
    }
    state.formData.contractTerms.push(term.content)
  }
  // 重置选择，便于再次选择同一条款
  selectedTermId.value = null
}

function addTerm(){
  if (!state.formData.contractTerms) {
    state.formData.contractTerms = []
  }
  state.formData.contractTerms.push('')
}

function removeTerm(index){
  state.formData.contractTerms.splice(index, 1)
}

// 上移/下移调整条款排序
function moveTerm(index, offset){
  let list = state.formData.contractTerms
  let target = index + offset
  if (target < 0 || target >= list.length) {
    return
  }
  let current = list[index]
  list[index] = list[target]
  list[target] = current
}
function syncTableHeight(){
  const wrap = tableWrapRef.value
  if (!wrap) {
    return
  }
  const pager = wrap.querySelector('.el-pagination')
  const tableEl = wrap.querySelector('.el-table')
  const pagerHeight = pager ? pager.offsetHeight : 0
  const tableMargin = tableEl ? parseFloat(window.getComputedStyle(tableEl).marginBottom) || 0 : 0
  const next = Math.floor(wrap.clientHeight - pagerHeight - tableMargin)
  if (next > 160 && Math.abs(next - tableHeight.value) > 1) {
    tableHeight.value = next
  }
}

onMounted(()=>{
  selectDeptUserList({}).then(res=>{
    state.userList = res.data
  })
  loadTempOptions();
  loadTermOptions();
  loadCurrencyOptions();
  loadLineOptions();
  nextTick(() => {
    syncTableHeight()
    if (typeof ResizeObserver !== 'undefined' && tableWrapRef.value) {
      tableResizeObserver = new ResizeObserver(() => syncTableHeight())
      tableResizeObserver.observe(tableWrapRef.value)
    }
  })
})

onBeforeUnmount(() => {
  if (tableResizeObserver) {
    tableResizeObserver.disconnect()
    tableResizeObserver = null
  }
})

// 新增供应商：清空表单与条款等内容，Tab 回到基础信息
function openAddDialog(){
  state.formData = {contractTerms: [''], lineIds: [], depositRatio: 0, needDepositFlag: 0};
  activeTab.value = 'basic';
  selectedTempId.value = null;
  selectedTermId.value = null;
  selectedLineIds.value = [];
  state.dialogVisible = true;
  nextTick(() => {
    dataFormRef.value && dataFormRef.value.clearValidate();
  });
}

// 鼠标移入条款图标时，预览该供应商的合同条款
function viewTerms(row){
  viewTermsData.value = (row.contractTerms || []).filter(item => item && item.trim())
}

function handleDetails(row){
  state.dialogVisible = true;
  activeTab.value = 'basic';
  selectedTempId.value = null;
  selectedLineIds.value = row.lineIds || [];
  state.formData = {
    ...row,
    lineIds: Array.isArray(row.lineIds) ? row.lineIds : [],
    contractTerms: row.contractTerms || [''],
  };
  syncNeedDepositFlag(state.formData);
  nextTick(() => {
    dataFormRef.value && dataFormRef.value.clearValidate('depositRatio');
  });
}
function rowEdit(row){
  emits('handleEdit',row)
}


// 启用/停用供应商：调用 /erp/api/v1/supplier/update 更新状态
function changeStatus(row, flag){
  customerApi.updateSupplierStatus({id: row.id, status: flag}).then(() => {
    ElMessage.success(flag === 1 ? '启用成功' : '停用成功')
    loadData('')
  })
}

function rowRemove(rows){
  ElMessageBox.confirm(
      '确定要删除该条供应商信息吗',
      '删除供应商',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'warning',
      }
  )
      .then(() => {
        customerApi.deletecust({"ids":rows.id}).then((res)=>{
          if(res.code == 201){
            ElMessage.success('删除成功');
            loadData('');
          }else{
            ElMessage.error('删除失败');
          }
        });
      })
      .catch(() => {
        ElMessage.info('取消删除');
      })
}
function loadData(params){
  var data={};
  if(typeof params === 'string'){
    data.search = params;
  }else if(params){
    Object.assign(data, params);
  }
  globalTable.value.loadTable(data);
}
function loadTableData(data){
  customerApi.listSupplier(data).then((res)=>{
    state.tableData.records = res.data.records
    state.tableData.total =res.data.total
    nextTick(() => syncTableHeight())
  });
}

function submitForm() {
  dataFormRef.value.validate((isValid) => {
    if (isValid) {
      if (state.formData.id) {
        customerApi.saveData(state.formData).then((res)=>{
          ElMessage.success('修改成功');
          loadData('');
        });
      } else {
        customerApi.saveData(state.formData).then((res)=>{
          ElMessage.success('新增成功');
          loadData('');
        });
      }
      state.dialogVisible = false;
    }
  });
}
function cancel() {
  state.dialogVisible = false;
}
</script>

<style>
.supplier-table-wrap{
  flex: 1;
  height: 100%;
  min-height: 0;
}
.supplier-table-wrap .el-table__header th.el-table__cell,
.supplier-table-wrap .el-table__header th .cell{
  color: #000;
}
.term-item{
  display: flex;
  align-items: center;
  gap: 8px;
}
.term-item .el-input{
  flex: 1;
}
.term-item .el-button + .el-button{
  margin-left: 0;
}
.terms-view-icon{
  cursor: pointer;
  color: var(--el-color-primary);
  vertical-align: middle;
}
.terms-popover{
  max-height: 320px;
  overflow-y: auto;
}
.terms-popover-header{
  font-weight: 600;
  margin-bottom: 10px;
  color: #303133;
}
.terms-view-item{
  display: flex;
  gap: 8px;
  padding: 8px 10px;
  margin-bottom: 6px;
  background: #f5f7fa;
  border-radius: 4px;
  font-size: 13px;
  line-height: 1.6;
}
.terms-view-index{
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--el-color-primary);
  color: #fff;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.terms-view-content{
  color: #606266;
  word-break: break-all;
  white-space: pre-wrap;
}
/* 供应商弹窗布局压缩：收紧纵向间距避免出现滚动条 */
.supplier-dialog .el-dialog__body{
  padding: 12px 20px;
  max-height: calc(100vh - 16vh);
  overflow-y: auto;
}
/* tab 标题吸顶冻结，不随内容滚动（top 与 body 上边距对齐） */
.supplier-dialog .el-tabs__header{
  position: sticky;
  top: -12px;
  z-index: 10;
  background: #fff;
  margin-bottom: 8px;
}
.supplier-dialog .el-form-item{
  margin-bottom: 8px;
}
.supplier-dialog h3{
  margin: 0 0 6px;
  font-size: 14px;
  line-height: 20px;
}
.selected-line-tags{
  width: 100%;
  margin: 2px 0 0;
}
.selected-line-tags .el-tag{
  margin-right: 8px;
  margin-bottom: 4px;
}
/* “采购”列：内容按逗号分行展示，超长单词允许断行 */
.line-name-column .cell{
  word-break: break-all;
}
.deposit-field{
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}
.deposit-input{
  width: 110px;
  flex: none;
}
.deposit-input :deep(.el-input__inner),
.deposit-input :deep(.el-input__wrapper){
  padding-left: 8px;
  padding-right: 8px;
}
</style>
