<template>
	<div class='main-sty'>
		<!--  头部搜索区域 -->
		<div class="con-header">
			<el-form ref="queryFormRef" :model="queryParams" :inline="true">
			<el-row>
				<el-space>
					 <el-form-item>
             <el-input v-model="queryParams.searchKeywords" clearable placeholder="请输入平台编号或者名称"/>
					</el-form-item>
					<el-form-item>
					  <el-button @click="handleQuery">查询</el-button>
					</el-form-item>
				</el-space>
			</el-row>
			<!--功能区域 -->
			<el-row>
				<el-form-item>
				<el-space>
					<el-button type="primary" class="im-but-one" @click="handleAdd">
						<plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
						<span>添加平台</span>
					</el-button>
					<el-button :disabled="multiple"  @click="handleDelete" >删除</el-button>
				</el-space>
				</el-form-item>
			</el-row>
		  </el-form>
		</div>
		<!-- 表单 -->
		<GlobalTable ref="globalTable"  height="calc(100vh - 220px)" :tableData="tableData"
		 @loadTable="loadTableData" border style="width: 100%;margin-bottom:16px;"
		 @selectionChange = "handleSelectionChange">
		  <template #field>
		    <el-table-column prop="platformCode" label="平台编码" width="160" sortable="custom"/>
		  <el-table-column prop="platformName" label="平台名称" width="160"  />
		  <el-table-column prop="orderApi" label="orderAPI" width="160"  />
		  <el-table-column prop="createTime" label="创建时间"  width="120"  sortable="custom">
		    <template #default="scope">
				{{dateFormat(scope.row.createTime)}}
			</template>
		 </el-table-column>
		  <el-table-column prop="operate" label="操作"  width="120"   sortable>
		      <template #default="scope">
		          <el-button class='el-button--blue' @click="handleUpdate(scope.$index, scope.row)">编辑</el-button>
<!--		          <el-button class='el-button&#45;&#45;blue' @click="handleUpdate(scope.$index, scope.row)">删除</el-button>-->


              <el-popconfirm
                  confirm-button-text="Yes"
                  cancel-button-text="No"
                  icon-color="#626AEF"
                  title="是否要删除当前记录?"
                  @confirm="confirmEvent(scope.$index, scope.row)"
                  @cancel="cancelEvent"
              >
                <template #reference>
                  <el-button>删除</el-button>
                </template>
              </el-popconfirm>

		      </template>
		  </el-table-column>

		  </template>
		</GlobalTable>
	</div>
	<el-dialog v-model="dialog.visible" title="添加平台"   destroy-on-close='true' width="600px"  >
		<el-form ref="dataFormRef" :inline="true" :model="formData" :rules="rules" class="form-width-fill" label-width="auto" >
			<el-form-item label="平台编码"  prop="platFormCode" >
				<el-input v-model="formData.platFormCode" placeholder="请输入平台编码"></el-input>
			</el-form-item>
			<el-form-item label="平台名称"  prop="platFormName" >
				<el-input  v-model="formData.platFormName"   placeholder="请输入平台名称"></el-input>
			</el-form-item>
      <el-form-item label="orderAPI"  prop="orderApi" >
        <el-input  v-model="formData.orderApi"  placeholder="请输入orderAPI"></el-input>
      </el-form-item>
		</el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="cancel">取消</el-button>
				<el-button type="primary" @click="submitForm">提交</el-button>
			</span>
		</template>
	</el-dialog>

</template>
<script>
    export default{ name:"平台管理" };
</script>
<script setup>
  import { InfoFilled } from '@element-plus/icons-vue'
	import { MenuUnfold,Plus,SettingTwo,Help,Copy,MoreOne } from '@icon-park/vue-next';
	import { Search,ArrowDown, } from '@element-plus/icons-vue'
	import { ElForm, ElMessage, ElMessageBox } from 'element-plus';
	import { onMounted, reactive, ref, toRefs, watch, getCurrentInstance } from 'vue';
  import {editPlatForm, getPlatFormList} from "@/api/amazon/platform/platform"
	import {listSelectDepartments} from '@/api/sys/admin/dept.js';
	import {dateFormat} from '@/utils';
 
			const queryFormRef = ref(ElForm);
			const dataFormRef = ref(ElForm);
			const globalTable = ref();
			const deptTreeRef=ref();
			const state = reactive({
			  // 选中ID数组
			  ids: []  ,
			  single:false,
			  multiple:true,
			  selected:false,
			  // 非单个禁用
			  loading: true,
			  // 表格树数据
			  tableData: {records:[],total:0} ,
			  // 弹窗属性
			  dialog: { visible: false }  ,
			  // 查询参数
			  queryParams: {status:"0",name:'',roleid:"",searchType:"1",searchKeywords:""} ,
			  // 表单数据
			  formData: {
			    name:'',
			    account:"",
			    orderApi:"",
			  } ,
			  // 表单参数校验
			  rules: {
			    platformCode: [{ required: true, message: '平台编码不能为空', trigger: 'blur' }],
          platformName: [{ required: true, message: '平台名称不能为空', trigger: 'blur' }],
			  },
			  ruleOptions : [],
			  groupOptions : [],
			  ruleFormOptions : [],
			  dataLimitTypeOptions:[],
			  statusOptions : [],
			  deptOptions:[],
			});
			
			const {
			  ids,
			  single,
			  multiple,
			  loading,
			  statusOptions,
			  ruleOptions,
			  groupOptions,
			  deptOptions,
			  dataLimitTypeOptions,
			  queryParams,
			  tableData,
			  formData,
			  rules,
			  dialog,
			  ruleFormOptions,
			} = toRefs(state);
			
	        const { proxy } = getCurrentInstance();
            function handleQuery(){
				globalTable.value.loadTable(state.queryParams);
			}
      function confirmEvent(index,row){
              const param = {
                delFlag: 1,
                platformId: row.platFormId
              }
              editPlatForm(param).then(res=>{
                handleQuery()
              })
      }
      function cancelEvent(){
              console.log("取消删除")
      }
			function cancel(){
				resetForm();
				state.dialog.visible = false;
			}
			function resetForm() {
				dataFormRef.value.resetFields();
				state.formData= {
					name:'',
					account:"",
					password:'',
					state:true,
					losingEffect:'',
					disable:false,
					deptid:'',
					groups:[],
					roles:[],
					datalimits:[],
					
				 };
				var date=new Date();
				 date.setTime(date.getTime() + 3600 * 1000 * 24 * (3000));
				 state.formData.losingEffect=date; 
				 state.formData.groups=[];
				 initGroup();
			}
			function initGroup(){
				state.groupOptions.forEach(item=>{
				   state.formData.groups.push(item.id);
					if(item.id!="0"){
					  item.disable=true;
					}
				})
			}
			function submitForm(){
				dataFormRef.value.validate((isValid) => {
            if (isValid) {
              state.dialog.visible = true;
              editPlatForm(state.formData).then(res=>{
                  ElMessage.success('保存成功');
                  state.dialog.visible = false;
                  handleQuery();
                })
              }
          });
			}
			function resetQuery(){
				queryFormRef.value.resetFields();
				state.queryParams = {
				  status:"0",name:'',roleid:"",searchType:"1",searchKeywords:""
				};
				handleQuery()
			}
			function handleUpdate(index,row){
        state.formData = {
          platformId: row.platFormId,
          platFormName: row.platformName,
          orderApi: row.orderApi
        }
        state.dialog.visible=true
			}
			function handleSelectionChange(selection) {
			  state.ids = selection.map((item) => item.id);
			  state.single = selection.length !== 1;
			  state.multiple = !selection.length;
			}
			function loadTableData(param){
        getPlatFormList(param).then(res=>{
					state.tableData.records = res.data.records
					state.tableData.total =res.data.total
				})
			}
			
			function handleEnable(){
				var myids=state.ids.join(",");
				enableUsers(myids).then(res=>{
					 ElMessage.success('启用成功');
					 handleQuery();
				});
			}

			function handleDisable(){
				var myids=state.ids.join(",");
				disableUsers(myids).then(res=>{
					ElMessage.success('禁用成功');
					handleQuery();
				})
			}

			function handleDelete(){
				var myids=state.ids.join(",");
				deleteUsers(myids).then(res=>{
					ElMessage.success('删除成功');
					handleQuery();
				})
			}
			//方法
			function handleAdd() {
				state.formData= {
					platFormCode: "",
					platFormName: "",
					orderApi: ""
				 };
        state.dialog.visible=true
			}

			function groupChange(){
				if(state.formData.groups.includes("0")){
					state.groupOptions.forEach(item=>{
						if(!state.formData.groups.includes(item.id)){
							state.formData.groups.push(item.id);
						}
						if(item.id!="0"){
						  item.disable=true;
						}
					})
				}else{
					state.groupOptions.forEach(item=>{
						if(item.disable&&item.id!="0"){
							var index=state.formData.groups.indexOf(item.id);
							state.formData.groups=state.formData.groups.slice(index+1,1);
						}
						item.disable=false;
					})
				}
			}
		   function loadDeptData() {
			  const deptOptions = [];
			  listSelectDepartments().then((response) => {
			    const rootDeptOption = {
					  value: '0',
					  label: '顶级部门',
					  children: response.data,
			    };
			    deptOptions.push(rootDeptOption);
			    state.deptOptions = deptOptions;
			  });
			}
			onMounted(()=>{
        handleQuery();

			})
		 
 
</script>
<style scoped="scoped">
	.tag-mr {
		margin-right: 4px;
		margin-bottom: 4px;
		display: inline-block
	}

 .con-header .el-form--inline .el-form-item{
	 margin-right: 0px;
 }
  .con-header .el-form-item--default{
	 margin-bottom: 0;
 }
</style>
