<template>
	<GlobalTable ref="globalTable" :tableData="tableData"  height="calc(100vh - 198px)" @selectionChange='handleSelect'  @loadTable="loadTableData" :stripe="false"  style="width: 100%;margin-bottom:16px;">
		<template #field>
		<el-table-column type="selection"></el-table-column>
		<el-table-column label="条款内容" prop="content"   width="230" />
		<el-table-column label="创建人" prop="createName"   width="230" />
    <el-table-column label="创建时间"  width="130"  sortable="custom" >
      <template #default='scope'>
        {{scope.row.createTime}}
      </template>
    </el-table-column>
		</template>
	</GlobalTable>

	<el-dialog
	   v-model="dialogVisible"
	   :title="state.title"
	   width="600px"
	 >
	 <el-form
	   ref="dataFormRef"
	   :model="formData"
	   :rules="rules"
	   label-width="100px"
	 >
     <el-form-item >
       <el-divider content-position="center" style="width: 100%;">
         <el-button size="small"  type="primary" class="im-but-one" @click="addTerm">
           <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
           <span>添加支付条款</span>
         </el-button>
       </el-divider>
     </el-form-item>
     <el-form-item v-for="(item , index) in state.contractTerm.contents" :label="'条款内容 '+(index+1)" >
          <el-input placeholder="条款内容" style="width: 80%" v-model="item.content" /> <el-button @click="decrTerm(index)" type="danger" style="margin-left: 5px">-</el-button>
	   </el-form-item>
	 </el-form>
	   <template #footer>
	     <span class="dialog-footer">
	       <el-button type="primary" :loading="state.addLoading" @click="submitForm">提 交</el-button>
		   <el-button @click="cancel">取 消</el-button>
	     </span>
	   </template>
	 </el-dialog>


</template>

<script setup>
	import {ref,reactive,toRefs,onMounted}from"vue"
  import {MoreOne, Plus} from '@icon-park/vue-next';
	import { ElMessage, ElMessageBox,ElForm } from 'element-plus'
	import termsAPI from '@/api/erp/purchase/terms/index';
	import {dateFormat,formatFloat,dateTimesFormat} from '@/utils/index.js';
  import lineAp from '@/api/erp/line/line'


  import {selectList ,selectDeptUserList} from "@/api/sys/admin/user"
  import {selectListMaterial } from "@/api/erp/material/markApi"
  import logiApi from "@/api/erp/logistics";

	let detailsRef =ref()
	let globalTable=ref()
	const dataFormRef = ref(ElForm);
	let state = reactive({
		tableData: {records:[],total:0},
		selectRows:[],
		dialogVisible:false,
    addLoading: false,
    delLoading: false,
    fpLoading: false,
    title:'',
    lineUserForm: {
      ids: [],
      userId: ""
    },
    lineUserParam:{

    },
    userList: [],
    contractTerm: {
      contents: []
    },
    searchParam: {},
    lineSkuUserid: [],
    materialList: [],
    selectUserDialogVisible: false,
    selectLineDialogVisible: false,
    supplierList: [],
    currentObj: null,
		rules: {
			customerId: [{ required: true, message: '请输入供应商名称', trigger: 'change' }],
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
    delContractTerm,
	})



  let props = defineProps({
    customerList: []
  })

  let {customerList} = toRefs(props)

  // customerList

	let emits = defineEmits(['handleEdit','changeShowDel'])
	function handleSelect(rows){
		state.selectRows =rows;
    emits("changeShowDel",rows.length < 1)
	}

  function delContractTerm(){
    let idList = []
    for (let i = 0; i < state.selectRows.length; i++) {
        idList.push(state.selectRows[i]['id'])
    }
    ElMessageBox.confirm('确认删除已选中的条款?', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
    .then(() => {
      termsAPI.deleteData({idList}).then(res=>{
        ElMessage.success('删除成功');
        loadTableData(state.searchParam)
      })
    })
    .catch(() => ElMessage.info('已取消删除'));


  }

	function handleDetails(row){
		state.dialogVisible = true;
		state.formData=row;
	}

  function addTerm(){
    state.contractTerm.contents.push({})
  }
  function decrTerm(index){
    state.contractTerm.contents.splice(index,1)
  }









	function loadData(data){
    state.searchParam = data
		globalTable.value.loadTable(data);
	}
	function loadTableData(data){
    termsAPI.selectListPage(data).then((res)=>{
			state.tableData.records = res.data.records
			state.tableData.total =res.data.total
		});
	}
	
	function submitForm() {
    let len = state.contractTerm.contents.length
    let contentList = []
    for (let i = 0; i < len; i++) {
      let o = state.contractTerm.contents[i]
      if (!o.content){
        ElMessage.error("弟 "+ (i+1) +" 行条款内容不可为空 ;");return
      }
      contentList.push(o.content)
    }
    state.addLoading =  true
    termsAPI.saveData({"contents":contentList}).then(res=>{
      state.addLoading =  false
      ElMessage.success("操作成功 ！")
      dialogVisible.value = false
      loadTableData(state.searchParam)
    })
	}
	function cancel() {
	  state.dialogVisible = false;
	}
</script>

<style>
</style>

