<template>
	<GlobalTable ref="globalTable" :tableData="tableData"  height="calc(100vh - 198px)" @selectionChange='handleSelect' :defaultSort="{ prop: 'opttime', order: 'descending' }"  @loadTable="loadTableData" :stripe="false"  style="width: 100%;margin-bottom:16px;">
		<template #field>
		<el-table-column type="selection"></el-table-column>
    <el-table-column label="产品线名称" :show-overflow-tooltip="true" prop="lineName"   width="180"  ></el-table-column>
    <el-table-column label="主SKU" prop="mainSku" width="130"   ></el-table-column>
		<el-table-column label="工厂型号"   prop="model" width="130"   ></el-table-column>
		<el-table-column label="颜色"   prop="color" width="130"   ></el-table-column>
		<el-table-column label="产品配置" prop="skuConfig" width="130">
      <template #default="{ row }">
        <el-tooltip
          v-if="row.skuConfig"
          placement="top"
          :show-after="300"
          effect="dark"
          popper-class="sku-config-tooltip"
        >
          <template #content>
            <div class="sku-config-tooltip__content">{{ row.skuConfig }}</div>
          </template>
          <div class="sku-config-cell">{{ row.skuConfig }}</div>
        </el-tooltip>
        <span v-else>-</span>
      </template>
    </el-table-column>
		<el-table-column label="SKU信息" prop="chargePersonName" width="550">
      <template #default="scope">
        <el-table :data="scope.row.skuList" style="width: 100%">
          <el-table-column prop="sku" label="SKU" width="180" />
          <el-table-column prop="skuCount" label="SKU数量" width="120" />
          <el-table-column prop="size" :show-overflow-tooltip="true"  label="规格|重量(KG)" width="220" >
            <template #default="scope">
              {{scope.row.size}} | {{scope.row.weight}}
            </template>
          </el-table-column>
        </el-table>
      </template>
    </el-table-column>
    <el-table-column label="操作" width="100" fixed="right">
      <template #default="scope">
        <el-button type="primary" link @click="editSkuMap(scope.row)">编辑</el-button>
      </template>
    </el-table-column>
		</template>
	</GlobalTable>

	<el-dialog
	   v-model="dialogVisible"
	   :title="state.title"
	   width="800px"
	   class="sku-map-dialog"
	   custom-class="sku-map-dialog"
	   align-center
	 >
	 <el-form
	   ref="dataFormRef"
	   class="sku-map-form"
	   :model="formData"
	   :rules="rules"
	   label-width="88px"
	 >
     <el-row :gutter="16">
       <el-col :span="12">
         <el-form-item label="主SKU" prop="mainSku">
           <el-input :disabled="!!formData.id" v-model="formData.mainSku" placeholder="请输入主SKU" />
         </el-form-item>
       </el-col>
       <el-col :span="12">
         <el-form-item label="产品线" prop="lineId">
           <el-select clearable filterable placeholder="请选择产品线" @change="changeLine" v-model="formData.lineId">
             <el-option v-for="item in state.lineList" :key="item.lineId" :label="item.lineName" :value="item.lineId" />
           </el-select>
         </el-form-item>
       </el-col>
       <el-col :span="12">
         <el-form-item label="颜色" prop="color">
           <el-input v-model="formData.color" placeholder="请输入颜色" />
         </el-form-item>
       </el-col>
       <el-col :span="12">
         <el-form-item label="工厂型号" prop="model">
           <el-input v-model="formData.model" placeholder="请输入工厂型号" />
         </el-form-item>
       </el-col>

     </el-row>
     <div class="sku-map-section">
       <div v-for="(item, index) in formData.skuList" :key="index" class="sku-map-list__row">
         <span class="sku-map-section__title">{{ index === 0 ? '仓库SKU' : '' }}</span>
         <el-select
             v-model="item.sku"
             :placeholder="formData.lineId ? '选择仓库SKU' : '请先选择产品线'"
             clearable
             filterable
             class="sku-map-picker"
             :disabled="!formData.lineId"
             @change="onWarehouseSkuChange"
         >
           <el-option
               v-for="v in state.materialList"
               :key="v.sku"
               :label="skuOptionLabel(v)"
               :value="v.sku"
               :disabled="isSkuSelected(v.sku, item.sku)"
           />
         </el-select>
         <el-input
             v-model="item.skuCount"
             class="sku-map-count"
             placeholder="数量"
             @input="item.skuCount = CheckInputInt(item.skuCount)"
         />
         <div class="sku-map-actions">
           <el-icon class="sku-map-icon is-add" title="增加仓库SKU" @click="addSkuRow(index)">
             <Plus />
           </el-icon>
           <el-icon v-if="index > 0" class="sku-map-icon is-remove" title="删除仓库SKU" @click="removeSkuRow(index)">
             <Delete />
           </el-icon>
         </div>
       </div>
     </div>
     <el-form-item label="产品配置" prop="skuConfig" class="sku-map-config">
       <el-input
           v-model="formData.skuConfig"
           type="textarea"
           :autosize="{ minRows: 3, maxRows: 6 }"
           resize="vertical"
           placeholder="请输入产品配置"
       />
     </el-form-item>
	 </el-form>
	   <template #footer>
	     <span class="dialog-footer">
		   <el-button @click="cancel">取 消</el-button>
	       <el-button type="primary" :loading="state.addProductLineLoading" @click="submitForm">提 交</el-button>
	     </span>
	   </template>
	 </el-dialog>

  <el-dialog
      v-model="selectUserDialogVisible"
      title="分配Sku"
      width="600px"
  >
    <el-form
        ref="dataFormRef"
        :model="lineUserForm"
        :rules="rules"
        label-width="100px"
    >

      <el-form-item label="账号" prop="userId">
        <el-select
            v-model="lineUserForm.userId"
            placeholder="选择账号"
            style="width: 240px"
            @change="changeUser"

            clearable
        >
          <el-option
              v-for="item in userList"
              :key="item.id"
              :label="item.account"
              :value="item.id"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="产线SKU" prop="mIds">
        <el-select
            v-model="lineUserForm.ids"
            placeholder="选择SKU"
            style="width: 240px"
            clearable
            multiple
            filterable
        >
          <el-option
              v-for="item in materialList"
              :key="item.id"
              :label="item.sku +'('+ item.name+')'"
              :value="item.id"
          />
        </el-select>
      </el-form-item>

    </el-form>
    <template #footer>
	     <span class="dialog-footer">
	       <el-button type="primary" @click="submitUserSelectForm">提 交</el-button>
		   <el-button @click="cancelUserSelect">取 消</el-button>
	     </span>
    </template>
  </el-dialog>


</template>

<script setup>
	import {ref,reactive,toRefs,onMounted,nextTick}from"vue"
	import {Delete, Plus} from '@element-plus/icons-vue'
  import {ElMessage, ElMessageBox, ElForm, ElDivider} from 'element-plus'
	import {saveSkuMap , selectListPage} from '@/api/erp/skumap';
  import {dateFormat, formatFloat, dateTimesFormat, isInt, CheckInputInt} from '@/utils/index.js';
  import lineAp from '@/api/erp/line/line'


  import {selectList ,selectDeptUserList} from "@/api/sys/admin/user"
  import {selectListMaterial } from "@/api/erp/material/markApi"
  import lineApi from "@/api/erp/line/line";
  import materialApi from "@/api/erp/material/materialApi";

	let detailsRef =ref()
	let globalTable=ref()
	const dataFormRef = ref(ElForm);
	let state = reactive({
		tableData: {records:[],total:0},
		selectRows:[],
		dialogVisible:false,
    addProductLineLoading: false,
    delLoading: false,
    fpLoading: false,
    deptType: '',
    title: '新增SKU映射',
    lineUserForm: {
      ids: [],
      userId: ""
    },
    lineUserParam:{

    },
    userList: [],
		formData: {
			customerId: '',
      purchaserId: '',
      selectedSkuList: [],
      lineName: 1,
      lineCode: 0,
      lineId: null,
      skuList: [],
		},
    lineSkuUserid: [],
    queryForm: {},
    lineList: [],
    materialList: [],
    selectUserDialogVisible: false,
    selectLineDialogVisible: false,
    supplierList: [],
    currentObj: null,
		rules: {
      lineName: [{ required: true, message: '请输入产线名称', trigger: 'blur' }],
      lineCode: [{ required: true, message: '请输入产线编号', trigger: 'blur' }],
      purchaserId: [{ required: true, message: '请选择采购员', trigger: 'blur' }],
		},
	})
	let {
		tableData,formData,rules,selectRows,dialogVisible,selectUserDialogVisible ,lineUserForm ,userList ,materialList,supplierList,
    selectLineDialogVisible} =toRefs(state);
	defineExpose({
		state,
		loadData,
    initDeptUserList,
    openAddDialog,
    editSkuMap,
	})

  let props = defineProps({
    customerList: []
  })

  let {customerList} = toRefs(props)

  // customerList

	let emits = defineEmits(['handleEdit','initLine','selectionChange'])
	function handleSelect(rows){
		state.selectRows =rows;
		emits('selectionChange', rows || [])
	}
	function handleDetails(row){
		state.dialogVisible = true;
		state.formData=row;
	}

  function changeLine(lineId){
    getMaterialList(lineId)
  }

  function skuOptionLabel(item){
    if (!item) return ''
    return item.name ? item.sku + '（' + item.name + '）' : item.sku
  }

  function emptySkuRow(){
    return { sku: '', skuCount: null }
  }

  function syncSelectedSkuList(){
    state.formData.selectedSkuList = (state.formData.skuList || [])
      .map(item => item.sku)
      .filter(sku => !!sku)
  }

  function isSkuSelected(sku, currentSku){
    if (!sku || sku === currentSku) return false
    return (state.formData.skuList || []).some(item => item.sku === sku)
  }

  function onWarehouseSkuChange(){
    syncSelectedSkuList()
  }

  function addSkuRow(index){
    if (!state.formData.skuList) {
      state.formData.skuList = []
    }
    state.formData.skuList.splice(index + 1, 0, emptySkuRow())
  }

  function removeSkuRow(index){
    if (index <= 0 || !state.formData.skuList) return
    state.formData.skuList.splice(index, 1)
    syncSelectedSkuList()
  }


  function getMaterialList(lineId ){
    let parms = {
      lineId,
      'partFlag':0,
      'pagesize': 1000
    }
    materialApi.getMaterialList(parms).then(res=>{
      state.materialList = res.data.records
      state.materialMap = {}
      if (state.materialList){
        let len = state.materialList.length
        for (let i = 0; i < len; i++) {
          let o = state.materialList[i]
          state.materialMap[o.sku] = o;
        }
      }
    })
  }



  onMounted(()=>{
    userLineRelation();
  })

  function userLineRelation(){
    lineApi.userLineRelation({}).then(res=>{
      state.lineList = res.data
      emits("initLine",state.lineList)
    })
  }

  function changeUser(val){
    if (val){
      lineAp.selectUserLineSkuList({userId: val,lineId: state.lineUserForm.lineId}).then(res=>{
        state.lineUserForm.ids = res.data
      })
    }else {
      //清空用户直接清空选中即可
      state.lineUserForm.ids = []
    }

  }

	function rowEdit(row){
		emits('handleEdit',row)
	}
  function cancelUserSelect(){
    state.selectUserDialogVisible = false
  }
  function cancelLineSelect() {
    state.selectLineDialogVisible = false;
  }
  function selectSku(row){
    state.lineUserForm = {
      ids: [],
      userId: "",
      lineId: row.id
    }
    state.selectUserDialogVisible = true
    selectDeptUserList({}).then(res=>{
        state.userList = res.data
    })
    selectListMaterial({lineId:row.id}).then(res=>{
        materialList = res.data
    })
  }


  async function selectLine(row,deptType){
    state.lineUser = {
      ids: [],
      userId: "",
      lineId: row.id
    }
    state.lineSkuUserid = []
    state.deptType = deptType
    state.selectLineDialogVisible = true
    await selectDeptUserList({deptType:deptType}).then(res=>{
      state.userList = res.data
    })
    lineAp.userSelected({lineId: row.id,deptType:deptType}).then(res=>{
      state.lineSkuUserid = res.data
    })
  }

  function initDeptUserList(data){
    selectDeptUserList(data).then(res=>{
      state.userList = res.data
    })
  }


  function submitUserSelectForm(){
    let json = JSON.stringify(state.lineUserForm)
    lineAp.editUserSku(json).then(res=>{
      ElMessage.success('操作成功');
      state.selectUserDialogVisible = false
    })

  }


  function submitLineSelectForm(){
    state.lineUser.userIds = state.lineSkuUserid;
    state.lineUser.deptType = state.deptType
    let json = JSON.stringify(state.lineUser)
    state.fpLoading = true;
    lineAp.editSkuUser(json).then(res=>{
      ElMessage.success('操作成功');
      state.fpLoading = false;
      state.selectLineDialogVisible = false
      loadTableData(state.queryForm)
    }).catch(e=>{
      state.fpLoading = false;
    })
  }

  function edit(row){
    state.formData = row
    selectDeptUserList({deptType:"PURCHASE_DEPT"}).then(res=>{
      state.userList = res.data
    })
    state.dialogVisible = true;
  }

  function editSkuMap(row){
    const skuList = (row.skuList || []).map(item => ({
      sku: item.sku,
      skuCount: item.skuCount,
      id: item.id,
    }))
    if (!skuList.length) {
      skuList.push({ sku: '', skuCount: null })
    }
    state.title = '编辑SKU映射'
    state.formData = {
      id: row.id,
      mainSku: row.mainSku,
      skuConfig: row.skuConfig,
      model: row.model,
      color: row.color,
      lineId: row.lineId,
      lineName: row.lineName,
      selectedSkuList: skuList.map(item => item.sku).filter(sku => !!sku),
      skuList,
    }
    if (row.lineId) {
      getMaterialList(row.lineId)
    }
    state.dialogVisible = true
    nextTick(() => {
      dataFormRef.value && dataFormRef.value.clearValidate()
    })
  }

  function openAddDialog(){
    state.title = '新增SKU映射'
    state.formData = {
      id: undefined,
      mainSku: '',
      skuConfig: '',
      lineId: null,
      selectedSkuList: [],
      skuList: [{ sku: '', skuCount: null }],
    }
    state.materialList = []
    state.dialogVisible = true
    nextTick(() => {
      dataFormRef.value && dataFormRef.value.clearValidate()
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
          lineAp.deleteData(rows.id).then(res=>{
            ElMessage.success('删除成功');
            loadData('');
          })
		    })
		    .catch(() => {
		      ElMessage.info('取消删除');
		    })
		
		
	}
	function loadData(data){
		globalTable.value.loadTable(data);
	}
	function loadTableData(data){
    state.queryForm = data
    selectListPage(data).then((res)=>{
			state.tableData.records = res.data.records
			state.tableData.total =res.data.total
		});
	}
	
  /**
   * 校验所选仓库SKU必须有币种且一致
   * @returns {string|false} 统一币种；失败返回 false
   */
  function validateSelectedSkuCurrency() {
    const skuList = state.formData.skuList || []
    if (!skuList.length) {
      return false
    }
    const materialMap = state.materialMap || {}
    const currencySet = new Set()
    const blankSkuList = []
    const detailList = []
    for (const item of skuList) {
      const material = materialMap[item.sku]
      const currency = ((material && material.purchaseCurrency) || '').trim().toUpperCase()
      if (!currency) {
        blankSkuList.push(item.sku)
        continue
      }
      currencySet.add(currency)
      detailList.push(`${item.sku}(${currency})`)
    }
    if (blankSkuList.length) {
      ElMessage.error(`以下仓库SKU未维护币种：${blankSkuList.join('、')}`)
      return false
    }
    if (currencySet.size > 1) {
      ElMessage.error(`所选仓库SKU币种不一致：${detailList.join('、')}`)
      return false
    }
    return [...currencySet][0]
  }

	function submitForm() {
    if (!state.formData.mainSku){
      ElMessage.error("主SKU不可为空 ！");return
    }
    if (!state.formData.lineId){
      ElMessage.error("产品线不可为空 ！");return;
    }
    let len = state.formData.skuList ? state.formData.skuList.length : 0;
    if (len < 1){
      ElMessage.error("仓库SKU不可为空 ！");return;
    }
    for (let i = 0; i < len; i++) {
      let o = state.formData.skuList[i]
      if (!o.sku){
        ElMessage.error("第 "+(i + 1)+" 行仓库SKU不可为空 !");return;
      }
      if (!o.skuCount){
        ElMessage.error("弟 "+(i + 1)+" 行SKU数量不可为空 !");return;
      }
    }
    syncSelectedSkuList()
    const currency = validateSelectedSkuCurrency()
    if (!currency) {
      return
    }
    state.formData.currency = currency
    state.addProductLineLoading = true
    saveSkuMap(state.formData).then(res=>{
      if (res.code === '201'){
        ElMessage.success("操作成功 ！")
        state.dialogVisible = false
        loadData(state.queryForm)
      }else {
        ElMessage.error(res.msg);
      }
    }).catch(e =>{
      ElMessage.error(e.message || '操作失败');
    }).finally(() => {
      state.addProductLineLoading = false
    })
	}
	function cancel() {
	  state.dialogVisible = false;
	}
</script>

<style>
.el-dialog.sku-map-dialog {
  border-radius: 8px;
}
.el-dialog.sku-map-dialog .el-dialog__header {
  margin-right: 0;
  padding: 16px 20px 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}
.el-dialog.sku-map-dialog .el-dialog__title {
  font-size: 16px;
  font-weight: 600;
}
.el-dialog.sku-map-dialog .el-dialog__body {
  padding: 16px 20px 8px;
}
.el-dialog.sku-map-dialog .el-dialog__footer {
  padding: 12px 20px 16px;
  border-top: 1px solid var(--el-border-color-lighter);
}
.sku-map-form .el-form-item {
  margin-bottom: 14px;
}
.sku-map-config {
  margin-top: 12px;
}
.sku-map-config .el-textarea__inner {
  white-space: pre-wrap;
  word-break: break-all;
  line-height: 1.5;
}
.sku-config-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: default;
}
.sku-config-tooltip {
  max-width: 480px !important;
}
.sku-config-tooltip .sku-config-tooltip__content {
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 360px;
  overflow: auto;
  line-height: 1.5;
}
.sku-map-form .el-select {
  width: 100%;
}
.sku-map-section {
  margin-top: 4px;
  padding: 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  background: var(--el-fill-color-blank);
}
.sku-map-section__title {
  width: 64px;
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 32px;
  white-space: nowrap;
}
.sku-map-picker {
  width: 100%;
  min-width: 0;
}
.sku-map-list__row {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr) 120px 56px;
  gap: 8px;
  align-items: center;
}
.sku-map-list__row + .sku-map-list__row {
  margin-top: 8px;
}
.sku-map-count {
  width: 120px;
}
.sku-map-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
}
.sku-map-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  font-size: 18px;
  cursor: pointer;
}
.sku-map-icon.is-add {
  color: var(--el-color-primary);
}
.sku-map-icon.is-remove {
  color: var(--el-color-danger);
}
.sku-map-icon:hover {
  opacity: 0.75;
}
</style>

