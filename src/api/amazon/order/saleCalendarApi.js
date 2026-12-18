import request from "@/utils/request.js";

// 获取产品线数据
function getProductLineList(keyword) {
  const url = '/erp/api/v1/orderItemSale/getProductLineList'
  if (keyword) {
    return request.post(`${url}?keyword=${encodeURIComponent(keyword)}`, {});
  }
  return request.post(url, {});
}

// 获取销售日历数据
function getOrderItemSaleList(data) {
  return request.post('/erp/api/v1/orderItemSale/listByPage', data);
}

// 同步汇总销售日历数据
function syncSale(data) {
  return request.post('/erp/api/v1/orderItemSale/syncSale', data);
}

// 导出销售日历数据
function exportSale(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/orderItemSale/exportSale",
		'data':data,
		'responseType': 'blob'
	});
}

export default {
  getProductLineList,
  getOrderItemSaleList,
  syncSale,
  exportSale
}

