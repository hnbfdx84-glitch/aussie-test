<template>
	<el-dialog v-model="dialogVisible" title="关联的仓库SKU列表" width="700px" :close-on-click-modal="false"
		@close="handleClose">
		<div class="platform-sku-info">
			<el-descriptions :column="2" border size="small">
				<el-descriptions-item label="平台编码">
					<span class="info-value">{{ platformCode }}</span>
				</el-descriptions-item>
				<el-descriptions-item label="平台SKU">
					<span class="info-value primary">{{ platformSku }}</span>
				</el-descriptions-item>
			</el-descriptions>
		</div>

		<el-table :data="tableData" border stripe v-loading="loading" max-height="450" empty-text="暂无关联数据" class="relation-table">
			<el-table-column prop="materialSku" label="仓库SKU" min-width="160" show-overflow-tooltip>
				<template #default="{ row }">
					<span>{{ row.materialSku || '-' }}</span>
				</template>
			</el-table-column>
			<el-table-column prop="productQuantity" label="产品件数" width="100" align="center">
				<template #default="{ row }">
					<el-tag size="small" effect="plain">{{ row.productQuantity || 1 }}</el-tag>
				</template>
			</el-table-column>
			<el-table-column prop="amountRate" label="费用比例" width="120" align="center">
				<template #default="{ row }">
					<span>{{ (row.amountRate * 100).toFixed(2) }}%</span>
				</template>
			</el-table-column>
		</el-table>

		<template #footer>
			<span class="dialog-footer">
				<el-button @click="handleClose">关闭</el-button>
			</span>
		</template>
	</el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import orderListApi from '@/api/amazon/order/orderListApi.js'

const dialogVisible = ref(false)
const loading = ref(false)
const tableData = ref([])
const platformCode = ref('')
const platformSku = ref('')

// 打开对话框
const openDialog = async (code, sku) => {
	platformCode.value = code
	platformSku.value = sku
	dialogVisible.value = true
	await fetchData()
}

// 获取数据
const fetchData = async () => {
	if (!platformCode.value || !platformSku.value) {
		ElMessage.warning('平台代码和平台SKU不能为空')
		return
	}

	loading.value = true
	try {
		const response = await orderListApi.getSkuRelationListByPlatformSku({
			platformCode: platformCode.value,
			platformSku: platformSku.value,
			exactQuery: true
		})

		if (response && response.code === "201") {
			tableData.value = response.data || []
		} else {
			ElMessage.error(response?.msg || '获取数据失败')
			tableData.value = []
		}
	} catch (error) {
		console.error('获取平台SKU关联数据失败:', error)
		ElMessage.error('获取数据失败，请稍后重试')
		tableData.value = []
	} finally {
		loading.value = false
	}
}

// 关闭对话框
const handleClose = () => {
	dialogVisible.value = false
	tableData.value = []
	platformCode.value = ''
	platformSku.value = ''
}

// 暴露方法给父组件
defineExpose({
	openDialog
})
</script>

<style scoped>
.platform-sku-info {
	margin-bottom: 16px;
}

.info-value {
	font-weight: 500;
	color: #303133;
}

.info-value.primary {
	color: #409eff;
}

:deep(.el-descriptions__label) {
	font-weight: 600;
	background-color: #fafafa;
}

.table-title {
	font-size: 14px;
	font-weight: 600;
	color: #303133;
}

.relation-table {
	margin-bottom: 12px;
}

.dialog-footer {
	display: flex;
	justify-content: flex-end;
}
</style>

