<template>
	 <div class="con-header">
	 <el-row>
			 <el-space >
				<el-button v-hasPerm="'erp:custom:tag:add'" @click="addRule" type="primary" class="im-but-one">
				    <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
				    <span>添加</span>
				</el-button>

				<el-select v-model="searchForm.status" clearable placeholder="启用状态" style="width: 110px" @change="searchConfirm">
				    <el-option label="启用" :value=1></el-option>
				    <el-option label="禁用" :value=0></el-option>
				</el-select>
				<el-input
					v-model="searchForm.name"
					clearable
					placeholder="标记名称"
					style="width: 300px"
					@keyup.enter="searchConfirm"
				/>
				<el-button type="primary" @click="searchConfirm">
					<el-icon style="font-size: 16px;align-items:center">
						<search />
					</el-icon>
					<span>查询</span>
				</el-button>
				<el-button @click="resetSearch"><el-icon><Refresh /></el-icon>重置</el-button>
				<el-button
				type="danger"
				@click="removeRule"
				:disabled="!selectRows || selectRows.length === 0"
        v-hasPerm="'erp:custom:tag:del'"
				>
					<el-icon><Delete /></el-icon>
					<span>删除</span>
				</el-button>
			 </el-space >
	 </el-row>
	 </div>
	 <el-row>
	 <el-col :span="24">
	 	<GlobalTable ref="globalTable" :tableData="tableData"  height="calc(100vh - 252px)"   @loadTable="loadTableData" :stripe="true"
		 @selectionChange = "selectionChange">
	 	  <template #field>
	 	    <el-table-column type="selection" width="38" fixed="left"/>
	 	    <el-table-column prop="name"  label="标记名称" fixed="left" min-width="100"/>
			 <el-table-column prop="conditions"  label="标记颜色" width="120" align="center">
				<template #default="scope">
					<div class="color-display" :style="{ backgroundColor: scope.row.conditions || '#409EFF' }">
						{{ scope.row.conditions || '#409EFF' }}
					</div>
				</template>
			 </el-table-column>
			 <el-table-column prop="method"  label="冻结订单" width="120" align="center">
				<template #default="scope">
					<el-tag :type="scope.row.method === '1' ? 'danger' : 'success'">
						{{ scope.row.method === '1' ? '是' : '否' }}
					</el-tag>
				</template>
			 </el-table-column>
			   <el-table-column prop="status" label="状态" align="center">
									<template #default="scope">
										<el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
											{{ scope.row.status === 1 ? '启用' : '禁用' }}
										</el-tag>
									</template>
								</el-table-column>
	 		<el-table-column prop="opName"  label="操作人"/>
			<el-table-column prop="createTime"  label="创建时间" width="170"  />
			<el-table-column prop="updateTime"  label="最后修改时间" width="170"  />
	 	    <el-table-column prop="operate"  label="操作" width="120"  >
	 	        <template #default="scope">
	 	            <el-button v-hasPerm="'erp:custom:tag:edit'" class='el-button--blue' @click="editRule(scope.$index, scope.row)">编辑</el-button>
	 	        </template>
	 	    </el-table-column>
	     </template>
	 </GlobalTable>
  </el-col>
 </el-row>

 <!-- 订单自定义标记规则新增/编辑弹窗 -->
 <el-dialog
  v-model="orderTagDialogVisible"
  :title="orderTagForm.id ? '编辑订单自定义标记规则' : '新增订单自定义标记规则'"
  width="600px"
  :close-on-click-modal="false"
>
  <el-form
    ref="orderTagFormRef"
    :model="orderTagForm"
    :rules="orderTagRules"
    label-width="120px"
  >
    <el-form-item label="标记名称" prop="name">
      <el-input
        v-model="orderTagForm.name"
        placeholder="请输入标记名称"
        maxlength="50"
        show-word-limit
      />
    </el-form-item>

         <el-form-item label="标记颜色" prop="conditions">
       <el-color-picker
         v-model="orderTagForm.conditions"
         size="default"
       />
       <span style="margin-left: 10px; color: #606266;">{{ orderTagForm.conditions || '#409EFF' }}</span>
     </el-form-item>

    <el-form-item label="冻结订单" prop="method">
      <el-switch 
        v-model="orderTagForm.method" 
        active-text="是" 
        inactive-text="否"
        active-value="1"
        inactive-value="0"
      />
    </el-form-item>

    <el-form-item prop="status" label="状态">
      <el-switch v-model="orderTagForm.status" active-text="启用" inactive-text="禁用" />
    </el-form-item>

    <el-form-item label="备注" prop="remark">
      <el-input
        v-model="orderTagForm.remark"
        type="textarea"
        :rows="3"
        placeholder="请输入备注信息（可选）"
        maxlength="200"
        show-word-limit
      />
    </el-form-item>
  </el-form>

  <template #footer>
    <span class="dialog-footer">
      <el-button @click="orderTagDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveOrderTagRule" :loading="saveLoading">
        {{ orderTagForm.id ? '保存' : '确定' }}
      </el-button>
    </span>
  </template>
</el-dialog>
</template>

<script>
	import {MenuUnfold,Plus,SettingTwo,Help,Copy,MoreOne} from '@icon-park/vue-next';
	import {Edit,Delete,Search,Document,Goods,InfoFilled} from '@element-plus/icons-vue'
	import { ref,reactive,onMounted } from 'vue'
	import {useRouter, useRoute } from 'vue-router'
	import GlobalTable from "@/components/Table/GlobalTable/index.vue";
	import { ElMessage, ElMessageBox } from 'element-plus'
	import orderRuleApi from '@/api/erp/order/orderRuleApi.js';

	// 订单自定义标记规则验证规则
	const orderTagRules = {
	  name: [
	    { required: true, message: '请输入标记名称', trigger: 'blur' },
	    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
	  ],
	  conditions: [
	    { required: true, message: '请选择标记颜色', trigger: 'change' }
	  ]
	}

	export default{
	    name: 'orderTagList',
	    components:{ Plus,Edit,Delete,GlobalTable,Search,Help,Document,Goods,InfoFilled},
	    setup(){
			let globalTable=ref(GlobalTable);
			let tableData=reactive({records:[],total:0})
			let searchForm = reactive({
				status: '',
				name: ''
			})

			// 订单自定义标记弹窗相关
			const orderTagDialogVisible = ref(false)
			const orderTagFormRef = ref(null)
			const saveLoading = ref(false)
			const orderTagForm = reactive({
				id: '',
				name: '',
				conditions: '#409EFF', // 默认颜色
				method: '0', // 默认不冻结
				status: true,
				remark: ''
			})

			onMounted(async ()=>{
				refreshTable();
			})

			function addRule(){
				// 重置表单
				Object.assign(orderTagForm, {
					id: '',
					name: '',
					conditions: '#409EFF',
					method: '0',
					status: true,
					remark: ''
				})
				orderTagDialogVisible.value = true
			}

			// 保存订单自定义标记规则
			async function saveOrderTagRule() {
				if (!orderTagFormRef.value) return
				
				try {
					await orderTagFormRef.value.validate()
					saveLoading.value = true
					
					// 构建保存参数
					const params = {
						id: orderTagForm.id || "",
						name: orderTagForm.name,
						conditions: orderTagForm.conditions,
						method: orderTagForm.method,
						status: orderTagForm.status ? 1 : 0,
						remark: orderTagForm.remark || "",
						ruleType: 6
					}
					
					const res = await orderRuleApi.editOrderTagRule(params)
					if (res.code === '200' || res.code === '201') {
						ElMessage.success(orderTagForm.id ? '保存成功' : '添加成功')
						orderTagDialogVisible.value = false
						refreshTable()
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
					saveLoading.value = false
				}
			}

			let selectRows = ref([])
			function selectionChange(val){
				selectRows.value =val
			}
			function removeRule(){
			 if(selectRows.value==''){
				ElMessage.error('请勾选要删除的信息!');
				return;
			}
				 ElMessageBox.confirm(
				    '您确定要删除当前选中的规则吗?',
				    '删除规则',
				    {
				      confirmButtonText: '确定',
				      cancelButtonText: '取消',
				      type: 'warning',
				    }
				  )
				    .then(() => {
						let ids=[];
						selectRows.value.forEach((item)=>{
							ids.push(item.id);
						})
					 orderRuleApi.deleteRule(ids).then(()=>{
						 ElMessage.success( '删除成功');
						 refreshTable();
					 }).catch((error) => {
						// 处理请求错误，特别是CanceledError
						if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
							// 请求被取消，静默处理，不显示错误信息
							console.log('请求被取消:', error.message);
							return;
						}
						// 其他错误则显示错误信息
						console.error('删除失败:', error);
						ElMessage.error('删除失败');
					 })

				    })
				    .catch(() => {
				      ElMessage.info( '取消操作');
				    })
			}

			function searchConfirm() {
				refreshTable()
			}

			function resetSearch() {
				searchForm.status = ''
				searchForm.name = ''
				refreshTable()
			}

			function refreshTable(){
				globalTable.value.loadTable();
			}

			function loadTableData(param){
				// 构建搜索参数
				const searchParam = {
					...param,
					name: searchForm.name || '',
					status: searchForm.status !== '' ? searchForm.status : null
				}

				orderRuleApi.getOrderTagRuleListByPage(searchParam).then((res)=>{
					if (res.code === '200' || res.code === '201') {
						// res.data 直接是数组
						let records = Array.isArray(res.data) ? res.data : []
						
						// 处理数据格式 - 将布尔值转换为数字
						records = records.map(item => ({
							...item,
							status: item.status ? 1 : 0
						}))
						
						tableData.records = records
						// total 在根级别
						tableData.total = res.total || records.length
					} else {
						tableData.records = []
						tableData.total = 0
					}
				}).catch((error) => {
					// 处理请求错误，特别是CanceledError
					if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
						// 请求被取消，静默处理，不显示错误信息
						console.log('请求被取消:', error.message);
						return;
					}
					// 其他错误则显示错误信息
					console.error('加载数据失败:', error);
					ElMessage.error('加载数据失败');
					tableData.records = []
					tableData.total = 0
				})
			}
			
			function editRule(index,row){
				// 填充表单数据
				Object.assign(orderTagForm, {
					id: row.id,
					name: row.name || '',
					conditions: row.conditions || '#409EFF',
					method: row.method || '0',
					status: row.status === 1 || row.status === true,
					remark: row.remark || ''
				})

				orderTagDialogVisible.value = true
			}

			return{
				loadTableData,
				globalTable,
				tableData,
				refreshTable,
				addRule,
				removeRule,
				selectRows,
				selectionChange,
				searchConfirm,
				editRule,
				resetSearch,
				searchForm,
				orderTagDialogVisible,
				orderTagFormRef,
				saveLoading,
				orderTagForm,
				orderTagRules,
				saveOrderTagRule
			}
	    }

	}
</script>

<style scoped>
/* 颜色显示样式 */
.color-display {
  display: inline-block;
  width: 80px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  text-align: center;
  line-height: 24px;
  font-size: 11px;
  color: white;
  text-shadow: 0 0 2px rgba(0,0,0,0.5);
}

/* 弹窗表单样式 */
:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #303133;
}

:deep(.el-textarea__inner) {
  font-family: 'Courier New', monospace;
  font-size: 13px;
}

:deep(.el-color-picker) {
  vertical-align: middle;
}
</style>