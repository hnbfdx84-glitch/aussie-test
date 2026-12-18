<template>
	<el-dialog v-model="visible" width="980px" class="outbound-dialog" @close="handleClose">
		<template #header>
			<div class="dialog-header">
				<span class="dialog-title">待出库订单</span>
        <el-tag v-if="materialSku" class="header-tag" effect="plain">{{ materialSku }}</el-tag>
				<el-tag v-if="warehouseName || warehouseCode" class="header-tag" effect="plain" type="success">{{ warehouseLabel }}</el-tag>
				<span v-if="!loading" class="count-text">共 {{ tableData.length }} 条</span>
			</div>
		</template>

		<el-table :data="tableData" border v-loading="loading" max-height="480" empty-text="暂无待出库订单"
			class="outbound-table">
      <el-table-column label="平台" min-width="120" align="center">
        <template #default="{ row }">
          {{ row.platformCode }}
        </template>
      </el-table-column>
      <el-table-column min-width="240" align="center">
        <template #header>
          <div class="order-header">
            <span>订单号</span>
            <el-tooltip content="复制全部订单号" placement="top">
              <el-icon class="copy-icon" @click.stop="copyAllOrderNos">
                <DocumentCopy />
              </el-icon>
            </el-tooltip>
          </div>
        </template>
        <template #default="{ row }">
          <div class="order-cell">
            <span v-if="row.orderItemId" class="order-no order-link" :title="row.orderItemId"
              @click="jumpToOrder(row.orderItemId)">{{ row.orderItemId }}</span>
            <span v-else class="order-no">-</span>
            <el-icon v-if="row.orderItemId" class="copy-icon" @click.stop="copyText(row.orderItemId)">
              <DocumentCopy />
            </el-icon>
          </div>
        </template>
      </el-table-column>
			<el-table-column label="订单审核时间" min-width="170" align="center">
				<template #default="{ row }">
					{{ formatDateTime(row.auditTime) }}
				</template>
			</el-table-column>
			<el-table-column label="最晚发货时间" min-width="160" align="center">
				<template #default="{ row }">
					{{ formatToMinute(row.lastDeliverTime) }}
				</template>
			</el-table-column>
			<el-table-column label="占用的库存数量" width="140" align="center">
				<template #default="{ row }">
					<span class="qty-num">{{ row.quantity ?? 0 }}</span>
				</template>
			</el-table-column>
		</el-table>

		<template #footer>
			<el-button @click="handleClose">关闭</el-button>
		</template>
	</el-dialog>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { DocumentCopy } from '@element-plus/icons-vue'
import orderListApi from '@/api/amazon/order/orderListApi.js'

const emit = defineEmits(['jump'])

const visible = ref(false)
const loading = ref(false)
const tableData = ref([])
const materialSku = ref('')
const warehouseCode = ref('')
const warehouseName = ref('')
const warehouseLabel = computed(() => {
	if (warehouseCode.value && warehouseName.value) {
		return `${warehouseCode.value}（${warehouseName.value}）`
	}
	return warehouseCode.value || warehouseName.value
})

const openDialog = async (sku, code, name) => {
	if (!sku || !code) {
		ElMessage.warning('缺少仓库SKU或仓库编码')
		return
	}
	materialSku.value = sku
	warehouseCode.value = code
	warehouseName.value = name || ''
	visible.value = true
	loading.value = true
	tableData.value = []
	try {
		const res = await orderListApi.getOrderItemOutboundList(sku, code)
		if (res && (res.code === '200' || res.code === '201')) {
			tableData.value = Array.isArray(res.data) ? res.data : []
		} else {
			ElMessage.error(res?.msg || '获取待出库订单失败')
			tableData.value = []
		}
	} catch (error) {
		console.error('获取待出库订单失败:', error)
		ElMessage.error('获取待出库订单失败')
		tableData.value = []
	} finally {
		loading.value = false
	}
}

const handleClose = () => {
	visible.value = false
	tableData.value = []
	materialSku.value = ''
	warehouseCode.value = ''
	warehouseName.value = ''
}

function jumpToOrder(orderItemId) {
	if (!orderItemId) return
	visible.value = false
	emit('jump', orderItemId)
}

function formatDateTime(value) {
	if (!value) return '-'
	const text = String(value).replace('T', ' ')
	return text.length >= 19 ? text.slice(0, 19) : text
}

function formatToMinute(value) {
	if (!value) return '-'
	const text = String(value).replace('T', ' ')
	return text.length >= 16 ? text.slice(0, 16) : text
}

function copyAllOrderNos() {
	const text = tableData.value.map(item => item.orderItemId).filter(Boolean).join('\n')
	if (!text) {
		ElMessage.warning('没有可复制的订单号')
		return
	}
	copyText(text, '已复制全部订单号')
}

function copyText(text, successMessage = '复制成功') {
	if (navigator.clipboard) {
		navigator.clipboard.writeText(text)
			.then(() => {
				ElMessage.success(successMessage)
			})
			.catch(() => {
				fallbackCopyText(text, successMessage)
			})
	} else {
		fallbackCopyText(text, successMessage)
	}
}

function fallbackCopyText(text, successMessage) {
	const textarea = document.createElement('textarea')
	textarea.value = text
	textarea.style.position = 'fixed'
	textarea.style.left = '-9999px'
	document.body.appendChild(textarea)
	textarea.select()
	try {
		document.execCommand('copy')
		ElMessage.success(successMessage)
	} catch (error) {
		ElMessage.error('复制失败')
	} finally {
		document.body.removeChild(textarea)
	}
}

defineExpose({
	openDialog
})
</script>

<style scoped>
.dialog-header {
	display: flex;
	align-items: center;
	gap: 10px;
	flex-wrap: wrap;
	padding-right: 28px;
}

.dialog-title {
	font-size: 17px;
	font-weight: 600;
	color: #303133;
}

.header-tag {
	height: 26px;
	padding: 0 12px;
	font-size: 14px;
	font-weight: 600;
}

.count-text {
	margin-left: auto;
	color: #909399;
	font-size: 13px;
}

.order-header,
.order-cell {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 6px;
	max-width: 100%;
}

.order-no {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.order-link {
	color: #409eff;
	cursor: pointer;
}

.order-link:hover {
	color: #66b1ff;
	text-decoration: underline;
}

.copy-icon {
	cursor: pointer;
	color: #409eff;
	flex-shrink: 0;
}

.copy-icon:hover {
	color: #66b1ff;
}

.qty-num {
	display: inline-block;
	min-width: 28px;
	padding: 0 8px;
	line-height: 22px;
	border-radius: 11px;
	background: #f0f9eb;
	color: #529b2e;
	font-weight: 600;
}

.outbound-table :deep(th.el-table__cell) {
	background-color: #f3f8f1;
	color: #303133;
	font-size: 16px;
	font-weight: 600;
}

.outbound-table :deep(.el-table__cell) {
	padding: 10px 0;
}
</style>

<style>
.outbound-dialog .el-dialog__header {
	margin-right: 0;
	padding-bottom: 14px;
	border-bottom: 1px solid #ebeef5;
}

.outbound-dialog .el-dialog__body {
	padding-top: 16px;
}

.outbound-dialog .el-dialog__footer {
	border-top: 1px solid #ebeef5;
	padding-top: 12px;
}
</style>
