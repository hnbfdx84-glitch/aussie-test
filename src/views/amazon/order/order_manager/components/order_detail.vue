<template>
	<!-- 订单详情 -->
	<el-dialog v-model="orderVisible" title="订单详情" width="900px" class="order-detail-dialog" @close="closeDialog">
		<el-form :model="orderData" label-width="120px" class="order-detail-form">
			<!-- 基本信息区域 -->
			<el-card class="edit-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Document />
						</el-icon>
						<span>基本信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="参考编号">
							<el-input v-model="orderData.orderId" disabled />
						</el-form-item>
						<el-form-item label="订单总金额">
							<el-input v-model="orderData.orderAmount" disabled />
						</el-form-item>
						<el-form-item v-if="!isHrn" label="平台手续费">
							<el-input v-model="orderData.platformFee" disabled />
						</el-form-item>
						<el-form-item v-if="isHrn" label="单价 GST">
							<el-input :model-value="orderData.platformFee || 0" disabled />
						</el-form-item>
						<el-form-item label="卖家折扣">
							<el-input v-model="orderData.sellerDiscount" disabled />
						</el-form-item>
						<el-form-item label="配运仓库">
							<el-input v-model="orderData.warehouse" disabled type="textarea"
								:autosize="{ minRows: 1, maxRows: 3 }"
								style="white-space: normal; word-break: break-all;" />
						</el-form-item>
						<el-form-item v-if="hasValue(orderData.supplierCode)" label="承运商编码">
							<el-input v-model="orderData.supplierCode" disabled />
						</el-form-item>
						<el-form-item label="承运商名称">
							<el-input v-model="orderData.supplierName" disabled />
						</el-form-item>
						<el-form-item label="仓库备注">
							<el-input v-model="orderData.warehouseRemark" disabled />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="订单号">
							<el-input v-model="orderData.orderItemId" disabled />
						</el-form-item>
						<el-form-item label="运费">
							<el-input v-model="orderData.salesFreight" disabled />
						</el-form-item>
						<el-form-item v-if="isHrn" label="HRN 运费">
							<el-input :model-value="formatHrnFreight(orderData) || '--'" disabled />
						</el-form-item>
						<el-form-item label="币种">
							<el-input v-model="orderData.currency" disabled />
						</el-form-item>
						<el-form-item label="平台折扣">
							<el-input v-model="orderData.platformDiscount" disabled />
						</el-form-item>
						<el-form-item label="运输方式">
							<el-input v-model="orderData.shippingMethod" disabled type="textarea"
								:autosize="{ minRows: 1, maxRows: 3 }"
								style="white-space: normal; word-break: break-all;" />
						</el-form-item>
						<el-form-item v-if="isEbay && hasValue(orderData.specifyWarehouseId)" label="平台配送">
							<el-input v-model="orderData.specifyWarehouseId" disabled />
						</el-form-item>
						<el-form-item label="物流单号">
							<el-input v-model="orderData.trackingNumberItem" disabled />
						</el-form-item>
            <el-form-item label="原跟踪号">
              <el-input v-model="orderData.trackingNumber" disabled />
            </el-form-item>
						<el-form-item v-if="hasValue(orderData.carrier)" label="Carrier">
							<el-input v-model="orderData.carrier" disabled />
						</el-form-item>
						<el-form-item v-if="hasValue(orderData.shippingService)" label="Shipping Service">
							<el-input v-model="orderData.shippingService" disabled />
						</el-form-item>
					</el-col>
					<el-col :span="24">
						<el-form-item label="label">
							<el-input v-model="orderData.labelUrl" type="textarea" disabled
								:autosize="{ minRows: 1, maxRows: 4 }" />
						</el-form-item>
					</el-col>
				</el-row>
			</el-card>

			<!-- 履约信息 -->
			<el-card v-if="showFulfillmentInfo" class="edit-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Timer />
						</el-icon>
						<span>履约信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col v-if="isAmazon && hasValue(orderData.serviceLevel)" :span="12">
						<el-form-item label="服务等级">
							<el-input :model-value="formatServiceLevel(orderData)" disabled />
						</el-form-item>
					</el-col>
					<el-col v-if="isAmazon && hasPrimeOrder(orderData.primeOrder)" :span="12">
						<el-form-item label="Prime Order">
							<el-input :model-value="orderData.primeOrder === true ? '是' : '否'" disabled />
						</el-form-item>
					</el-col>
					<el-col v-if="hasValue(orderData.maxShipDate)" :span="12">
						<el-form-item label="最晚发货时间">
							<el-input :model-value="orderData.maxShipDate" disabled />
						</el-form-item>
					</el-col>
					<el-col v-if="hasValue(orderData.maxDeliverDate)" :span="12">
						<el-form-item label="最迟送达时间">
							<el-input :model-value="orderData.maxDeliverDate" disabled />
						</el-form-item>
					</el-col>
					<el-col :span="24">
						<el-form-item label="买家留言">
							<el-input :model-value="orderData.buyerMessage || '--'" disabled type="textarea"
								:autosize="{ minRows: 1, maxRows: 4 }" />
						</el-form-item>
					</el-col>
				</el-row>
			</el-card>

			<!-- 清关区域 -->
			<el-card class="edit-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Histogram />
						</el-icon>
						<span>清关信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="税号">
							<el-input v-model="orderData.taxNumber" disabled />
						</el-form-item>
						<el-form-item label="IOSS">
							<el-input v-model="orderData.ioss" disabled />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="EORI">
							<el-input v-model="orderData.eori" disabled />
						</el-form-item>
						<el-form-item label="使用VAT地址">
							<div class="vat-address-flag">
							<el-switch v-model="orderData.useVatAddressFlag" active-text="是" inactive-text="否" disabled />
							<el-tooltip content="谷仓UK仓DPD国际件需开启后再推单" placement="top" effect="dark">
										<el-icon class="vat-address-help">
											<QuestionFilled />
										</el-icon>
									</el-tooltip>
									</div>
						</el-form-item>
					</el-col>
				</el-row>
			</el-card>

			<!-- 收货信息区域 -->
			<el-card class="edit-section-card">
				<template #header>
					<div class="section-header">
						<el-icon>
							<Location />
						</el-icon>
						<span>收货信息</span>
					</div>
				</template>
				<el-row :gutter="20">
					<el-col :span="12">
						<el-form-item label="买家ID">
							<el-input v-model="orderData.buyerId" disabled />
						</el-form-item>
						<el-form-item v-if="hasValue(orderData.thirdBuyerId)" label="eBay ID">
							<el-input v-model="orderData.thirdBuyerId" disabled />
						</el-form-item>
						<el-form-item label="买家">
							<el-input v-model="orderData.name" disabled />
						</el-form-item>
						<el-form-item label="收件人公司">
							<el-input v-model="orderData.company" disabled />
						</el-form-item>
						<el-form-item label="收件人邮箱">
							<el-input v-model="orderData.email" disabled />
						</el-form-item>
						<el-form-item label="收件人电话">
							<el-input v-model="orderData.phone" disabled />
						</el-form-item>
						<el-form-item label="街道2">
							<el-input v-model="orderData.street2" disabled />
						</el-form-item>
					</el-col>
					<el-col :span="12">
						<el-form-item label="国家">
							<el-input v-model="orderData.country" disabled />
						</el-form-item>
						<el-form-item label="州/省">
							<el-input v-model="orderData.province" disabled />
						</el-form-item>
						<el-form-item label="城市">
							<el-input v-model="orderData.city" disabled />
						</el-form-item>
						<el-form-item label="邮编">
							<el-input v-model="orderData.zipcode" disabled />
						</el-form-item>
						<el-form-item label="街道1">
							<el-input v-model="orderData.street1" disabled type="textarea"
								:autosize="{ minRows: 1, maxRows: 3 }"
								style="white-space: normal; word-break: break-all;" />
						</el-form-item>
						<el-form-item label="门牌号">
							<el-input v-model="orderData.houseNumber" disabled />
						</el-form-item>
					</el-col>
				</el-row>
			</el-card>

			<!-- SKU列表 -->
			<template v-if="orderData.orderItemSkuList && orderData.orderItemSkuList.length > 0">
				<el-card class="edit-section-card">
					<template #header>
						<div class="section-header">
							<el-icon>
								<Goods />
							</el-icon>
							<span>SKU明细</span>
						</div>
					</template>
					<div class="sku-edit-list">
						<div v-for="(sku, index) in orderData.orderItemSkuList" :key="sku.id || index" class="sku-edit-item">
							<el-card shadow="hover" class="sku-card">
								<template #header>
									<div class="sku-edit-header">
										<span class="sku-title">SKU #{{ index + 1 }}</span>
									</div>
								</template>
								<el-row :gutter="24">
									<el-col :span="12">
										<el-form-item label="平台SKU">
											<el-input v-model="sku.platformSku" disabled />
										</el-form-item>
									</el-col>
									<el-col :span="12">
										<el-form-item label="仓库SKU">
											<el-input v-model="sku.materialSku" disabled />
										</el-form-item>
									</el-col>
								</el-row>
								<el-row :gutter="24">
									<el-col :span="12">
										<el-form-item label="数量">
											<el-input v-model="sku.qty" disabled />
										</el-form-item>
									</el-col>
									<el-col :span="12">
										<el-form-item label="费用比例">
											<el-input :value="formatAmountRate(sku.amountRate)" disabled />
										</el-form-item>
									</el-col>
								</el-row>
							</el-card>
						</div>
					</div>
				</el-card>
			</template>
		</el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="orderVisible = false">关闭</el-button>
			</span>
		</template>
	</el-dialog>
</template>

<script setup>
	import { computed, ref } from 'vue';
	import { Document, Histogram, Location, Goods, Timer } from '@element-plus/icons-vue'

	const orderVisible = ref(false);
	const orderData = ref(createEmptyOrder());
	const isAmazon = computed(() => isAmazonPlatform(orderData.value));
	const isHrn = computed(() => isHrnPlatform(orderData.value));
	const isEbay = computed(() => isEbayPlatform(orderData.value));
	const showFulfillmentInfo = computed(() => {
		return (isAmazon.value && (hasValue(orderData.value.serviceLevel) || hasPrimeOrder(orderData.value.primeOrder)))
			|| hasValue(orderData.value.maxShipDate)
			|| hasValue(orderData.value.maxDeliverDate)
			|| hasValue(orderData.value.buyerMessage)
	})

	function createEmptyOrder() {
		return {
			orderId: '',
			orderItemId: '',
			orderAmount: '',
			salesFreight: '',
			platformFee: '',
			sellerDiscount: '',
			platformDiscount: '',
			currency: '',
			warehouse: '',
			shippingMethod: '',
			specifyWarehouseId: '',
			trackingNumberItem: '',
			trackingNumber: '',
			supplierName: '',
			supplierCode: '',
			carrier: '',
			shippingService: '',
			warehouseRemark: '',
			labelUrl: '',
			taxNumber: '',
			eori: '',
			ioss: '',
			buyerId: '',
			thirdBuyerId: '',
			name: '',
			company: '',
			email: '',
			phone: '',
			country: '',
			province: '',
			city: '',
			street1: '',
			street2: '',
			zipcode: '',
			houseNumber: '',
			serviceLevel: '',
			maxShipDate: '',
			maxDeliverDate: '',
			primeOrder: null,
			buyerMessage: '',
			orderClassification: '',
			hrnFreight: '',
			hrnFreightCurrency: '',
			platform: '',
			platformCode: '',
			orderItemSkuList: []
		}
	}

	function getPlatform(data) {
		return data?.platformCode || data?.platform || ''
	}

	function isAmazonPlatform(data) {
		return getPlatform(data) === 'AMAZON'
	}

	function isHrnPlatform(data) {
		return getPlatform(data).includes('HRN')
	}

	function isEbayPlatform(data) {
		return getPlatform(data) === 'EBAY'
	}

	function hasValue(val) {
		return val !== null && val !== undefined && val !== ''
	}

	function hasPrimeOrder(val) {
		return val === true || val === false
	}

	function formatServiceLevel(data) {
		if (!data.serviceLevel) {
			return ''
		}
		return data.orderClassification === 'AMAZON' ? `${data.serviceLevel}（FBA）` : data.serviceLevel
	}

	function formatHrnFreight(data) {
		return [data.hrnFreight, data.hrnFreightCurrency].filter(item => hasValue(item)).join(' ')
	}

	function formatAmountRate(rate) {
		const value = Number(rate);
		if (Number.isNaN(value)) {
			return '';
		}
		return (value * 100).toFixed(2) + '%';
	}

	function resolveSkuList(row) {
		if (row.orderItemSkuList && row.orderItemSkuList.length > 0) {
			return row.orderItemSkuList;
		}
		if (row.orderSkuList && row.orderSkuList.length > 0) {
			return row.orderSkuList.map(sku => ({
				...sku,
				platformSku: sku.platformSku || row.sku || '',
				materialSku: sku.materialSku || '',
				qty: sku.qty,
				amountRate: sku.amountRate
			}));
		}
		if (row.sku) {
			return [{
				platformSku: row.sku,
				materialSku: row.materialSku || '',
				qty: row.quantity,
				amountRate: row.amountRate
			}];
		}
		return [];
	}

	function show(row) {
		if (!row) {
			return;
		}
		const rows = JSON.parse(JSON.stringify(row));
		orderData.value = {
			...createEmptyOrder(),
			...rows,
			orderItemId: rows.orderItemId || rows.orderId || '',
			warehouse: rows.warehouse || rows.orderDescription || '',
			buyerId: rows.buyerId === null ? (rows.salesChannel || '') : (rows.buyerId || ''),
			name: rows.name || rows.buyerName || '',
			company: rows.company || '',
			email: rows.email || '',
			phone: rows.phone || '',
			trackingNumberItem: rows.trackingNumberItem || '',
			supplierName: rows.supplierName || '',
			labelUrl: rows.labelUrl || '',
			warehouseRemark: rows.warehouseRemark || '',
			taxNumber: rows.taxNumber || '',
			eori: rows.eori || '',
			ioss: rows.ioss || '',
			orderItemSkuList: resolveSkuList(rows).map(sku => ({
				...sku,
				materialSku: sku.materialSku || '',
				platformSku: sku.platformSku || '',
				amountRate: sku.amountRate ?? 1
			}))
		};
		orderVisible.value = true;
	}

	function closeDialog() {
		orderVisible.value = false;
	}

	defineExpose({ show })
</script>

<style scoped>
:deep(.order-detail-dialog) {
	display: flex;
	flex-direction: column;
	margin: 0 auto;
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	max-height: 90vh;
	overflow-y: auto;
}

:deep(.order-detail-dialog .el-dialog__body) {
	padding: 12px;
}

:deep(.order-detail-dialog .el-dialog__header) {
	padding: 12px 16px;
	margin: 0;
	border-bottom: 1px solid var(--el-border-color-light);
}

:deep(.order-detail-dialog .el-dialog__footer) {
	padding: 8px 16px;
	border-top: 1px solid var(--el-border-color-light);
}

:deep(.order-detail-dialog .el-dialog__title) {
	font-size: 16px;
	font-weight: 500;
}

.order-detail-form {
	padding: 0 12px;
}

.order-detail-form :deep(.el-form-item) {
	margin-bottom: 8px;
}

.order-detail-form :deep(.el-form-item__label) {
	font-size: 13px;
	color: var(--el-text-color-primary);
	font-weight: 500;
	padding-right: 6px;
	line-height: 28px;
}

.order-detail-form :deep(.el-input),
.order-detail-form :deep(.el-select) {
	font-size: 13px;
	min-height: 28px;
}

.order-detail-form :deep(.el-row) {
	margin-bottom: 0;
}

.edit-section-card {
	margin-bottom: 8px;
	padding: 8px;
}

.edit-section-card :deep(.el-card__header) {
	padding: 8px 12px;
}

.edit-section-card :deep(.el-card__body) {
	padding: 8px;
}

.section-header {
	display: flex;
	align-items: center;
	gap: 4px;
	font-size: 14px;
	color: var(--el-color-primary);
}

.section-header .el-icon {
	font-size: 16px;
}

.sku-edit-list {
	display: flex;
	flex-direction: column;
	gap: 8px;
}

.sku-edit-item {
	margin-bottom: 0;
}

.sku-card {
	margin-bottom: 0;
}

.sku-card :deep(.el-card__header) {
	padding: 6px 12px;
}

.sku-card :deep(.el-card__body) {
	padding: 8px;
}

.sku-edit-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.sku-title {
	color: var(--el-color-danger);
	font-size: 14px;
	font-weight: 500;
}

.vat-address-flag {
	display: flex;
	align-items: center;
	gap: 8px;
	min-height: 28px;
}
</style>
