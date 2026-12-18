import request from "@/utils/request.js";

//获取处理类型
export function getHandleType(dictCode){
	return request.get('/erp/api/v1/work/order/handleType?dictCode=' + dictCode);
}

export function deleteWorkOrder(id){
	return request({
		url:'/erp/api/v1/work/order/delete',
		method:'post',
		data:{
			'id':id,
		}
	})
}

//获取子订单列表
export function getOrderItem(orderId){
	return request({
		url:'/erp/api/v1/work/order/orderItemList',
		method:'get',
		params:{
			orderId
		}
	})
}

// 是否已存在重发订单
export function checkResend(orderItemId){
	return request({
		url:'/erp/api/v1/work/order/checkResend',
		method:'get',
		params:{
			orderItemId
		}
	})
}

//获取订单列表
export function getOrderIdItem(orderId){
	return request({
		url:'/erp/api/v1/work/order/orderList',
		method:'get',
		params:{
			orderId
		}
	})
}

export function getOrderInfo(orderId, resource) {
	return request({
		url:'/erp/api/v1/work/order/orderInfo',
		method:'get',
		params:{
			orderId,
			resource
		}
	})
}

export function getLineInfo(sku) {
	return request({
		url: '/erp/api/v1/work/order/lineInfo',
		method: 'get',
		params: {
			sku
		}
	})
}

export function getProgressingWorkOrderCount(orderId){
	return request({
		url:'/erp/api/v1/work/order/queryInProgress',
		method:'get',
		params:{
			orderId
		}
	})
}

export function checkWrongShipWorkOrder(orderId) {
	return request({
		url: '/erp/api/v1/work/order/existsWrongShip',
		method: 'get',
		params: {
			orderId
		}
	})
}

// 新增
export function addWorkOrder(data, files){
	let formData = new FormData();
	formData.append('orderInfo', JSON.stringify(data));

	if (files && files.length > 0) {
		files.forEach(file => {
			const actualFile = file.raw || file;
			formData.append('files', actualFile);
		})
	}

	return request({
		'url': '/erp/api/v1/work/order/add',
		'method': 'post',
		'data': formData
	});
}

export function editWorkOrder(data, files){
	let formData = new FormData();
	formData.append('orderInfo', JSON.stringify(data));

	if (files && files.length > 0) {
		files.forEach(file => {
			const actualFile = file.raw || file;
			formData.append('files', actualFile);
		})
	}

	return request({
		'url': '/erp/api/v1/work/order/edit',
		'method': 'post',
		'data': formData
	});
}

//获取工单列表
export function getWorkOrderList(params){
	return request({
		url:'/erp/api/v1/work/order/list',
		method:'post',
		data:params
	})
}

//获取工单详情
export function getDetail(id){
	return request({
		url:'/erp/api/v1/work/order/detail/' + id,
		method:'get',
	})
}

//获取工单详情
export function exportFile(params){
	return request({
		url:'/erp/api/v1/work/order/downExcelRecords',
		responseType:"blob",
		method: 'post',
		data: params
	})
}

/** 导出工单附件 ZIP（异步进下载中心） */
export function exportAttachments(params) {
	return request({
		url: '/erp/api/v1/work/order/exportAttachments',
		method:'post',
		data:params
	})
}

//获取工单审核记录
export function exportApproveFile(params) {
	return request({
		url: '/erp/api/v1/work/order/downApproveRecords',
		responseType: "blob",
		method: 'post',
		data: params
	})
}

export function resendOrder(params){
	return request({
		url:'/erp/api/v1/work/order/resend',
		method:'post',
		data:params
	})
}

//查询采购信息
export function getProcurement(platformSku){
	return request({
		url:'/erp/api/v1/work/order/getProcurement/' + platformSku,
		method:'get',
	})
}

export function getBuyerIds() {
	return request({
		url: '/erp/api/v1/shop/buyerIds',
		method: 'get'
	})
}

export function getLogs(workerOrderId) {
	return request({
		url: '/erp/api/v1/work/order/log/list/' + workerOrderId,
		method: 'get'
	})
}

export function getWarehouse(orderId, resource) {
	return request({
		url: '/erp/api/v1/work/order/warehouse',
		method: 'get',
		params: {
			orderId,
			resource
		}
	})
}

export function getReturnWarehouseConfig() {
	return request({
		url: '/erp/api/v1/work/order/returnWarehouse',
		method: 'get',
	})
}

export function getSafetyIssueLines() {
	return request({
		url: '/erp/api/v1/work/order/safetyIssueLines',
		method: 'get',
	})
}

export function approveWorkerOrder(params) {
	return request({
		url: '/erp/api/v1/work/order/approve',
		method: 'post',
		data: params
	})
}

export function getCM() {
	return request({
		url: '/erp/api/v1/work/order/approveUser',
		method: 'get',
	})
}

export function getCountryCode() {
	return request({
		url: '/erp/api/v1/work/order/countryCode',
		method: 'get',
	})
}

export function getPlatformList() {
	return request({
		url: '/erp/api/v1/work/order/platformList',
		method: 'get',
	})
}

export function getBuyerIdList() {
	return request({
		url: '/erp/api/v1/work/order/buyerIdList',
		method: 'get',
	})
}

export function getWarehouseSkuList(platformSku) {
	return request({
		url: '/erp/api/v1/work/order/warehouseSkuList/' + platformSku,
		method: 'get',
	})
}

export function getApproveRules() {
	return request({
		url: '/erp/api/v1/work/order/approveRule',
		method: 'get',
	})
}

export function getAccessoriesWarehouse() {
	return request({
		url: '/erp/api/v1/work/order/accessoriesWarehouse',
		method: 'get',
	})
}

export function getServiceUser() {
	return request({
		url: '/erp/api/v1/work/order/serviceUsers',
		method: 'get',
	})
}

export function copyNewRow(id) {
	return request({
		url: '/erp/api/v1/work/order/copy/' + id,
		method: 'post',
	})
}

export function uploadFile(FormData) {
	return request({
		'method': 'Post',
		'url': "/erp/api/v1/work/order/uploadFile",
		'data': FormData,
		'responseType': 'blob'
	});
}

export function getNotRelatedWorkerOrder(orderId) {
    return request({
        url: '/erp/api/v1/work/order/notRelated/list',
        method: 'get',
        params: {
            orderId
        }
    })
}

export function getResendOrders(orderId) {
	return request({
		url: '/erp/api/v1/work/order/resendOrder/' + orderId,
		method: 'get',
	})
}

export function getProductLines() {
	return request({
		url: '/erp/api/v1/work/order/productLines',
		method: 'get',
	})
}

export function get718LogisticsCode() {
	return request({
		url: '/erp/api/v1/work/order/718/logisticsCode',
		method: 'get',
	})
}

export function getEBayUrl() {
	return request({
		url: '/erp/api/v1/work/order/eBayUrl',
		method: 'get',
	})
}
