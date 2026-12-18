<template>
	 <div class="con-header">
	 <el-row>
			 <el-space >
				<el-button v-hasPerm="'erp:addr:black:list:rule:add'" @click="addRule" type="primary" class="im-but-one">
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
					placeholder="规则名称"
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
        v-hasPerm="'erp:addr:black:list:rule:del'"
				type="danger"
				@click="removeRule"
				:disabled="!selectRows || selectRows.length === 0"
				>
					<el-icon><Delete /></el-icon>
					<span>删除</span>
				</el-button>
				<!-- <el-button type="warning" @click="testTool" >测试工具</el-button> -->
			 </el-space >
	 </el-row>
	 </div>
	 <el-row>
	 <el-col :span="24">
	 	<GlobalTable ref="globalTable" :tableData="tableData"  height="calc(100vh - 252px)"   @loadTable="loadTableData" :stripe="true"
		 @selectionChange = "selectionChange">
	 	  <template #field>
	 	    <el-table-column type="selection" width="38" fixed="left"/>
	 	    <el-table-column prop="name"  label="规则名称" fixed="left" min-width="120"/>
			 <el-table-column prop="conditions"  label="匹配字符" fixed="left"/>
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
	 	            <el-button v-hasPerm="'erp:addr:black:list:rule:edit'"   class='el-button--blue' @click="editRule(scope.$index, scope.row)">编辑</el-button>
	 	        </template>
	 	    </el-table-column>
	     </template>
	 </GlobalTable>
  </el-col>
 </el-row>

 <!-- 地址黑名单规则新增/编辑弹窗 -->
 <el-dialog
  v-model="addressBlackDialogVisible"
  :title="addressBlackForm.id ? '编辑地址黑名单规则' : '新增地址黑名单规则'"
  width="600px"
  :close-on-click-modal="false"
>
  <!-- 说明信息 -->
  <div class="info-tips">
    <div class="tips-header">
      <el-icon><InfoFilled /></el-icon>
      <span>说明</span>
    </div>
    <div class="tips-content">
      <p>1、"%"表示任意字符，可添加到所设名称任意位置构成匹配字符结构，需要自行设置。</p>
      <p>2、设置逻辑如下，例如：设置为"%ABC abc%"，则"···ABC abc···"符合匹配要求；若设置为"%ABC%abc%"，则"···ABC···abc···"符合匹配要求</p>
    </div>
  </div>

  <!-- 表单 -->
  <el-form
    ref="addressBlackFormRef"
    :model="addressBlackForm"
    :rules="addressBlackRules"
    label-width="100px"
    style="margin-top: 20px;"
  >
    <el-form-item label="规则名称" prop="name">
      <el-input
        v-model="addressBlackForm.name"
        placeholder="请输入规则名称"
        maxlength="50"
        show-word-limit
      />
    </el-form-item>

    <el-form-item prop="status" label="状态">
            <el-switch v-model="addressBlackForm.status" active-text="启用" inactive-text="禁用" />
          </el-form-item>

    <el-form-item label="匹配字符" prop="conditions">
      <el-input
        v-model="addressBlackForm.conditions"
        placeholder="请输入匹配字符，可使用%作为通配符"
      />
    </el-form-item>

    <el-form-item label="备注" prop="remark">
      <el-input
        v-model="addressBlackForm.remark"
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
      <el-button @click="addressBlackDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveAddressBlackRule" :loading="saveLoading">
        {{ addressBlackForm.id ? '保存' : '确定' }}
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

	const ruleTypeMap = {
	  1: '自动分仓',
	  2: '自动拆单',
	  3: '自动审核',
	  4: '门牌号拆分',
	  5: '地址黑名单'
	}

	// 标记规则
const tagRules = {
  dictItemName: [
    { required: true, message: '请输入标记名称', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
  ]
}

// 地址黑名单规则验证规则
const addressBlackRules = {
  name: [
    { required: true, message: '请输入规则名称', trigger: 'blur' },
    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ],
  conditions: [
    { required: true, message: '请输入匹配字符', trigger: 'blur' },
    { min: 1, max: 500, message: '长度在 1 到 500 个字符', trigger: 'blur' }
  ]
}

	export default{
	    name: 'addressBlackList',
	    components:{ Plus,Edit,Delete,GlobalTable,Search,Help,Document,Goods,InfoFilled},
	    setup(){
			let globalTable=ref(GlobalTable);
			let tableData=reactive({records:[],total:0})
			let router = useRouter();
			let route = useRoute();
			let searchForm = reactive({
				status: '',
				name: ''
			})

			// 地址黑名单弹窗相关
			const addressBlackDialogVisible = ref(false)
			const addressBlackFormRef = ref(null)
			const saveLoading = ref(false)
			const addressBlackForm = reactive({
				id: '',
				name: '',
				status: true,
				conditions: '',
				remark: ''
			})

			onMounted(()=>{
				refreshTable();
			})

			function addRule(){
				// 重置表单
				Object.assign(addressBlackForm, {
					id: '',
					name: '',
					status: true,
					conditions: '',
					remark: ''
				})
				addressBlackDialogVisible.value = true
			}

			// 保存地址黑名单规则
			async function saveAddressBlackRule() {
				if (!addressBlackFormRef.value) return
				
				try {
					await addressBlackFormRef.value.validate()
					saveLoading.value = true
					
					const params = {
						...addressBlackForm,
						status: addressBlackForm.status ? 1 : 0, // 转换为数字格式
						ruleType: 5 // 地址黑名单规则类型
					}
					
					const res = await orderRuleApi.editAddressBlackRule(params)
					if (res.code === '200' || res.code === '201') {
						ElMessage.success(addressBlackForm.id ? '保存成功' : '添加成功')
						addressBlackDialogVisible.value = false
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
						// let param={"ids":ids};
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
				// 将搜索条件合并到请求参数中，让后端处理分页和过滤
				const requestParam = {
					...param,
					name: searchForm.name || '',
					status: searchForm.status !== '' ? searchForm.status : null
				}
				
				orderRuleApi.getAddressBlackRuleListByPage(requestParam).then((res)=>{
					if (res.code === '201' && Array.isArray(res.data)) {
						// 处理数据
						let records = res.data.map(item => ({
							...item,
							status: item.status ? 1 : 0
						}))
						
						tableData.records = records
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
				Object.assign(addressBlackForm, {
					id: row.id,
					name: row.name || '',
					status: row.status === 1 || row.status === true,
					conditions: row.conditions || '',
					remark: row.remark || ''
				})
				addressBlackDialogVisible.value = true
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
				ruleTypeMap,
				addressBlackDialogVisible,
				addressBlackFormRef,
				saveLoading,
				addressBlackForm,
				addressBlackRules,
				saveAddressBlackRule
			}
	    }

	}
</script>

<style scoped>
/* 地址黑名单弹窗样式 */
.info-tips {
  background: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 6px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: #409EFF;
  margin-bottom: 8px;
  font-size: 14px;
}

.tips-header .el-icon {
  font-size: 16px;
}

.tips-content {
  color: #606266;
  font-size: 13px;
  line-height: 1.6;
}

.tips-content p {
  margin: 4px 0;
}

.tips-content p:first-child {
  margin-top: 0;
}

.tips-content p:last-child {
  margin-bottom: 0;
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

:deep(.el-radio-group) {
  display: flex;
  gap: 20px;
}

:deep(.el-radio__label) {
  font-size: 14px;
}
</style>