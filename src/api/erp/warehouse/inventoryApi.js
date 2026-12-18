import request from "@/utils/request.js";

export  function inventoryList(data) {
    return request.post('/erp/api/v1/inventory/inventoryList',data);
}

export  function inventoryTnwList(data) {
    return request.post('/erp/api/v1/inventory/inventoryTnwList',data);
}

export function downloadPresaleApi(data) {
    return request({url:"/erp/api/v1/inventory/downloadPresale",
        responseType:"blob",
        data:data,
        method:'post'});
}


// 导出TNW库存
 export function exportTnwStockList(data) {
    return request({url:"/erp/api/v1/inventory/exportTnwStockList",
        responseType:"blob",
        data:data,
        method:'post'});
}


export  function inventoryTnwWarehouse(data) {
    return request.post('/erp/api/v1/inventory/inventoryTnwWarehouse',data);
}

export  function getTnwInventoryLog(data) {
    return request.post('/erp/api/v1/inventory/getTnwInventoryLog',data);
}

/** 差异库存同步/确认操作日志（INVENTORY_CHANGE） */
export function getInventoryChangeLog(data) {
    return request.post('/erp/api/v1/inventory/getInventoryChangeLog', data);
}

export  function hrnSkuLogisticsPage(data) {
    return request.post('/erp/api/v1/hrnSkuLogistics/page',data);
}


export  function addHrnSkuLogistics(data) {
    return request.post('/erp/api/v1/hrnSkuLogistics/addList',data);
}

export  function deleteHrnSkuLogistics(data) {
    return request.delete('/erp/api/v1/hrnSkuLogistics/'+data);
}


export  function SaleInventoryList(data) {
    return request.post('/erp/api/v1/inventory/saleInventoryList',data);
}

export  function skuBindingWarehouseList(data) {
    return request.post('/erp/api/v1/inventory/skuBindingWarehouseList',data);
}

export  function userSkuWarehouse(data) {
    return request.post('/erp/api/v1/inventory/userSkuWarehouseSelect',data);
}

export  function syncSkuToWarehouse(data) {
    return request.post('/erp/api/v1/inventory/syncSkuToWarehouse',data);
}


export  function skuWarehouseBind(data) {
    return request.post('/erp/api/v1/inventory/addSkuWarehouseBind',data);
}

export  function delSkuWarehouseBind(data) {
    return request.post('/erp/api/v1/inventory/delSkuWarehouseBind',data);
}

 // 更新平台SKU锁定状态
 export function updateQtySwitch(data){
	return request.post('/erp/api/v1/inventory/updateQtySwitch',data);
}

 // 库存同步推送至平台
 export function syncInventory(data){
	return request.post('/erp/api/v1/inventory/syncInventory',data);
}

/** 差异库存确认：清空校验字段并同步仓库库存 */
export function confirmDiffInventory(data){
	return request.post('/erp/api/v1/inventory/confirmDiffInventory',data);
}

// 设置高库龄优先
export function handleAgePriority(data){
	return request.post('/erp/api/v1/inventory/handleAgePriority',data);
}

export function doAddOpRemark(FormData){
    return request.post('/purchase/api/purchase/plan/addOpRemark',FormData);
}

export function auditPurchasePlan(FormData){
    return request.post('/purchase/api/purchase/plan/auditPurchasePlan',FormData);
}

// 导入高库龄优先
export function importAgePriority(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/inventory/importAgePriority",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

// 设置冻结库存
export function handleFreezeInventory(data){
    return request.post('/erp/api/v1/inventory/handleFreezeInventory',data);
}

// 导入冻结库存
export function importFreezeInventory(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/inventory/importFreezeInventory",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}

// 批量导入TNW预售
export function importTnwPresale(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/inventory/importTnwPresale",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}

// 修改库存可用数量
export function updateQuantity(data){
    return request.post('/erp/api/v1/inventory/updateQuantity',data);
}


// 导入HRN SKU 与 运费报价
export function uploadSkuFreight(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/hrnSkuLogistics/uploadSkuFreight",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}

export function importPlanSku(FormData){
    return request({'method':'Post',
        'url':"/purchase/api/purchase/plan/uploadPlanSku",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}

export function uploadPurchaseAtta(FormData){
    return request({'method':'Post',
        'url':"/purchase/api/purchase/attachment/uploadAttament",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}



// 导入相似SKU
export function importSimilarSku(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/similarSku/uploadSkuRelation",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}



// 导入回传指定库存至平台
export function importSpecifyStock(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/inventory/importSpecifyStock",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

export  function warehouseLogiList(data) {
    return request.post('/erp/api/v1/warehouse/warehouseLogiList',data);
}

export  function delwarehouseLogi(data) {
    return request.post('/erp/api/v1/warehouse/delwarehouseLogi',data);
}


export function inventoryInfoExport(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/inventory/inventoryInfoExport",
        'data':FormData,
        'responseType': 'blob',
    });
}


export function exportSimilarSku(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/similarSku/exportSimilarSku",
        'data':FormData,
        'responseType': 'blob',
    });
}

// ==================== Temu 商品管理接口 ====================

/**
 * Temu商品分页查询
 * @param {Object} data - 查询参数
 * @param {string} data.search - 搜索关键字（多个以逗号或回车分割）
 * @param {Array} data.searchList - 分割后的关键字数组
 * @param {number} data.currentpage - 当前页码
 * @param {number} data.pagesize - 每页条数
 */
export function temuProductPage(data) {
    return request.post('/erp/api/v1/temu/sku/price/page', data);
}

/**
 * Temu商品批量新增
 * @param {Array} data - 商品列表
 */
export function addTemuProductList(data) {
    return request.post('/erp/api/v1/temu/product/addList', data);
}

/**
 * Temu商品删除
 * @param {number|string} id - 商品ID
 */
export function deleteTemuProduct(id) {
    return request.delete('/erp/api/v1/temu/sku/price/' + id);
}






/**
 * 导入Temu商品数据
 * @param {FormData} data - 文件表单数据
 */
export function uploadTemuProduct(data) {
    return request({
        method: 'Post',
        url: "/erp/api/v1/temu/sku/price/updatePrice",
        data: data,
    });
}


/**
 * 从Temu平台同步SKU数据
 * @param {Object} data - 同步参数（可选）
 */
export function syncTemuProductFromPlatform(data) {
    return request.post('/erp/api/v1/temu/sku/price/syncFromPlatform', data || {});
}

/**
 * 批量禁用Temu商品
 * @param {Array} data - 商品ID数组
 */
export function batchDisableTemuProduct(data) {
    return request.post('/erp/api/v1/temu/sku/price/batchDisableTemuProduct', data);
}

/**
 * 批量解禁Temu商品
 * @param {Array} data - 商品ID数组
 */
export function batchEnableTemuProduct(data) {
    return request.post('/erp/api/v1/temu/sku/price/batchEnableTemuProduct', data);
}
