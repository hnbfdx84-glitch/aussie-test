import request from "@/utils/request.js";

function page(data) {
	return request.post('/erp/api/v1/supplyPrice/page', data);
}

function getSupplyPriceBuyerIdList() {
	return request.get('/erp/api/v1/supplyPrice/getSupplyPriceBuyerIdList');
}

function getById(id) {
	return request.post('/erp/api/v1/supplyPrice/getById/' + id);
}

function save(data) {
	return request.post('/erp/api/v1/supplyPrice/save', data);
}

function update(data) {
	return request.post('/erp/api/v1/supplyPrice/update', data);
}

function batchUpdate(data) {
	return request.post('/erp/api/v1/supplyPrice/batchUpdate', data);
}

function remove(id) {
	return request.post('/erp/api/v1/supplyPrice/delete/' + id);
}

function exportExcel(data) {
	return request({
		url: '/erp/api/v1/supplyPrice/export',
		method: 'post',
		data,
		responseType: 'blob',
	});
}

function importExcel(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/supplyPrice/importExcel",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

function getLogList(id) {
	return request.get('/erp/api/v1/supplyPrice/log/list/' + id);
}

function downloadTemplate() {
	return request({
		url: '/erp/api/v1/supplyPrice/downloadTemplate',
		method: 'get',
		responseType: 'blob',
	});
}

export default {
	page,
	getSupplyPriceBuyerIdList,
	getById,
	save,
	update,
	batchUpdate,
	remove,
	exportExcel,
	importExcel,
	getLogList,
	downloadTemplate,
}
