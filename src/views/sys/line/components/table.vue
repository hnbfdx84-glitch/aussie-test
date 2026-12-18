<template>
	<GlobalTable ref="globalTable" :tableData="tableData"  height="calc(100vh - 198px)" @selectionChange='handleSelect' :defaultSort="{ prop: 'opttime', order: 'descending' }"  @loadTable="loadTableData" :stripe="false"  style="width: 100%;margin-bottom:16px;">
		<template #field>
		<el-table-column type="selection"></el-table-column>
		<el-table-column label="产品线名称" prop="lineName"   width="230" sortable="custom" ></el-table-column>
		<el-table-column label="产品线编码" prop="lineCode" width="130"  sortable="custom" ></el-table-column>
		<el-table-column label="供应商代号" prop="supplierCode" width="130"  sortable="custom" ></el-table-column>
		<el-table-column label="供应商名称" prop="supplierName" width="130"  sortable="custom" ></el-table-column>
		<el-table-column label="所属部门" prop="deptName" width="140" show-overflow-tooltip></el-table-column>
		<el-table-column label="采购负责人" prop="purchaserName" width="130"  sortable="custom" ></el-table-column>
		<el-table-column label="采购助理" prop="purchasingAssistantName" width="130"  sortable="custom" ></el-table-column>
		<el-table-column label="进口国家" prop="country" width="130"  sortable="custom" ></el-table-column>
<!--		<el-table-column label="供应商名称" prop="customerName" width="130"  sortable="custom" ></el-table-column>-->
<!--		<el-table-column label="供应商编码" prop="customerCode" width="130"  sortable="custom" ></el-table-column>-->
<!--		<el-table-column label="采购主管" prop="chargePersonName" width="130"  sortable="custom" ></el-table-column>-->
<!--    <el-table-column label="创建人" prop="customerCode" width="130"  sortable="custom" >-->
<!--      <template #default='scope'>-->
<!--        {{scope.row.createName}}-->
<!--      </template>-->
<!--    </el-table-column>-->
    <el-table-column label="创建时间" prop="customerCode" width="130"  sortable="custom" >
      <template #default='scope'>
        {{scope.row.createTime}}
      </template>
    </el-table-column>
		<el-table-column label="操作"  v-hasPerm="'sys:line:edit'" width="200"  fixed="right" >
			<template #default='scope'>
			<el-space>
				<el-button @click="edit(scope.row)" v-hasPerm="'sys:line:edit'" type="primary" link>编辑</el-button>
				<el-button @click="rowRemove(scope.row)" v-hasPerm="'sys:line:del'" type="danger" link>删除</el-button>
<!--				<el-button @click="selectUser(scope.row)"  v-hasPerm="'line:user:select'" type="success" link>分配用户</el-button>-->
<!--        <el-button @click="selectSku(scope.row)"  v-hasPerm="'sys:line:editSku'" type="success" link>分配SKU</el-button>-->
        <el-button @click="selectLine(scope.row)"  v-hasPerm="'sys:line:editLine'" type="success" link>分配产品线</el-button>
			  </el-space>
			</template>
		</el-table-column>
		</template>
	</GlobalTable>

	<el-dialog
	   v-model="dialogVisible"
	   title="添加/编辑产品线"
	   width="600px"
	 >
	 <el-form
	   ref="dataFormRef"
	   :model="formData"
	   :rules="rules"
	   label-width="100px"
	 >
     <el-form-item label="产线名称" v-hasPerm="'sys:line:del'" prop="lineName">
       <el-input v-model="formData.lineName" placeholder="产线名称" />
     </el-form-item>
	   <el-form-item label="产线编号" v-hasPerm="'sys:line:del'" prop="lineCode">
	     <el-input v-model="formData.lineCode" placeholder="产线编号" />
	   </el-form-item>
     <el-form-item label="采购专员" v-hasPerm="'sys:line:del'" prop="purchaserId">
       <el-select
           v-model="formData.purchaserId"
           placeholder="选择采购员"
           style="width: 240px"
           filterable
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
     <el-form-item label="采购助理" v-hasPerm="'sys:op:edit'" prop="purchasingAssistantId">
       <el-select
           v-model="formData.purchasingAssistantId"
           placeholder="选择采购助理"
           style="width: 240px"
           filterable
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
     <el-form-item label="进口国家" prop="importCountry">
       <el-select
           v-model="formData.country"
           placeholder="选择进口国家"
           style="width: 240px"
           filterable
           clearable
       >
         <el-option
             v-for="item in marketList"
             :key="item.market"
             :label="item.name"
             :value="item.market"
         />
       </el-select>
     </el-form-item>
	 </el-form>
	   <template #footer>
	     <span class="dialog-footer">
	       <el-button type="primary" :loading="state.addProductLineLoading" @click="submitForm">提 交</el-button>
		   <el-button @click="cancel">取 消</el-button>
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

  <el-dialog
      v-model="selectLineDialogVisible"
      title="分配产品线"
      width="600px"
  >
    <el-form
        ref="dataFormRef"
        :model="state.lineUserParam"
        :rules="rules"
        label-width="100px"
    >

      <el-form-item label="账号" prop="userId">
        <el-select
            v-model="state.lineSkuUserid"
            placeholder="选择账号"
            style="width: 240px"
            multiple
            filterable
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
    </el-form>
    <template #footer>
	     <span class="dialog-footer">
	       <el-button type="primary" :loading="state.fpLoading" @click="submitLineSelectForm">提 交</el-button>
		   <el-button @click="cancelLineSelect">取 消</el-button>
	     </span>
    </template>
  </el-dialog>
</template>

<script setup>
	import {ref,reactive,toRefs,onMounted}from"vue"
	import {MoreOne} from '@icon-park/vue-next';
	import { ElMessage, ElMessageBox,ElForm } from 'element-plus'
	import customerApi from '@/api/erp/material/customerApi.js';
	import {dateFormat,formatFloat,dateTimesFormat} from '@/utils/index.js';
  import lineAp from '@/api/erp/line/line'
  import marketApi from '@/api/amazon/market/marketApi.js';
  import {selectListMaterial } from "@/api/erp/material/markApi"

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
    lineUserForm: {
      ids: [],
      userId: ""
    },
    lineUserParam:{

    },
		formData: {
			customerId: '',
      purchaserId: '',
      purchasingAssistantId: '',
      country: '',
      lineName: 1,
      lineCode: 0
		},
    lineSkuUserid: [],
    materialList: [],
    marketList: [],
    selectUserDialogVisible: false,
    selectLineDialogVisible: false,
    supplierList: [],
    currentObj: null,
		rules: {
      lineName: [{ required: true, message: '请输入产线名称', trigger: 'blur' }],
      lineCode: [{ required: true, message: '请输入产线编号', trigger: 'blur' }],
      purchaserId: [{ required: true, message: '请选择采购员', trigger: 'blur' }],
      purchasingAssistantId: [{ required: true, message: '请选择采购员助理', trigger: 'blur' }],
		},
	})
	let {
		tableData,formData,rules,selectRows,dialogVisible,selectUserDialogVisible ,lineUserForm ,materialList,supplierList,
    selectLineDialogVisible, marketList} =toRefs(state);
	defineExpose({
		state,
		loadData,
	})

  // 用户列表由父页面统一加载后传入，子组件不再重复请求
  // （同一 URL 并发请求会被 request 拦截器互相取消，导致弹窗下拉为空）
  let props = defineProps({
    customerList: [],
    userList: []
  })

  let {customerList, userList} = toRefs(props)

  // customerList

	let emits = defineEmits(['handleEdit'])
	function handleSelect(rows){
		state.selectRows =rows;
	}
	function handleDetails(row){
		state.dialogVisible = true;
		state.formData=row;
	}

  onMounted(()=>{
    lineAp.selectSupplierList({}).then(res=>{
        state.supplierList = res.data
    })
    // 与新增SKU申报信息中的进口国家同源
    marketApi.getMarketAll().then((res)=>{
      state.marketList = res.data
    })
  })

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
    selectListMaterial({lineId:row.id}).then(res=>{
        materialList = res.data
    })
  }


  function selectLine(row){
    state.lineUser = {
      ids: [],
      userId: "",
      lineId: row.id
    }
    state.lineSkuUserid = []
    state.selectLineDialogVisible = true
    console.log(row)
    lineAp.userSelected({lineId: row.id}).then(res=>{
      state.lineSkuUserid = res.data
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
    let json = JSON.stringify(state.lineUser)
    state.fpLoading = true;
    lineAp.editSkuUser(json).then(res=>{
      ElMessage.success('操作成功');
      state.fpLoading = false;
      state.selectLineDialogVisible = false
    }).catch(e=>{
      state.fpLoading = false;
    })
  }

  function edit(row){
    state.formData = row
    state.dialogVisible = true;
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
    lineAp.selectListPage(data).then((res)=>{
			state.tableData.records = res.data.records
			state.tableData.total =res.data.total
		});
	}
	
	function submitForm() {
	  dataFormRef.value.validate((isValid) => {
      if (isValid) {
          //新增
        state.addProductLineLoading = true;
          lineAp.saveData(state.formData).then(res=>{
            ElMessage.success('操作成功');
            loadData({})
            state.addProductLineLoading = false;
          }).catch(e=>{
            ElMessage.error(e.message)
            state.addProductLineLoading = false;
          })
          state.dialogVisible = false;
      }
	  });
	}
	function cancel() {
	  state.dialogVisible = false;
	}
</script>

<style>
</style>

