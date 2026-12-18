import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";

// 获取用户平台列表
function getUserPlatformList() {
	return request.get('/erp/api/v1/order/userPlatformList');
}

// 获取用户平台自定义排序列表
function getUserPlatformSortList() {
	return request.get('/erp/api/v1/platform/getUserPlatformSortList');
}

// 保存平台排序
function savePlatformSort(data) {
	return request.post('/erp/api/v1/platform/savePlatformSort', data);
}

// 获取订单列表
function getOrderList(data){
    return request.post('/erp/api/v1/order/list',data);
}

function getOrderBakList(data){
	return request.post('/erp/api/v1/orderbak/list',data);
}




// 获取订单标记列表(带数量)
function getOrderTagListWithCount(data){
    return request.post('/erp/api/v1/rule/orderTag/listWithCount',data);
}

// 同步订单
function syncOrders(data){
    return request.post('/erp/api/v1/order/sync',data);
}

// 推送订单
function pushOrders(data){
    return request.post('/erp/api/v1/order/push',data);
}

// 同步面单
function syncLabel(data){
    return request.post('/erp/api/v1/order/syncLabel',data);
}

// TNW订单转至预售或非预售
function changePresaleType(data){
    return request.post('/erp/api/v1/order/changePresaleType',data);
}

// TNW订单转仓
function changeWarehouse(data){
    return request.post('/erp/api/v1/order/changeWarehouse',data);
}

// 配件订单设置仓库SKU
function accessoryWarehouseSku(data){
    return request.post('/erp/api/v1/order/accessoryWarehouseSku',data);
}


// 获取仓库SKU列表(带关联平台SKU)
function getSkuRelationList(data){ 
	return request.post('/erp/api/v1/orderItem/getSkuRelationList',data);
}

// 获取仓库SKU列表
function getWarehouseSkuList(data){ 
	return request.get('/erp/api/v1/order/getWarehouseSkuList',{params:data});
}

// 获取订单的跟踪号
function getTrackingNumbers(orderId){ 
	return request.get('/erp/api/v1/orderItem/getTrackingNumbers/' + orderId);
}

// 获取物流追踪信息
function getTrackingInfo(orderItemId,trackingNo){
	return request.get('/erp/api/v1/track718logisticsCompany/getTrackingInfo?orderItemId='+orderItemId+"&trackingNo="+trackingNo);
}

function queryTrack718ByTrackingNo(orderItemId){
	return request.get('/erp/api/v1/track718logisticsCompany/queryTrack718ByTrackingNo?orderItemId='+orderItemId);
}


// 通过平台SKU获取仓库SKU列表
function getSkuRelationListByPlatformSku(data){ 
	return request.post('/erp/api/v1/variant/sku/getSkuRelationList',data);
}

// TNW仓库编码列表
function getTnwWarehouseCodes(){ 
	return request.get('/erp/api/v1/order/getTnwWarehouseCodes');
}

// WI仓库编码列表
function getWIWarehouseCodes(){ 
	return request.get('/erp/api/v1/order/getWIWarehouseCodes');
}

// 承运商名称列表
function getSupplierNameList(data){ 
	return request.get('/erp/api/v1/orderItem/getSupplierNameList',{params:data});
}

// 国家列表
function getCountryList(){ 
	return request.get('/erp/api/v1/rule/getCountryList');
}

// 根据国家获取仓库列表
function getWarehouseListByCountry(data){ 
	return request.get('/erp/api/v1/orderItem/getWarehouseListByCountry',{params:data});
}

// 根据国家获取仓库列表
function getOrderWarehouseList(){
	return request.get('/erp/api/v1/orderItem/getOrderWarehouseList');
}

// 运输方式列表
function getLogisticsTypeList(data){ 
	return request.get('/erp/api/v1/rule/getLogisticsTypeList',{params:data});
}

// 运输方式列表(根据仓库ID或运输方式名称)
function getLogisticsTypeListByOther(data){ 
	return request.post('/erp/api/v1/rule/getLogisticsTypeListByOther',data);
}

// 获取仓库SKU规格
function getWarehouseSkuSpec(data){
    return request.get('/erp/api/v1/orderItem/getWarehouseSkuSpec',{params:data});
}

// 汇总仓库SKU关联的仓库名称
function gatherWarehouse(data){
    return request.get('/erp/api/v1/orderItem/gatherWarehouse',{params:data});
}

// 试算运费
function calcLogiFee(data){
    return request.post('/erp/api/v1/logi/calcLogiFee',data);
}

function buyLabel(data){
	return request.post('/erp/api/v1/logi/buyTemuLabel',data);
}

function getLabelInfo(data){
	return request.post('/erp/api/v1/logi/getTemuLabelInfo',data);
}

// 解析Temu订单地址（body为orderId列表）
function temuParseAddress(orderIdList){
	return request.post('/erp/api/v1/order/temuParseAddress',orderIdList);
}



// 选择试算结果
function chooseCalcLogiFee(data){
    return request.post('/erp/api/v1/orderItem/chooseCalcLogiFee',data);
}

// 更新订单
function updateOrderItem(data){
    return request.post('/erp/api/v1/orderItem/update',data);
}

// 更新订单状态
function updateStatus(data){
    return request.post('/erp/api/v1/orderItem/updateStatus',data);
}

// 自动分仓
function autoSplitWarehouse(data){
    return request.post('/erp/api/v1/orderItem/autoSplitWarehouse',data);
}

// 同步已发货订单状态
function syncShippedStatus(data){
    return request.post('/erp/api/v1/orderItem/syncShippedStatus',data);
}

// 批量修改地址
function batchUpdateAddress(data){
    return request.post('/erp/api/v1/orderItem/updateAddress',data);
}

// 批量修改订单备注
function batchUpdateRemark(data){
    return request.post('/erp/api/v1/orderItem/updateRemark',data);
}

// 批量修改订单备注
function batchUpdateOrderBakRemark(data){
	return request.post('/erp/api/v1/orderbak/updateRemark',data);
}


// 批量作废
function batchInvalid(data){
    return request.post('/erp/api/v1/orderItem/invalid',data);
}

// 批量转待发货
function batchChangePendingShip(data){
    return request.post('/erp/api/v1/orderItem/changePendingShip',data);
}

// 批量转已发货
function batchChangeShipped(data){
    return request.post('/erp/api/v1/orderItem/changeShipped',data);
}

// 批量回传跟踪号
function batchChangeTrackingNumber(data){
    return request.post('/erp/api/v1/orderItem/uploadTrackingNumber',data);
}

// 批量自定义单号发货审核
function batchChangeOrderItemIdAudit(data){
    return request.post('/erp/api/v1/orderItem/changeOrderItemIdAudit',data);
}

// 更换面单
function changeLabel(data){
    return request.post('/erp/api/v1/orderItem/changeLabel',data);
}

// 批量修改订单仓库SKU
function batchUpdateWarehouseSku(data){
    return request.post('/erp/api/v1/orderItem/updateWarehouseSku',data);
}

// 批量截单
function batchHoldupOrder(data){
    return request.post('/erp/api/v1/orderItem/holdupOrder',data);
}

// 给订单添加自定义标记
function batchAddOrderTag(data){
    return request.post('/erp/api/v1/orderItem/addOrderTag',data);
}

// 订单自定义标记列表
function getOrderTagList(){
	return request.get('/erp/api/v1/rule/orderTag/list');
}

function getOrderBuyId(data){
	return request.post('/erp/api/v1/orderItem/getOrderBuyId',data);
}

function getOrderBakBuyId(data){
	return request.post('/erp/api/v1/orderbak/getOrderBuyId',data);
}

// 订单自定义标记规则编辑
function editOrderTagRule(data){
	return request.post('/erp/api/v1/rule/orderTag/edit',data);
}

// 手工建单（平台订单）
function saveOrder(data){
	return request.post('/erp/api/v1/order/saveOrder',data);
}

// 删除手工建单
function deleteManualOrder(id){
	return request.delete('/erp/api/v1/order/deleteManualOrder/'+id);
}

// 删除平台订单
function deleteOrder(data){
	return request.post('/erp/api/v1/order/deleteOrder',data);
}
// 币种列表
function getCurrencyList(){ 
	return request.get('/erp/api/v1/rule/getCurrencyList');
}

// TikTok 购买面单
function generateTikTokLabel(data){
    return request.post('/erp/api/v1/order/generateTikTokLabel',data);
}

// function getOrderList(data){
// 	 return request.post('/amazon/api/v0/orders/manager/list',data);
// }
function getOrderInvoinceList(data){
	 return request.post('/amazon/api/v0/orders/invoince/list',data);
}
function getOrderReturnList(data){
	 return request.post("/amazon/api/v0/orders/return/returnlist",data)
}
function getOrderReturnSKUList(data){
	 return request.post("/amazon/api/v0/orders/return/returnSKUlist",data)
}
function selectReturnsSummaryByDay(data){
	 return request.post("/amazon/api/v0/orders/return/selectReturnsSummaryByDay",data)
}
function selectReturnsSummaryByType(data){
	 return request.post("/amazon/api/v0/orders/return/selectReturnsSummaryByType",data)
}

function getOrderRemoveList(data){
	 return request.post("/amazon/api/v0/orders/remove/removelist",data)
}

function getOrderShipList(data){
	 return request.post("/amazon/api/v0/orders/ship/shiplist",data)
}
function showOrderDetail(data){
	 return request.get("/amazon/api/v0/orders/manager/showOrderDetail",{params:data })
}
function selectVatInfoByGroup(data){
	 return request.get("/amazon/api/v0/orders/invoince/selectVatInfoByGroup",{params:data })
}
function getOrderShipListExcel(data){
	  return request({url:"/amazon/api/v0/orders/manager/downloadOrderAddressList",
	                responseType:"blob",
					"data":data,
					method:'post'});
}
function saveOrderVat(FormData){
	return request({'method':'POST',
	                'url':"/amazon/api/v0/orders/invoince/saveOrderVat",
				    'data':FormData,
					'headers':{'Content-Type':"multipart/form-data"},
				
	});
	
}
function downloadOrderVatInvoice(data){
	return request({url:"/amazon/api/v0/orders/invoince/downloadOrderVatInvoice",
				    responseType:"blob",
					params:data,
					method:'get'});
}
function sendAmzVatInvoince(data){
	return request.get("/amazon/api/v0/orders/invoince/sendAmzVatInvoince",{params:data })
}

function downloadOrderList(data){
	return request({url:"/amazon/api/v0/orders/manager/downloadOrderList",
				                    responseType:"blob",
									params:data,
									method:'get'}).then(res => {
											downloadhandler.downloadSuccess(res,"ordersList.xlsx")
									}).catch(e=>{
											downloadhandler.downloadFail(e);
									});
}
function downloadReturnlist(data){
	return request({url:"/amazon/api/v0/orders/return/downloadReturnlist",
				                    responseType:"blob",
									params:data,
									method:'get'}).then(res => {
											downloadhandler.downloadSuccess(res,"ordersReturn.xlsx")
									}).catch(e=>{
											downloadhandler.downloadFail(e);
									}); 
}
function downloadRemovelist(data){
	return request({url:"/amazon/api/v0/orders/remove/downloadRemovelist",
				                    responseType:"blob",
									params:data,
									method:'get'}).then(res => {
											downloadhandler.downloadSuccess(res,"ordersRemove.xlsx")
									}).catch(e=>{
											downloadhandler.downloadFail(e);
									}); 
}

function downExcelTodayOrdersData(data){
	return request({url:"/amazon/api/v0/orders/today/downExcelTodayOrdersData",
				                    responseType:"blob",
									data:data,
									method:'post'}).then(res => {
											downloadhandler.downloadSuccess(res,"salesToday.xlsx")
									}).catch(e=>{
											downloadhandler.downloadFail(e);
									}); 
}

function todaylist(data){
	  return request.post('/amazon/api/v0/orders/today/todaylist',data);
}
function getParamOfTodayOrder(data){
	  return request.post('/amazon/api/v0/orders/today/getParamOfTodayOrder',data);
}
function sendReviewMessage(data){
	  return request.get('/amazon/api/v0/orders/manager/sendReviewMessage',{params:data});
}
function updateRemark(data){
	  return request.get('/amazon/api/v0/orders/manager/updateRemark',{params:data});
}

function updateWarehouse(data){
	return request.post('/amazon/api/v1/order/updateWarehouse',data);
}
function getRemark(data){
	  return request.get('/amazon/api/v0/orders/manager/getRemark',{params:data});
}

function handleCalculatorFee(data){
	return request.post('/erp/api/v1/hrnSkuLogistics/handleCalculatorFee',data);
}

function getOrderOpLog(data){
	return request.post('/amazon/api/v1/orderItemLog/getOrderOpLog',data);
}

function showSkuInfo(sku){
	return request.get('/erp/api/v1/material/getSkuInfo?sku='+sku);
}

export function exportOrderFile(params){
	return request({
		url:'/amazon/api/v1/order/downExcelRecords',
		responseType:"blob",
		method:'post',
		data:params
	});
}

export function buildOrderExportFileName(params) {
	let excelName = params.existOriginalOrder ? "平台订单" : !params.platformCodes ? '订单列表' : getExcelName(params.status);
	let platformCode = !params.platformCodes ? "" : params.isAllPlatform ? 'ALL' : params.platformCodes[0];
	return platformCode + "_" + excelName + "_" + Date.now() + ".xlsx";
}


export function exportOrderBakFile(params){
	return request({
		url:'/amazon/api/v1/orderbak/downExcelRecords',
		responseType:"blob",
		method:'post',
		data:params
	}).then(res => {
		// debugger
		let excelName = params.existOriginalOrder ? "平台订单" : !params.platformCodes ? '订单列表' : getExcelName(params.status);
		let platformCode = !params.platformCodes ? "" : params.isAllPlatform ? 'ALL' : params.platformCodes[0];
		downloadhandler.downloadSuccess(res,platformCode + "_" + excelName + ".xlsx");
	}).catch(e=>{
		downloadhandler.downloadFail(e);
	});
}

export function exportOrderByShopFile(params){
	return request({
		url:'/amazon/api/v1/order/downExcelOrderByShop',
		responseType:"blob",
		method:'post',
		data:params
	});
}

export function buildShopOrderExportFileName(params) {
	let excelName = params.existOriginalOrder ? "平台订单" : !params.platformCodes ? '订单列表' : getExcelName(params.status);
	return '店铺订单_' + excelName + "_" + Date.now() + ".xlsx";
}

export function buildProfitCheckExportFileName() {
	return 'Porfit_Check_' + Date.now() + ".xlsx";
}

export function exportOrderByProfitCheckFile(params){
	return request({
		url:'/amazon/api/v1/order/downExcelOrderByProfitCheck',
		responseType:"blob",
		method:'post',
		data:params
	});
}

/** 导出面单 ZIP（异步进下载中心） */
export function downLoadLabel(params){
	return request({
		url:'/amazon/api/v1/orderItem/downLoadLabel',
		method:'post',
		data:params
	});
}

/** 导出 Invoice ZIP（异步进下载中心） */
export function downLoadInvoice(params){
	return request({
		url:'/amazon/api/v1/order/downLoadInvoice',
		method:'post',
		data:params
	});
}

function getExcelName(status) {
	if (!status) {
		return 'ERP历史订单'
	}
	let s = parseInt(status)
	switch (s) {
		case 1:
			return '待发货审核'
		case 2:
			return '待发货'
		case 3:
			return '已发货'
		case 4:
			return '问题件'
		case 5:
			return '缺货'
		case 6:
			return '冻结'
		case 7:
			return '作废'
	}
}


function orderUpload(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/order/uploadOrderFile",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

function handleUploadZip(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/orderItem/upladFFLabelZip",
		'data':FormData,
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

function uploadCustomerRemark(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/orderItem/uploadCustomerRemark",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

// 推送到track718
function pushToTrack718(orderIds){
	return request.post('/erp/api/v1/track718logisticsCompany/pushToTrack718', orderIds);
}

// 删除track718运单号
function deleteTrack718TrackingNo(orderIds){
	return request.post('/erp/api/v1/track718logisticsCompany/deleteTrack718TrackingNo', orderIds);
}




function orderStatusCount(data){
	return request.post('/erp/api/v1/order/pushOrderStatusCount',data);
}

function getShopNameAndAliasByPlatformId(platformId){
	return request.get('/erp/api/v1/shop/shopNameAndAlias?platformId='+platformId);
}

function saveSearchParam(data){
	return request.post('/erp/api/v1/generalSearch/add',data);
}

function getGeneralSearch(platformCode){
	return request.get('/erp/api/v1/generalSearch/getGeneralSearch?platformCode='+platformCode);
}

function delGeneralSearch(id){
	return request.get('/erp/api/v1/generalSearch/delGeneralSearch?id='+id);
}

function getOrderPod(orderItermId){
	return request.get('/erp/api/v1/orderItem/pod/'+orderItermId);
}

function freezeOrders(data) {
	return request({
		url: '/erp/api/v1/order/freezeOrders/' + data.idList.join(','),
		method: 'post',
	})
}

// 获取Amazon Fulfillment Feed 结果
function getAmzFulfillmentFeedResult(){
	return request.get('/erp/api/v1/orderItem/queryFulfillmentFeedResultSummary');
}

// 同一订单号下，按 SKU 合并订单明细
function mergeOrderItems(data) {
	return request.post('/erp/api/v1/orderItem/mergeOrderItems', data);
}

export function exportOrderPodFile(params){
	return request({
		url:'/erp/api/v1/orderItem/downPodRecords',
		responseType:"blob",
		method:'post',
		data:params
	}).then(res => {
		downloadhandler.downloadSuccess(res,"orderPod.xlsx");
	}).catch(e=>{
		downloadhandler.downloadFail(e);
	});
}

// 根据（仓库SKU+仓库编码）查询待出库订单
function getOrderItemOutboundList(materialSku, warehouseCode) {
	return request.get('/erp/api/v1/orderItem/getOrderItemOutboundList', {
		params: { materialSku, warehouseCode }
	});
}

// eBay第三账号非认证仓试算提醒，1 需要二次确认，0 直接试算
function getEbayNonCertifiedWarehouseReminder(data) {
	return request.get('/erp/api/v1/orderItem/getEbayNonCertifiedWarehouseReminder', { params: data });
}

export default{
	changeWarehouse,
	changePresaleType,
	syncOrders,
	pushOrders,
	showSkuInfo,
	getGeneralSearch,
	orderUpload,
	delGeneralSearch,
	saveSearchParam,
	getOrderList,
	getOrderBakList,
	handleUploadZip,
	orderStatusCount,
	getLabelInfo,
	temuParseAddress,
	updateOrderItem,
	getOrderOpLog,
	batchUpdateRemark,
	batchUpdateOrderBakRemark,
	batchUpdateAddress,
	batchUpdateWarehouseSku,
	batchChangePendingShip,
	batchChangeShipped,
	batchChangeTrackingNumber,
	exportOrderBakFile,
	batchInvalid,
	batchHoldupOrder,
	batchAddOrderTag,
	getOrderTagList,
	getSkuRelationList,
	getTnwWarehouseCodes,
	buyLabel,
	getWIWarehouseCodes,
	getCountryList,
	getWarehouseListByCountry,
	getOrderWarehouseList,
	updateWarehouse,
	getLogisticsTypeList,
	getLogisticsTypeListByOther,
	getWarehouseSkuSpec,
	gatherWarehouse,
	calcLogiFee,
	getOrderBakBuyId,
	handleCalculatorFee,
	updateStatus,
	autoSplitWarehouse,
	syncShippedStatus,
	chooseCalcLogiFee,
	getOrderReturnList,
	getOrderRemoveList,
	getOrderBuyId,
	getOrderShipList,
	getOrderShipListExcel,
	showOrderDetail,
	selectVatInfoByGroup,
	saveOrderVat,
	downloadOrderVatInvoice,
	sendAmzVatInvoince,
	downloadOrderList,
	getOrderInvoinceList,
	downloadReturnlist,
	todaylist,
	downloadRemovelist,
	getParamOfTodayOrder,
	downExcelTodayOrdersData,
	sendReviewMessage,
	updateRemark,
	getRemark,
	getOrderReturnSKUList,
	selectReturnsSummaryByDay,
	selectReturnsSummaryByType,
	getUserPlatformList,
	editOrderTagRule,
	saveOrder,
	getCurrencyList,
	deleteManualOrder,
	exportOrderFile,
	buildOrderExportFileName,
	exportOrderByShopFile,
	buildShopOrderExportFileName,
	exportOrderByProfitCheckFile,
	buildProfitCheckExportFileName,
	getShopNameAndAliasByPlatformId,
	getOrderPod,
	exportOrderPodFile,
	accessoryWarehouseSku,
	deleteOrder,
	changeLabel,
	getSkuRelationListByPlatformSku,
	syncLabel,
	downLoadLabel,
	downLoadInvoice,
	getWarehouseSkuList,
	getTrackingInfo,
	getUserPlatformSortList,
	savePlatformSort,
	queryTrack718ByTrackingNo,
	freezeOrders,
	mergeOrderItems,
	getSupplierNameList,
	batchChangeOrderItemIdAudit,
	uploadCustomerRemark,
	pushToTrack718,
	deleteTrack718TrackingNo,
	getTrackingNumbers,
	getOrderTagListWithCount,
	getAmzFulfillmentFeedResult,
	generateTikTokLabel,
	getOrderItemOutboundList,
	getEbayNonCertifiedWarehouseReminder
}