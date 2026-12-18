import request from "@/utils/request.js";

function pageSource(data) {
	return request.post('/erp/api/v1/supplySource/page', data);
}

function saveSource(data) {
	return request.post('/erp/api/v1/supplySource/save', data);
}

function updateSource(data) {
	return request.post('/erp/api/v1/supplySource/update', data);
}

function removeSource(id) {
	return request.post('/erp/api/v1/supplySource/delete/' + id);
}

function sourceOptions() {
	return request.get('/erp/api/v1/supplySource/options');
}

function pageRelation(data) {
	return request.post('/erp/api/v1/supplySource/relation/page', data);
}

function saveRelation(data) {
	return request.post('/erp/api/v1/supplySource/relation/save', data);
}

function updateRelation(data) {
	return request.post('/erp/api/v1/supplySource/relation/update', data);
}

function removeRelation(id) {
	return request.post('/erp/api/v1/supplySource/relation/delete/' + id);
}

function shopOptions() {
	return request.get('/erp/api/v1/supplySource/shops');
}

export default {
	pageSource,
	saveSource,
	updateSource,
	removeSource,
	sourceOptions,
	pageRelation,
	saveRelation,
	updateRelation,
	removeRelation,
	shopOptions,
}
