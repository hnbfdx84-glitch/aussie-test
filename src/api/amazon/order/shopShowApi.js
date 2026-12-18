import request from "@/utils/request.js";

// 获取销售日历数据
function getShowListByPage(data) {
  return request.post('/erp/api/v1/shop/show/list', data);
}

// 同步汇总销售日历数据
// function syncSale(data) {
//   return request.post('/erp/api/v1/orderItemSale/syncSale', data);
// }

// 导出销售日历数据
function exportShopShow(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/shop/show/export",
		'data':data,
		'responseType': 'blob'
	});
}

export default {
    getShowListByPage,
    exportShopShow
  // syncSale,
}