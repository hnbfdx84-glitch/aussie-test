<template>
	 <div class="con-header">
	 <el-row>
			 <el-space >
				<el-button v-hasPerm="'erp:house:number:rule:add'"   @click="addRule" type="primary" class="im-but-one">
				    <plus theme="outline" size="18" fill="#fff" :strokeWidth="4"/>
				    <span>添加</span>
				</el-button>

				<el-select v-model="searchForm.status" clearable placeholder="启用状态" style="width: 110px" @change="searchConfirm">
				    <el-option label="启用" :value=1></el-option>
				    <el-option label="禁用" :value=0></el-option>
				</el-select>
				<el-select v-model="searchForm.method" clearable placeholder="截取类型" style="width: 140px" @change="searchConfirm">
				    <el-option label="从第一个数字开始" :value="'1'"></el-option>
				    <el-option label="从最后一个数字开始" :value="'2'"></el-option>
				    <el-option label="门牌号在前" :value="'3'"></el-option>
					<el-option label="只截取第一组数字" :value="'4'"></el-option>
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
				type="danger"
				@click="removeRule"
				:disabled="!selectRows || selectRows.length === 0"
        v-hasPerm="'erp:house:number:rule:del'"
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
	 	    <el-table-column prop="name"  label="规则名称" fixed="left" min-width="120"/>
			 <el-table-column prop="method"  label="截取类型" fixed="left" min-width="120" show-overflow-tooltip>
				<template #default="scope">
					{{ getMethodText(scope.row.method) }}
				</template>
			 </el-table-column>
			 <el-table-column prop="conditions"  label="国家" show-overflow-tooltip>
				<template #default="scope">
					{{ formatCountries(scope.row.conditions) }}
				</template>
			 </el-table-column>
			 <el-table-column prop="conditionsAction"  label="运输方式" min-width="200">
				<template #default="scope">
					<div class="logistics-cell">{{ formatLogistics(scope.row.conditionsAction) }}</div>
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
	 	            <el-button v-hasPerm="'erp:house:number:rule:edit'" class='el-button--blue' @click="editRule(scope.$index, scope.row)">编辑</el-button>
	 	        </template>
	 	    </el-table-column>
	     </template>
	 </GlobalTable>
  </el-col>
 </el-row>

 <!-- 门牌号拆分规则新增/编辑弹窗 -->
 <el-dialog
  v-model="houseNumberDialogVisible"
  :title="houseNumberForm.id ? '编辑门牌号拆分规则' : '新增门牌号拆分规则'"
  width="900px"
  :close-on-click-modal="false"
>
  <div class="dialog-content">
    <!-- 左侧规则说明 -->
    <div class="left-panel">
      <div class="rule-tips">
        <div class="tips-header">
          <el-icon><InfoFilled /></el-icon>
          <span>规则说明</span>
        </div>
        <div class="tips-content">
          <div class="rule-item">
            <h4>从第一个数字开始</h4>
            <p>从地址第一个数字开始匹配，如 str 10 Teichstr 365B，截取结果是：10 Teichstr 365B</p>
          </div>
          <div class="rule-item">
            <h4>从最后一个数字开始</h4>
            <p>从地址最后一个数字开始匹配，如 Marktplatz 11B，截取结果是：11B</p>
          </div>
          <div class="rule-item">
            <h4>门牌号在前</h4>
            <p>门牌号在前的地址，从第一位数字截取到连续的最后一位数字，如 10 Cord 3 street，截取结果是：10 Cord 3</p>
          </div>
          <div class="rule-item">
            <h4>只截取第一组数字</h4>
            <p>门牌号在前只截取地址中的第一组数字，如 Rua da Escola 207 Meixedo,截取结果是：207</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧表单 -->
    <div class="right-panel">
      <el-form
        ref="houseNumberFormRef"
        :model="houseNumberForm"
        :rules="houseNumberRules"
        label-width="100px"
      >
        <el-form-item label="规则名称" prop="name">
          <el-input
            v-model="houseNumberForm.name"
            placeholder="请输入规则名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="截取类型" prop="method">
          <el-select v-model="houseNumberForm.method" placeholder="请选择截取类型" style="width: 100%">
            <el-option label="从第一个数字开始" :value="'1'"></el-option>
            <el-option label="从最后一个数字开始" :value="'2'"></el-option>
            <el-option label="门牌号在前" :value="'3'"></el-option>
            <el-option label="只截取第一组数字" :value="'4'"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="国家" prop="conditions">
          <el-select 
            v-model="houseNumberForm.conditions" 
            placeholder="请选择国家（可选）" 
            style="width: 100%"
            filterable
            clearable
            multiple
            @change="onCountryChange"
          >
            <el-option 
              v-for="country in countryList" 
              :key="country.id" 
              :label="country.name" 
              :value="country.id"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item label="运输方式" prop="conditionsAction">
          <el-select 
            v-model="houseNumberForm.conditionsAction" 
            placeholder="请选择运输方式" 
            style="width: 100%"
            filterable
            clearable
            multiple
          >
            <el-option 
              v-for="logistics in logisticsTypeList" 
              :key="logistics.logisticsId" 
              :label="logistics.logisticsName" 
              :value="logistics.logisticsId"
            ></el-option>
          </el-select>
        </el-form-item>

        <el-form-item prop="status" label="状态">
          <el-switch v-model="houseNumberForm.status" active-text="启用" inactive-text="禁用" />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="houseNumberForm.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注信息（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
    </div>
  </div>

  <template #footer>
    <span class="dialog-footer">
      <el-button @click="houseNumberDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="saveHouseNumberRule" :loading="saveLoading">
        {{ houseNumberForm.id ? '保存' : '确定' }}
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

	const methodMap = {
	  '1': '从第一个数字开始',
	  '2': '从最后一个数字开始',
	  '3': '门牌号在前',
	  '4': '只截取第一组数字'
	}

	// 门牌号拆分规则验证规则
	const houseNumberRules = {
	  name: [
	    { required: true, message: '请输入规则名称', trigger: 'blur' },
	    { min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
	  ],
	  method: [
	    { required: true, message: '请选择截取类型', trigger: 'change' }
	  ],
	  logisticsType: [
	    { required: true, message: '请选择运输方式', trigger: 'change' }
	  ],
	}

	export default{
	    name: 'houseNumberList',
	    components:{ Plus,Edit,Delete,GlobalTable,Search,Help,Document,Goods,InfoFilled},
	    setup(){
			let globalTable=ref(GlobalTable);
			let tableData=reactive({records:[],total:0})
			let searchForm = reactive({
				status: '',
				method: '',
				name: ''
			})

			// 门牌号拆分弹窗相关
			const houseNumberDialogVisible = ref(false)
			const houseNumberFormRef = ref(null)
			const saveLoading = ref(false)
			const houseNumberForm = reactive({
				id: '',
				name: '',
				method: '', // 改为空字符串
				conditions: [], // 改为数组存储国家对象
				logisticsType: [], // 改为数组存储运输方式对象
				status: true,
				remark: ''
			})

			// 下拉选项数据
			const countryList = ref([])
			const logisticsTypeList = ref([])

			onMounted(async ()=>{
				refreshTable();
				await loadCountryList()
				await loadLogisticsTypeList([], '') // 初始化为空数组，无模糊查询
			})

			// 获取国家列表
			async function loadCountryList() {
				try {
					const res = await orderRuleApi.getCountryList()
					if (res.code === '200' || res.code === '201') {
						countryList.value = res.data || []
					}
				} catch (error) {
					console.error('获取国家列表失败:', error)
				}
			}

			// 获取运输方式列表
			async function loadLogisticsTypeList(countryCodes, logisticsType = '') {
				try {
					// 确保countryCodes是数组格式
					// const countryList = Array.isArray(countryCodes) ? countryCodes : []
					const params = {
						// countryList: countryList,
						logisticsType: logisticsType || ''
					}
					const res = await orderRuleApi.getLogisticsTypeListByCountry(params)
					if (res.code === '200' || res.code === '201') {
						logisticsTypeList.value = res.data || []
					}
				} catch (error) {
					console.error('获取运输方式列表失败:', error)
				}
			}

			// 监听国家选择变化
			function onCountryChange() {
				// 清空运输方式选择
				houseNumberForm.logisticsType = []
				// 获取选中国家的代码列表
				// const selectedCountryCodes = houseNumberForm.conditions.map(countryId => {
				// 	const country = countryList.value.find(c => c.id === countryId)
				// 	return country ? country.code : ''
				// }).filter(code => code) // 过滤掉空值
				
				// 重新加载运输方式列表
				// loadLogisticsTypeList(selectedCountryCodes, '')
			}

			// 获取截取类型文本
			function getMethodText(method) {
				return methodMap[method] || ''
			}

			function addRule(){
				// 重置表单
				Object.assign(houseNumberForm, {
					id: '',
					name: '',
					method: '', // 改为空字符串
					conditions: [], // 改为数组存储国家对象
					logisticsType: [], // 改为数组存储运输方式对象
					status: true,
					remark: ''
				})
				houseNumberDialogVisible.value = true
			}

			// 保存门牌号拆分规则
			async function saveHouseNumberRule() {
				if (!houseNumberFormRef.value) return
				
				try {
					await houseNumberFormRef.value.validate()
					saveLoading.value = true
					
					// 构建保存参数，确保数据结构正确
					const params = {
						id: houseNumberForm.id || "",
						name: houseNumberForm.name,
						method: houseNumberForm.method, // 已经是字符串，不需要转换
						conditions: houseNumberForm.conditions.map(countryId => {
							// 根据countryId找到对应的国家对象
							const country = countryList.value.find(c => c.id === countryId)
							return country || { id: countryId }
						}),
						conditionsAction: houseNumberForm.conditionsAction.map(logisticsId => {
							// 根据logisticsId找到对应的运输方式对象
							const logistics = logisticsTypeList.value.find(l => l.logisticsId === logisticsId)
							return logistics || { logisticsId: logisticsId }
						}),
						status: houseNumberForm.status ? 1 : 0,
						remark: houseNumberForm.remark || "",
						ruleType: 4
					}
					
					const res = await orderRuleApi.editHouseNumberRule(params)
					if (res.code === '200' || res.code === '201') {
						ElMessage.success(houseNumberForm.id ? '保存成功' : '添加成功')
						houseNumberDialogVisible.value = false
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
				searchForm.method = ''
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
					status: searchForm.status !== '' ? searchForm.status : null,
					method: searchForm.method !== '' ? searchForm.method : null
				}
				
				orderRuleApi.getHouseNumberRuleListByPage(requestParam).then((res)=>{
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
				Object.assign(houseNumberForm, {
					id: row.id,
					name: row.name || '',
					method: row.method || '', // 直接使用字符串值
					conditions: [],
					conditionsAction: [],
					status: row.status === 1 || row.status === true,
					remark: row.remark || ''
				})

				// 处理国家数据
				if (row.conditions) {
					if (typeof row.conditions === 'string') {
						try {
							const parsedConditions = JSON.parse(row.conditions)
							houseNumberForm.conditions = Array.isArray(parsedConditions) 
								? parsedConditions.map(country => country.id)
								: []
						} catch (e) {
							houseNumberForm.conditions = []
						}
					} else if (Array.isArray(row.conditions)) {
						houseNumberForm.conditions = row.conditions.map(country => country.id)
					}
				}

				// 处理运输方式数据
				if (row.conditionsAction) {
					if (typeof row.conditionsAction === 'string') {
						try {
							const parsedLogistics = JSON.parse(row.conditionsAction)
							houseNumberForm.conditionsAction = Array.isArray(parsedLogistics)
								? parsedLogistics.map(logistics => logistics.logisticsId)
								: []
						} catch (e) {
							houseNumberForm.conditionsAction = []
						}
					} else if (Array.isArray(row.conditionsAction)) {
						houseNumberForm.conditionsAction = row.conditionsAction.map(logistics => logistics.logisticsId)
					}
				}

				// 根据选中的国家加载对应的运输方式列表
				// const selectedCountryCodes = houseNumberForm.conditions.map(countryId => {
				// 	const country = countryList.value.find(c => c.id === countryId)
				// 	return country ? country.code : ''
				// }).filter(code => code)
				
				// loadLogisticsTypeList(selectedCountryCodes, '')

				houseNumberDialogVisible.value = true
			}

			// 格式化国家显示
			function formatCountries(countries) {
				if (!countries) return '未指定'
				
				// 如果是字符串，尝试解析
				if (typeof countries === 'string') {
					try {
						countries = JSON.parse(countries)
					} catch (e) {
						return countries // 如果解析失败，直接返回原字符串
					}
				}
				
				// 如果是数组
				if (Array.isArray(countries)) {
					return countries.map(country => {
						if (typeof country === 'object' && country.code) {
							return country.code
						} else if (typeof country === 'string') {
							// 如果是ID字符串，尝试从countryList中找到对应的名称
							const foundCountry = countryList.value.find(c => c.id === country)
							return foundCountry ? foundCountry.code : country
						}
						return country
					}).join('、')
				}
				
				return ''
			}

			// 格式化运输方式显示
			function formatLogistics(logistics) {
				if (!logistics) return ''
				
				// 如果是字符串，尝试解析
				if (typeof logistics === 'string') {
					try {
						logistics = JSON.parse(logistics)
					} catch (e) {
						return logistics // 如果解析失败，直接返回原字符串
					}
				}
				
				// 如果是数组
				if (Array.isArray(logistics)) {
					return logistics.map(item => {
						if (typeof item === 'object' && item.logisticsName) {
							return item.logisticsName
						} else if (typeof item === 'string') {
							// 如果是ID字符串，尝试从logisticsTypeList中找到对应的名称
							const foundLogistics = logisticsTypeList.value.find(l => l.logisticsId === item)
							return foundLogistics ? foundLogistics.logisticsName : item
						}
						return item
					}).join('\n')
				}
				
				return ''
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
				methodMap,
				houseNumberDialogVisible,
				houseNumberFormRef,
				saveLoading,
				houseNumberForm,
				houseNumberRules,
				saveHouseNumberRule,
				countryList,
				logisticsTypeList,
				getMethodText,
				formatCountries,
				formatLogistics,
				loadLogisticsTypeList,
				onCountryChange
			}
	    }

	}
</script>

<style scoped>
/* 弹窗内容布局 */
.dialog-content {
  display: flex;
  gap: 20px;
  min-height: 400px;
}

.left-panel {
  flex: 0 0 350px;
  border-right: 1px solid #e4e7ed;
  padding-right: 20px;
}

.right-panel {
  flex: 1;
  padding-left: 10px;
}

/* 说明信息样式 */
.rule-tips {
  background: #f0f9ff;
  border: 1px solid #b3d8ff;
  border-radius: 6px;
  padding: 16px;
  height: 100%;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  color: #409EFF;
  margin-bottom: 10px;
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

/* 规则说明样式 */
.rule-item {
  margin-bottom: 16px;
  padding: 12px;
  background: #ffffff;
  border-radius: 4px;
  border-left: 3px solid #409EFF;
}

.rule-item:last-child {
  margin-bottom: 0;
}

.rule-item h4 {
  color: #303133;
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.rule-item p {
  margin: 0;
  color: #606266;
  line-height: 1.5;
  font-size: 12px;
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

/* 运输方式单元格样式 */
.logistics-cell {
  white-space: pre-wrap;
  word-break: break-all;
  line-height: 1.5;
}
</style>