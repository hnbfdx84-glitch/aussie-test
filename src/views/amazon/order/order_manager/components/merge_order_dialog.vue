<template>
	<el-dialog v-model="dialogVisible" title="合并订单" width="1160px" :close-on-click-modal="false"
		:close-on-press-escape="false" @close="handleClose">
		<div class="merge-order">
			<div class="merge-tip">
				<el-icon class="tip-icon">
					<WarningFilled />
				</el-icon>
				<div class="tip-text">
					<div>1、勾选需要合并的订单后点「组成一组」，只能勾选相同平台SKU和仓库SKU，且至少两条。没组成一组的订单不会提交。</div>
					<div>2、每组再选择一条作为合并后保留的订单，其余订单将并入该订单。</div>
				</div>
			</div>

			<div class="merge-summary">
				<span>参考编号：<b>{{ orderId || '-' }}</b></span>
				<span>待处理：<b>{{ poolItems.length }}</b> 条</span>
				<span>已分组：<b>{{ mergeGroups.length }}</b> 组</span>
			</div>

			<div class="toolbar">
				<span class="sku-name">待处理子订单</span>
				<el-button size="small" type="primary" plain :disabled="checkedRows.length < 2" @click="formGroup">
					将勾选的 {{ checkedRows.length }} 条订单组成一组
				</el-button>
			</div>

			<el-table v-if="poolItems.length" ref="poolTableRef" :data="poolItems" size="small" border
				@selection-change="onPoolSelection">
				<el-table-column type="selection" width="42" />
				<el-table-column prop="orderId" label="参考编号" min-width="150" show-overflow-tooltip />
				<el-table-column prop="orderItemId" label="订单号" min-width="160" show-overflow-tooltip />
				<el-table-column prop="platformSku" label="平台SKU" min-width="130" show-overflow-tooltip />
				<el-table-column prop="materialSku" label="仓库SKU" min-width="130" show-overflow-tooltip />
				<el-table-column prop="quantity" label="数量" width="70" align="center" />
			</el-table>
			<div v-else class="empty-tip">待处理订单已全部分组</div>

			<div v-for="group in mergeGroups" :key="group.groupNo" class="sku-group">
				<div class="sku-group__head">
					<span class="sku-name">分组 {{ group.groupNo }}</span>
					<span>平台SKU：{{ group.platformSku || '-' }}</span>
					<span>仓库SKU：{{ group.materialSku || '-' }}</span>
					<el-tag size="small" type="success">{{ group.items.length }} 条</el-tag>
					<span class="qty-text">合并后数量：{{ group.totalQty }}</span>
					<el-button size="small" link type="primary" @click="dissolveGroup(group)">解散本组</el-button>
				</div>
				<el-table :data="group.items" size="small" border>
					<el-table-column label="合并后订单" width="110" align="center">
						<template #default="{ row }">
							<el-radio v-model="group.targetKey" :label="row.rowKey">保留</el-radio>
						</template>
					</el-table-column>
					<el-table-column prop="orderId" label="参考编号" min-width="150" show-overflow-tooltip />
					<el-table-column prop="orderItemId" label="订单号" min-width="160" show-overflow-tooltip />
					<el-table-column prop="platformSku" label="平台SKU" min-width="130" show-overflow-tooltip />
					<el-table-column prop="materialSku" label="仓库SKU" min-width="130" show-overflow-tooltip />
					<el-table-column prop="quantity" label="数量" width="70" align="center" />
					<el-table-column label="合并后" width="80" align="center">
						<template #default="{ row }">
							<span v-if="group.targetKey === row.rowKey" class="keep-qty">{{ group.totalQty }}</span>
							<span v-else class="merge-away">并入</span>
						</template>
					</el-table-column>
				</el-table>
			</div>

		</div>

		<template #footer>
			<el-button @click="handleClose">取消</el-button>
			<el-button type="primary" :loading="loading" :disabled="mergeGroups.length === 0" @click="handleConfirm">
				确认合并
			</el-button>
		</template>
	</el-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'
import orderListApi from '@/api/amazon/order/orderListApi.js'

const props = defineProps({
	modelValue: {
		type: Boolean,
		default: false
	},
	selectedRows: {
		type: Array,
		default: () => []
	}
})

const emit = defineEmits(['update:modelValue', 'success'])

const dialogVisible = ref(false)
const loading = ref(false)
const poolTableRef = ref(null)
const poolItems = ref([])
const mergeGroups = ref([])
const checkedRows = ref([])

const orderId = computed(() => {
	const first = poolItems.value[0] || mergeGroups.value[0]?.items?.[0]
	return first?.orderId || ''
})

watch(
	() => props.modelValue,
	(val) => {
		dialogVisible.value = val
		if (val) {
			initItems()
		}
	}
)

watch(dialogVisible, (val) => {
	emit('update:modelValue', val)
})

function rowKeyOf(row) {
	if (row.id !== undefined && row.id !== null && row.id !== '') {
		return String(row.id)
	}
	return String(row.orderItemId || '')
}

function skuKeyOf(platformSku, materialSku) {
	return `${platformSku || ''}||${materialSku || ''}`
}

function initItems() {
	const lineMap = new Map()
	;(props.selectedRows || []).forEach(row => {
		const skuList = Array.isArray(row.orderItemSkuList) ? row.orderItemSkuList : []
		skuList.forEach(sku => {
			const platformSku = sku.platformSku || ''
			const materialSku = sku.materialSku || ''
			const skuKey = skuKeyOf(platformSku, materialSku)
			if (!skuKey || skuKey === '||') {
				return
			}
			const orderKey = `${rowKeyOf(row)}::${skuKey}`
			const quantity = Number(sku.qty) || 0
			if (!lineMap.has(orderKey)) {
				lineMap.set(orderKey, {
					id: row.id,
					rowKey: orderKey,
					orderId: row.orderId || '',
					orderItemId: row.orderItemId || '',
					platformSku,
					materialSku,
					skuKey,
					quantity
				})
			} else {
				lineMap.get(orderKey).quantity += quantity
			}
		})
	})

	poolItems.value = [...lineMap.values()].sort((a, b) => {
		const skuCompare = a.skuKey.localeCompare(b.skuKey)
		if (skuCompare !== 0) {
			return skuCompare
		}
		return String(a.orderItemId).localeCompare(String(b.orderItemId))
	})
	mergeGroups.value = []
	checkedRows.value = []
}

function clearPoolSelection() {
	checkedRows.value = []
	poolTableRef.value?.clearSelection()
}

function onPoolSelection(rows) {
	checkedRows.value = rows
}

function formGroup() {
	const rows = checkedRows.value
	if (rows.length < 2) {
		ElMessage.warning('请至少勾选两条明细组成一组')
		return
	}
	const skuKeys = new Set(rows.map(row => row.skuKey))
	if (skuKeys.size > 1) {
		ElMessage.warning('只能将相同平台SKU和仓库SKU的明细组成一组')
		return
	}
	const keys = new Set(rows.map(row => row.rowKey))
	const items = poolItems.value.filter(item => keys.has(item.rowKey))
	poolItems.value = poolItems.value.filter(item => !keys.has(item.rowKey))
	mergeGroups.value.push({
		groupNo: mergeGroups.value.length + 1,
		skuKey: items[0].skuKey,
		platformSku: items[0].platformSku,
		materialSku: items[0].materialSku,
		items,
		targetKey: items[0].rowKey,
		totalQty: items.reduce((sum, item) => sum + item.quantity, 0)
	})
	clearPoolSelection()
}

function dissolveGroup(group) {
	poolItems.value = poolItems.value.concat(group.items).sort((a, b) => {
		const skuCompare = a.skuKey.localeCompare(b.skuKey)
		if (skuCompare !== 0) {
			return skuCompare
		}
		return String(a.orderItemId).localeCompare(String(b.orderItemId))
	})
	mergeGroups.value = mergeGroups.value
		.filter(item => item.groupNo !== group.groupNo)
		.map((item, index) => ({ ...item, groupNo: index + 1 }))
}

function buildPayload() {
	return {
		orderId: orderId.value,
		mergeGroups: mergeGroups.value.map(group => {
			const target = group.items.find(item => item.rowKey === group.targetKey) || group.items[0]
			const sources = group.items.filter(item => item.rowKey !== target.rowKey)
			return {
				groupNo: group.groupNo,
				platformSku: target.platformSku,
				materialSku: target.materialSku,
				targetId: target.id,
				targetOrderItemId: target.orderItemId,
				quantity: group.totalQty,
				mergeItems: sources.map(item => ({
					id: item.id,
					orderItemId: item.orderItemId,
					platformSku: item.platformSku,
					materialSku: item.materialSku,
					quantity: item.quantity
				}))
			}
		})
	}
}

async function handleConfirm() {
	const payload = buildPayload()
	if (!payload.mergeGroups.length) {
		ElMessage.warning('请先勾选订单并组成分组')
		return
	}
	const missingTarget = payload.mergeGroups.some(group => !group.targetOrderItemId)
	if (missingTarget) {
		ElMessage.warning('请为每个分组选择合并后保留的订单')
		return
	}

	loading.value = true
	try {
		const res = await orderListApi.mergeOrderItems(payload)
		if (res.code === '200' || res.code === '201') {
			ElMessage.success('合并订单成功')
			emit('success')
			handleClose()
		} else {
			ElMessage.error(res.msg || '合并订单失败')
		}
	} catch (error) {
		console.error('合并订单失败:', error)
		ElMessage.error(error?.message || '合并订单失败')
	} finally {
		loading.value = false
	}
}

function handleClose() {
	dialogVisible.value = false
	poolItems.value = []
	mergeGroups.value = []
	checkedRows.value = []
}
</script>

<style scoped>
.merge-order {
	max-height: 560px;
	overflow-y: auto;
}

.merge-summary {
	display: flex;
	gap: 24px;
	padding: 8px 12px;
	margin-bottom: 12px;
	border-radius: 4px;
	background: var(--el-color-primary-light-9);
	border: 1px solid var(--el-color-primary-light-7);
	color: var(--el-color-primary);
	font-size: 13px;
}

.merge-tip {
	display: flex;
	align-items: flex-start;
	gap: 8px;
	padding: 10px 12px;
	margin-bottom: 12px;
	font-size: 12px;
	line-height: 1.5;
	color: #7c5a2f;
	background: #fff8ee;
	border: 1px solid #f3e2c2;
	border-radius: 4px;
}

.tip-icon {
	margin-top: 1px;
	color: #e6a23c;
}

.tip-text {
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.toolbar,
.sku-group__head {
	display: flex;
	align-items: center;
	gap: 10px;
	margin-bottom: 8px;
}

.sku-group {
	margin-top: 16px;
}

.sku-name {
	font-weight: 600;
	color: var(--el-text-color-primary);
}

.qty-text {
	margin-left: auto;
	font-size: 13px;
	color: var(--el-text-color-regular);
}

.keep-qty {
	color: var(--el-color-success);
	font-weight: 600;
}

.merge-away {
	color: var(--el-text-color-secondary);
}

.empty-tip {
	padding: 24px 0;
	text-align: center;
	color: var(--el-text-color-secondary);
}
</style>
