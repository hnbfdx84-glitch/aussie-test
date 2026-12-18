<template>
	<div class="con-header">
		<el-row>
			<el-space>
				<el-button v-hasPerm="'erp:order:rule:add'" @click="addRule" type="primary" class="im-but-one">
					<plus theme="outline" size="18" fill="#fff" :strokeWidth="4" />
					<span>添加</span>
				</el-button>

				<el-select v-model="searchForm.status" clearable placeholder="启用状态" style="width: 110px"
					@change="searchConfirm">
					<el-option label="启用" :value=1></el-option>
					<el-option label="禁用" :value=0></el-option>
				</el-select>
				<el-select v-model="searchForm.auditType" clearable placeholder="审核类型" style="width: 110px"
					@change="searchConfirm">
					<el-option label="人工审核" :value=1></el-option>
					<el-option label="自动审核" :value=2></el-option>
				</el-select>
				<el-select v-model="searchForm.levelSort" clearable placeholder="优先级排序" style="width: 120px"
					@change="searchConfirm">
					<el-option label="升序" :value=1></el-option>
					<el-option label="降序" :value=0></el-option>
				</el-select>
				<el-input v-model="searchForm.name" clearable placeholder="规则名称" style="width: 300px"
					@keyup.enter="searchConfirm" />
				<el-button type="primary" @click="searchConfirm">
					<el-icon style="font-size: 16px;align-items:center">
						<search />
					</el-icon>
					<span>查询</span>
				</el-button>
				<el-button @click="resetSearch"><el-icon>
						<Refresh />
					</el-icon>重置</el-button>
				<el-button v-hasPerm="'erp:order:rule:del'" type="danger" @click="removeRule" :disabled="!selectRows || selectRows.length === 0">
					<el-icon>
						<Delete />
					</el-icon>
					<span>删除</span>
				</el-button>
				<el-button v-hasPerm="'erp:order:rule:test:tool'" type="warning" @click="testTool"><el-icon>
						<Tools />
					</el-icon>测试工具</el-button>
			</el-space>
		</el-row>
	</div>
	<el-row>
		<el-col :span="24">
			<GlobalTable ref="globalTable" :tableData="tableData" height="calc(100vh - 252px)"
				@loadTable="loadTableData" :stripe="true" @selectionChange="selectionChange">
				<template #field>
					<el-table-column type="selection" width="38" fixed="left" />
					<!-- <el-table-column prop="ruleType"  label="规则类型" fixed="left"
			   :formatter="row => ruleTypeMap[row.ruleType] || row.ruleType" /> -->
					<el-table-column prop="name" label="规则名称" fixed="left" min-width="200" show-overflow-tooltip>
						<template #default="scope">
							<div style="white-space: pre-wrap; word-break: break-all;">
								{{ scope.row.name }}
							</div>
						</template>
					</el-table-column>
					<el-table-column prop="auditType" label="审核类型" fixed="left"
						:formatter="row => auditTypeMap[row.auditType] || row.auditType" />
					<el-table-column label="自定义标记" fixed="left" v-if="showCustomMarkColumn" min-width="170">
						<template #default="scope">
							<span v-if="scope.row.auditType === 1">
								<template v-if="scope.row.orderTag">
									<span class="tag-display">
										<span class="tag-color"
											:style="{ backgroundColor: scope.row.orderTag.code || '#409EFF' }"></span>
										<span class="tag-name">{{ scope.row.orderTag.name }}</span>
									</span>
								</template>
								<span v-else>-</span>
							</span>
							<span v-else style="color: #909399;">-</span>
						</template>
					</el-table-column>
					<el-table-column prop="level" label="优先级" fixed="left" />
					<el-table-column prop="status" label="状态" align="center">
						<template #default="scope">
							<el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
								{{ scope.row.status === 1 ? '启用' : '禁用' }}
							</el-tag>
						</template>
					</el-table-column>
					<el-table-column prop="opName" label="操作人" />
					<el-table-column prop="createTime" label="创建时间" width="170" />
					<el-table-column prop="updateTime" label="最后修改时间" width="170" />
					<el-table-column prop="operate" label="操作" width="120">
						<template #default="scope">
							<el-button class='el-button--blue' @click="showRule(scope.$index, scope.row)">详情</el-button>
							<el-button class='el-button--blue' v-hasPerm="'erp:order:rule:edit'" @click="editRule(scope.$index, scope.row)">编辑</el-button>
						</template>
					</el-table-column>
				</template>
			</GlobalTable>
		</el-col>
	</el-row>

	<!-- 详情弹窗 -->
	<el-dialog v-model="detailDialogVisible" title="订单审核规则详情" width="1300px" :close-on-click-modal="false">
		<div v-if="ruleDetail" class="detail-container">
			<!-- 左侧：已选条件 -->
			<div class="detail-section detail-left">
				<h3>已选条件</h3>
				<div class="condition-list">
					<template v-for="(cond, index) in ruleDetail.conditions || []" :key="cond.key">
						<div class="condition-item" :class="{ 'even-row': index % 2 === 0 }">
							<div class="condition-label">{{ cond.label }}</div>
							<div class="condition-operator">
								<span v-if="cond.key !== 'BUYER_MESSAGE'
									&& cond.key !== 'EXIST_PHONE'
									&& cond.key !== 'EXIST_HOUSE_NUMBER'
									&& cond.key !== 'EXIST_COMPANY_NAME'
									&& cond.key !== 'CONTAIN_WI_ORDER'
									&& cond.key !== 'EXIST_EMAIL'
									&& cond.key !== 'EXIST_SAME_BUYER_SAME_TIME'" 
									class="operator-text">{{
										operatorMap[cond.operator] || cond.operator }}</span>
							</div>
							<div class="condition-value">
								<!-- 数量范围、地址长度范围、金额范围处理 -->
								<template v-if="(cond.key === 'ORDER_TOTAL_QUANTITY'
									|| cond.key === 'ADDRESS1_LENGTH'
									|| cond.key === 'ADDRESS2_LENGTH'
									|| cond.key === 'INTACT_ADDRESS_LENGTH'
									|| cond.key === 'NAME_LENGTH'
									|| cond.key === 'PROVINCE_LENGTH'
									|| cond.key === 'HOUSE_NUMBER_LENGTH'
									|| cond.key === 'ORDER_AMOUNT'
									|| cond.key === 'FREIGHT_AMOUNT'
									|| cond.key === 'INVENTORY_QUANTITY')
									&& (cond.operator === 'BETWEEN' || cond.operator === 'NOT_BETWEEN')">
									{{ cond.qtyMin }} ~ {{ cond.qtyMax }}
								</template>
								<template v-if="cond.key === 'FREIGHT_PERCENT'
									&& (cond.operator === 'BETWEEN' || cond.operator === 'NOT_BETWEEN')">
									{{ cond.qtyMin }} ~ {{ cond.qtyMax }}%
								</template>
								<template v-else-if="cond.key === 'WAREHOUSE_SKU'
									|| cond.key === 'PRESALE_WAREHOUSE_SKU'
									|| cond.key === 'PROVINCE'
									|| cond.key === 'POST_CODE'
									|| cond.key === 'SPECIAL_DATES'
									|| cond.key === 'TIME_INTERVAL'
									|| cond.key === 'PHONE_FORMAT'
                  || cond.key === 'TRACKING_NUMBER_FORMAT'">
									<div v-for="(line, idx) in (cond.value || '').split('\n')" :key="idx"
										class="value-item">
										{{ line }}
									</div>
								</template>
								<!-- 数组值处理 -->
								<template v-else-if="Array.isArray(cond.valueList)">
									<template v-if="cond.key === 'ORDER_DESTINATION' || cond.key === 'PLATFORM'">
										{{cond.valueList.filter(item => !(cond.key === 'PLATFORM' && (item.code ===
                      'IE_HRN' || item.code === 'UK_HRN' || item.code.includes('_SHEIN')))).map(item => item.name).join('、')
                    }}
									</template>
									<template v-else>
                    <div v-for="item in cond.valueList.filter(item => !(cond.key === 'PLATFORM' && (item.code ===
										'IE_HRN' || item.code === 'UK_HRN' || item.code.includes('_SHEIN'))))"
											:key="item.id" class="value-item">
											{{ item.name }}
										</div>
									</template>
									<template v-if="cond.key === 'ORDER_SOURCE'">
										<div v-for="(line, idx) in (cond.value || '').split('\n')" :key="idx"
											class="value-item">
											{{ line }}
										</div>
									</template>
								</template>
								<template v-else-if="cond.key === 'FREIGHT_PERCENT'">
									{{ cond.value }}%
								</template>
								<template v-else-if="cond.key === 'BUYER_MESSAGE'
									|| cond.key === 'EXIST_PHONE'
									|| cond.key === 'EXIST_HOUSE_NUMBER'
									|| cond.key === 'EXIST_COMPANY_NAME'
									|| cond.key === 'EXIST_EMAIL'
									|| cond.key === 'EXIST_SAME_BUYER_SAME_TIME'">
									{{ cond.value === '1' ? '有' : '无' }}
								</template>
								<template v-else-if="cond.key === 'CONTAIN_WI_ORDER'">
									{{ cond.value === '1' ? '包含' : '不包含' }}
								</template>
								<!-- 单个值处理 -->
								<template v-else>
									{{ cond.value }}
								</template>
							</div>
						</div>
					</template>
					<div v-if="!ruleDetail.conditions || ruleDetail.conditions.length === 0" class="no-conditions">
						暂无设置条件
					</div>
				</div>
			</div>

			<!-- 右侧：设定动作 -->
			<div class="detail-section detail-right">
				<h3>设定动作</h3>
				<div class="action-list">
					<div v-for="(item, index) in [
						{ label: '规则名称', content: ruleDetail.name },
						{
							label: '审核类型',
							content: ruleDetail.auditType === 1 ? '人工审核' : '自动审核'
						},
						...(ruleDetail.auditType === 1 ? [{
							label: '自定义标记',
							content: ruleDetail.orderTag ? {
								name: ruleDetail.orderTag.name,
								color: ruleDetail.orderTag.code || '#409EFF'
							} : '无'
						}] : []),
						{ label: '优先级', content: ruleDetail.level },
						{ label: '状态', content: ruleDetail.status ? '启用' : '禁用' },
						{ label: '规则说明', content: ruleDetail.remark || '无' }
					]" :key="item.label" class="action-item" :class="{ 'even-row': index % 2 === 0 }">
						<div class="action-label">{{ item.label }}</div>
						<div class="action-content">
							<template v-if="Array.isArray(item.content)">
								<div v-for="(content, idx) in item.content" :key="idx" class="value-item">
									{{ content }}
								</div>
							</template>
							<template
								v-else-if="item.label === '自定义标记' && typeof item.content === 'object' && item.content.name">
								<span class="tag-display">
									<span class="tag-color" :style="{ backgroundColor: item.content.color }"></span>
									<span class="tag-name">{{ item.content.name }}</span>
								</span>
							</template>
							<template v-else>
								{{ item.content }}
							</template>
						</div>
					</div>
				</div>
			</div>
		</div>
	</el-dialog>

	<!-- 测试工具弹窗 -->
	<el-dialog v-model="testToolDialogVisible" title="订单审核规则测试工具" width="1300px">
		<el-form :model="testToolForm" label-width="100px" class="test-tool-form">
			<el-row :gutter="20">
				<el-col :span="6">
					<el-form-item label="审核类型">
						<el-select v-model="testToolForm.auditType" placeholder="请选择审核类型" style="width: 100%" clearable
							@change="handleAuditTypeChange">
							<el-option label="人工审核" :value="1" />
							<el-option label="自动审核" :value="2" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="6">
					<el-form-item label="规则">
						<el-select v-model="testToolForm.ruleId" placeholder="请选择审核规则" style="width: 100%" clearable
							filterable :loading="ruleLoading">
							<el-option v-for="item in ruleOptions" :key="item.value" :label="item.label"
								:value="item.value" />
						</el-select>
					</el-form-item>
				</el-col>
				<el-col :span="12">
					<el-form-item label="订单号">
						<el-input v-model="testToolForm.orderItemId" placeholder="请输入一个订单号，验证审核规则匹配结果"
							style="width: 100%" />
					</el-form-item>
				</el-col>
			</el-row>
		</el-form>
		<!-- 测试结果表格 -->
		<el-table :data="testToolResult" style="margin-top: 16px;" :loading="testLoading">
			<el-table-column prop="name" label="规则名称" width="180" show-overflow-tooltip>
				<template #default="scope">
					<div style="white-space: pre-wrap; word-break: break-all;">
						{{ scope.row.name }}
					</div>
				</template>
			</el-table-column>
			<el-table-column prop="auditType" label="审核规则" width="120">
				<template #default="scope">
					{{ auditTypeMap[scope.row.auditType] || scope.row.auditType }}
				</template>
			</el-table-column>
			<el-table-column prop="orderTag" label="自定义标记" width="200" v-if="showCustomMarkColumn">
				<template #default="scope">
					<span v-if="scope.row.auditType === 1">
						<template v-if="scope.row.orderTag">
							<span class="tag-display">
								<span class="tag-color"
									:style="{ backgroundColor: scope.row.orderTag.code || '#409EFF' }"></span>
								<span class="tag-name">{{ scope.row.orderTag.name }}</span>
							</span>
						</template>
						<span v-else>-</span>
					</span>
					<span v-else style="color: #909399;">-</span>
				</template>
			</el-table-column>
			<el-table-column prop="level" label="优先级" width="100" />
			<el-table-column prop="matchFlag" label="匹配结果" width="100">
				<template #default="scope">
					<el-button :type="scope.row.matchFlag ? 'success' : 'danger'" size="small">
						{{ scope.row.matchFlag ? '成功' : '失败' }}
					</el-button>
				</template>
			</el-table-column>
			<el-table-column prop="message" label="提示信息" min-width="300">
				<template #default="scope">
					<div style="white-space: pre-wrap; word-break: break-all;">
						{{ scope.row.message }}
					</div>
				</template>
			</el-table-column>
		</el-table>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="testToolDialogVisible = false">关闭</el-button>
				<el-button type="primary" @click="runTestTool" :loading="testLoading">测试</el-button>
			</span>
		</template>
	</el-dialog>
</template>

<script>
import { MenuUnfold, Plus, SettingTwo, Help, Copy, MoreOne } from '@icon-park/vue-next';
import { Edit, Delete, Search, Document, Goods } from '@element-plus/icons-vue'
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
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
const auditTypeMap = {
	1: '人工审核',
	2: '自动审核'
}

// 操作符映射
const operatorMap = {
	'CONTAIN': '包含',
	'NOT_CONTAIN': '不包含',
	'PREFIX': '前缀是',
	'NOT_PREFIX': '前缀不是',
	'SUFFIX': '后缀是',
	'NOT_SUFFIX': '后缀不是',
	'EQUAL': '等于',
	'NOT_EQUAL': '不等于',
	'LESS_THAN': '小于',
	'GREATER_THAN': '大于',
	'LESS_THAN_EQUAL': '小于等于',
	'GREATER_THAN_EQUAL': '大于等于',
	'BETWEEN': '介于',
	'NOT_BETWEEN': '不介于',
	'MATCH': '匹配' // 匹配
}

// 标记规则
const tagRules = {
	dictItemName: [
		{ required: true, message: '请输入标记名称', trigger: 'blur' },
		{ min: 1, max: 50, message: '长度在 1 到 50 个字符', trigger: 'blur' }
	]
}

export default {
	name: 'auditOrderList',
	components: { Plus, Edit, Delete, GlobalTable, Search, Help, Document, Goods },
	setup() {
		let globalTable = ref(GlobalTable);
		let tableData = reactive({ records: [], total: 0 })
		let router = useRouter();
		let route = useRoute();
		let searchForm = reactive({
			status: '',
			levelSort: '',
			name: '',
			auditType: ''
		})

		// 计算是否显示自定义标记列
		const showCustomMarkColumn = computed(() => {
			return tableData.records.some(row => row.auditType === 1)
		})

		onMounted(() => {
			refreshTable();
		})

		// 监听路由变化
		watch(() => route.path, (newPath, oldPath) => {
			// 如果是从编辑页面返回（路径包含edit）
			if (oldPath && oldPath.includes('edit')) {
				refreshTable();
			}
		}, { immediate: true });

		function addRule() {
			router.push({
				path: '/order/rule/auditOrder/edit',
				query: {
					title: "添加订单审核规则",
					path: '/order/rule/auditOrder/edit',
				}
			})
		}

		let selectRows = ref([])
		function selectionChange(val) {
			selectRows.value = val
		}
		function removeRule() {
			if (selectRows.value == '') {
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
					let ids = [];
					selectRows.value.forEach((item) => {
						ids.push(item.id);
					})
					// let param={"ids":ids};
					orderRuleApi.deleteRule(ids).then(() => {
						ElMessage.success('删除成功');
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
					ElMessage.info('取消操作');
				})
		}
		// 测试工具相关
		const testToolDialogVisible = ref(false)
		const testToolForm = ref({
			warehouseIds: [],
			logisticsIds: [],
			auditType: '',
			ruleId: '',
			orderItemId: ''
		})
		const testToolResult = ref([])
		const ruleOptions = ref([])
		const ruleLoading = ref(false)
		const warehouseOptions = ref([])
		const logisticsTypeOptions = ref([])
		const warehouseLoading = ref(false)
		const logisticsTypeLoading = ref(false)
		const allRuleOptions = ref([])
		const testLoading = ref(false)

		function testTool() {
			testToolDialogVisible.value = true
			testToolForm.value = {
				warehouseIds: [],
				logisticsIds: [],
				auditType: '',
				ruleId: '',
				orderItemId: ''
			}
			testToolResult.value = []
			ruleOptions.value = []
			// 默认加载所有规则
			loadAllAuditOrderRules()
		}

		async function loadAllAuditOrderRules() {
			ruleLoading.value = true
			try {
				const res = await orderRuleApi.getAuditOrderRuleList()
				if ((res.code === '200' || res.code === '201') && Array.isArray(res.data)) {
					allRuleOptions.value = res.data.map(item => ({ value: item.id, label: item.name, auditType: item.auditType }))
					ruleOptions.value = allRuleOptions.value.slice()
				} else {
					allRuleOptions.value = []
					ruleOptions.value = []
				}
			} finally {
				ruleLoading.value = false
			}
		}

		async function handleAuditTypeChange(val) {
			testToolForm.value.ruleId = ''   // 切换类型时清空已选规则
			if (!val) {
				ruleOptions.value = allRuleOptions.value.slice()
				return
			}
			ruleLoading.value = true
			try {
				ruleOptions.value = allRuleOptions.value.filter(item => item.auditType === val)
			} finally {
				ruleLoading.value = false
			}
		}

		async function fetchWarehouseOptions() {
			warehouseLoading.value = true
			try {
				const res = await orderRuleApi.getWarehouseList()
				if ((res.code === '200' || res.code === '201') && Array.isArray(res.data)) {
					warehouseOptions.value = res.data.map(item => ({ value: item.warehouseId, label: item.warehouseName }))
				} else {
					warehouseOptions.value = []
				}
			} finally {
				warehouseLoading.value = false
			}
		}

		async function fetchLogisticsTypeOptions(warehouseIds = []) {
			logisticsTypeLoading.value = true
			try {
				let params = {}
				if (warehouseIds && warehouseIds.length > 0) {
					params.warehouseId = warehouseIds.join(',')
				}
				const res = await orderRuleApi.getLogisticsTypeList(params)
				if ((res.code === '200' || res.code === '201') && Array.isArray(res.data)) {
					logisticsTypeOptions.value = res.data.map(item => ({ value: item.logisticsId, label: item.logisticsName }))
				} else {
					logisticsTypeOptions.value = []
				}
			} finally {
				logisticsTypeLoading.value = false
			}
		}

		async function handleTestToolWarehouseChange(value) {
			// 仓库变多时清空运输方式
			if (value.length > testToolForm.value.warehouseIds.length) {
				testToolForm.value.logisticsIds = []
			}
			await fetchLogisticsTypeOptions(value)
		}

		async function runTestTool() {
			if (!testToolForm.value.orderItemId) {
				ElMessage.error('请输入订单号')
				return
			}
			testLoading.value = true
			try {
				const res = await orderRuleApi.auditOrderTestTool({
					warehouseIds: testToolForm.value.warehouseIds,
					logisticsIds: testToolForm.value.logisticsIds,
					auditType: testToolForm.value.auditType,
					ruleId: testToolForm.value.ruleId,
					orderItemId: testToolForm.value.orderItemId
				})
				if (res.code === '200' || res.code === '201') {
					testToolResult.value = Array.isArray(res.data) ? res.data : [res.data]
				} else {
					ElMessage.error(res.msg || '测试失败')
					testToolResult.value = []
				}
			} catch (error) {
				ElMessage.error('测试工具执行失败')
				testToolResult.value = []
			} finally {
				testLoading.value = false
			}
		}

		function searchConfirm() {
			refreshTable()
		}

		function resetSearch() {
			searchForm.status = ''
			searchForm.levelSort = ''
			searchForm.name = ''
			searchForm.auditType = ''
			refreshTable()
		}

		function refreshTable() {
			globalTable.value.loadTable();
		}

		function loadTableData(param) {
			orderRuleApi.getAuditOrderRuleListByPage({
				...param,
				status: searchForm.status,
				name: searchForm.name,
				levelSort: searchForm.levelSort,
				auditType: searchForm.auditType,
				ruleType: 3
			}).then((res) => {
				if (res.code === '201' && Array.isArray(res.data)) {
					// 处理数据
					const records = res.data.map(item => ({
						...item,
						orderTag: item.orderTag,
						status: item.status ? 1 : 0,
						auditType: item.auditType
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
		function editRule(index, row) {
			// 显示加载状态
			const loadingInstance = ElMessage({
				message: '正在加载数据...',
				type: 'info',
				duration: 0, // 不自动关闭
				showClose: false
			})

			// 预加载编辑页面需要的数据
			Promise.all([
				orderRuleApi.getAuditOrderRuleDetail({ id: row.id }),
				orderRuleApi.getOrderTagList(),
				orderRuleApi.getOrderSourceList(),
				orderRuleApi.getPlatformList(),
				orderRuleApi.getCountryList(),
				orderRuleApi.getWarehouseList(),
				orderRuleApi.getLogisticsTypeList()
			]).then(([detailRes, tagRes, sourceRes, platformRes, countryRes, warehouseRes, logisticsRes]) => {
				// 关闭加载提示
				loadingInstance.close()

				// 检查主要的详情数据是否加载成功
				if (detailRes.code === '201' && detailRes.data) {
					// 将预加载的数据存储到sessionStorage中，供编辑页面使用
					const preloadData = {
						detail: detailRes.data,
						orderTags: tagRes.code === '201' ? tagRes.data : [],
						orderSources: sourceRes.code === '201' ? sourceRes.data : [],
						platforms: platformRes.code === '201' ? platformRes.data : [],
						countries: countryRes.code === '201' ? countryRes.data : [],
						warehouses: warehouseRes.code === '201' ? warehouseRes.data : [],
						logisticsTypes: logisticsRes.code === '201' ? logisticsRes.data : []
					}

					sessionStorage.setItem('auditOrderRulePreloadData', JSON.stringify(preloadData))

					// 跳转到编辑页面
					router.push({
						path: '/order/rule/auditOrder/edit',
						query: {
							id: row.id,
							title: "编辑订单审核规则",
							path: '/order/rule/auditOrder/edit',
							preloaded: 'true' // 标记数据已预加载
						}
					})
				} else {
					ElMessage.error('获取规则详情失败')
				}
			}).catch((error) => {
				// 关闭加载提示
				loadingInstance.close()

				// 处理请求错误，特别是CanceledError
				if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
					// 请求被取消，静默处理，不显示错误信息
					console.log('请求被取消:', error.message);
					return;
				}
				// 其他错误则显示错误信息
				console.error('加载数据失败:', error);
				console.error('获取详情失败:', error);
				ElMessage.error('获取详情失败')
			})
		}

		const detailDialogVisible = ref(false)
		const ruleDetail = ref(null)

		function showRule(index, row) {
			orderRuleApi.getAuditOrderRuleDetail({ id: row.id }).then(res => {
				if (res.code === '201' && res.data) {
					ruleDetail.value = res.data
					detailDialogVisible.value = true
				} else {
					ElMessage.error('获取详情失败')
				}
			}).catch((error) => {
				// 处理请求错误，特别是CanceledError
				if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') {
					// 请求被取消，静默处理，不显示错误信息
					console.log('请求被取消:', error.message);
					return;
				}
				// 其他错误则显示错误信息
				console.error('获取详情失败:', error);
				ElMessage.error('获取详情失败')
			})
		}

		return {
			loadTableData,
			globalTable,
			tableData,
			refreshTable,
			addRule,
			removeRule,
			showRule,
			testTool,
			selectRows,
			selectionChange,
			searchConfirm,
			editRule,
			resetSearch,
			searchForm,
			ruleTypeMap,
			auditTypeMap,
			operatorMap,
			detailDialogVisible,
			ruleDetail,
			testToolDialogVisible,
			testToolForm,
			testToolResult,
			ruleOptions,
			ruleLoading,
			handleAuditTypeChange,
			runTestTool,
			showCustomMarkColumn,
			warehouseOptions,
			logisticsTypeOptions,
			warehouseLoading,
			logisticsTypeLoading,
			handleTestToolWarehouseChange,
			fetchWarehouseOptions,
			fetchLogisticsTypeOptions,
			testLoading
		}
	}
}
</script>

<style scoped>
.detail-container {
	display: flex;
	gap: 16px;
	min-height: 400px;
	padding: 4px;
}

.detail-section {
	flex: 1;
	background: #fff;
	padding: 16px;
	border-radius: 6px;
	box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
	position: relative;
	overflow: hidden;
}

.detail-section::before {
	content: '';
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	height: 3px;
	background: linear-gradient(90deg, #409EFF, #67C23A);
}

.detail-section h3 {
	margin-bottom: 16px;
	font-size: 16px;
	font-weight: bold;
	color: #303133;
	position: relative;
	padding-left: 10px;
}

.detail-section h3::before {
	content: '';
	position: absolute;
	left: 0;
	top: 50%;
	transform: translateY(-50%);
	width: 3px;
	height: 14px;
	background: #409EFF;
	border-radius: 2px;
}

.detail-left {
	border-right: 1px solid #ebeef5;
}

.detail-right {
	border-left: 1px solid #ebeef5;
}

.condition-list,
.action-list {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.condition-item,
.action-item {
	display: flex;
	padding: 5px 5px;
	border-radius: 4px;
	background: #fff;
	border: 1px solid #ebeef5;
}

.condition-item.even-row {
	background: #f5f7fa;
}

.condition-label {
	width: 160px;
	color: #606266;
	font-weight: 500;
	padding-right: 12px;
	border-right: 1px solid #ebeef5;
	font-size: 14px;
	flex-shrink: 0;
}

.condition-operator {
	width: 90px;
	color: #333;
	padding: 0 12px;
	border-right: 1px solid #ebeef5;
	font-size: 14px;
	display: flex;
	align-items: center;
	flex-shrink: 0;
}

.condition-value {
	flex: 1;
	color: #333;
	padding-left: 12px;
	font-size: 14px;
	line-height: 1.5;
}

.action-label {
	width: 160px;
	color: #606266;
	font-weight: 500;
	padding-right: 12px;
	border-right: 1px solid #ebeef5;
	font-size: 14px;
}

.action-content {
	flex: 1;
	color: #333;
	padding-left: 12px;
	font-size: 14px;
	line-height: 1.5;
}

.value-item {
	padding: 3px 0;
	border-bottom: 1px dashed #ebeef5;
}

.value-item:last-child {
	border-bottom: none;
}

:deep(.el-dialog__header) {
	margin-right: 0;
	padding: 16px;
	border-bottom: 1px solid #ebeef5;
}

:deep(.el-dialog__title) {
	font-size: 16px;
	font-weight: 600;
	color: #303133;
}

:deep(.el-dialog__body) {
	padding: 16px;
}

:deep(.el-dialog__headerbtn) {
	top: 16px;
}

/* 添加滚动条样式 */
.detail-section {
	max-height: 500px;
	overflow-y: auto;
}

.detail-section::-webkit-scrollbar {
	width: 4px;
}

.detail-section::-webkit-scrollbar-thumb {
	background: #dcdfe6;
	border-radius: 2px;
}

.detail-section::-webkit-scrollbar-track {
	background: #f5f7fa;
}

.action-item.even-row {
	background: #f5f7fa;
}

.section-header {
	font-size: 16px;
	font-weight: bold;
	color: #409EFF;
}

/* 测试工具弹窗样式 */
.test-tool-form .el-form-item {
	margin-bottom: 3px;
}

.test-tool-form .el-form-item__label {
	font-size: 13px;
	color: #333;
	font-weight: 500;
	padding-right: 6px;
}

.test-tool-form .el-input,
.test-tool-form .el-select {
	font-size: 13px;
	min-height: 28px;
}

.test-tool-form .el-row {
	margin-bottom: 0;
}

@media (max-width: 900px) {
	.test-tool-form .el-row {
		flex-direction: column;
	}

	.test-tool-form .el-col-12 {
		width: 100% !important;
		max-width: 100% !important;
		flex: 0 0 100% !important;
	}
}

/* 添加无条件显示的样式 */
.no-conditions {
	text-align: center;
	color: #909399;
	font-size: 14px;
	padding: 20px;
	background: #f5f7fa;
	border-radius: 4px;
	border: 1px dashed #dcdfe6;
}

/* 自定义标记样式 */
.tag-display {
	display: inline-flex;
	align-items: center;
	gap: 6px;
	padding: 2px 8px;
	background: #f5f7fa;
	border-radius: 4px;
	border: 1px solid #e4e7ed;
}

.tag-color {
	width: 12px;
	height: 12px;
	border-radius: 2px;
	flex-shrink: 0;
}

.tag-name {
	font-size: 13px;
	color: #606266;
	font-weight: 500;
}

/* 操作符显示样式 */
.operator-text {
	display: inline-block;
	padding: 2px 8px;
	background: #409EFF;
	color: #fff;
	font-size: 12px;
	border-radius: 3px;
	font-weight: 500;
}
</style>