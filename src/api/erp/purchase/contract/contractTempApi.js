/**
 * 合同条款模板 API
 */
import request from "@/utils/request.js";

// 兼容后端是否使用统一 {code,msg,data} 包装：
// 有包装则取 data，无包装则取原始数据；
// 业务错误包装（HTTP 200 但 code 非 201）与真实 HTTP 错误均继续抛出，避免调用方误报成功
function unwrap(promise){
	return promise.then(res => {
		return res && res.code !== undefined && res.data !== undefined ? res.data : res
	}).catch(err => {
		if (err && err.response) {
			return Promise.reject(err)
		}
		if (err && err.code !== undefined && err.msg !== undefined) {
			return Promise.reject(err)
		}
		return err
	})
}

function list(data){
	return unwrap(request.post('/purchase/api/v1/contract/terms/temp/list', data));
}

function save(data){
	return unwrap(request.post('/purchase/api/v1/contract/terms/temp/save', data));
}

function deleteData(id){
	return unwrap(request.post('/purchase/api/v1/contract/terms/temp/delete?id='+id));
}

function removeTerm(data){
	return unwrap(request.post('/purchase/api/v1/contract/terms/temp/removeTerm', data));
}

function getTermsByTempId(tempId){
	return unwrap(request.get('/purchase/api/v1/contract/terms/temp/getTermsByTempId?tempId='+tempId));
}

function listTerms(data){
	return unwrap(request.post('/purchase/api/v1/contract/terms/list', data));
}

export default{
	list,
	save,
	deleteData,
	removeTerm,
	getTermsByTempId,
	listTerms
}
