/**
 * 合同条款 API
 */
import request from "@/utils/request.js";

// 该模块后端接口直接返回原始数据（无统一 {code,msg,data} 包装），
// request 拦截器会将非 201 包装的响应当作失败 reject，这里统一做兼容：
// 有包装则取 data，无包装则取原始数据；
// 业务错误包装与真实 HTTP 错误（带 response）继续抛出，避免调用方误报成功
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
	return unwrap(request.post('/purchase/api/v1/contract/terms/list', data));
}

function save(data){
	return unwrap(request.post('/purchase/api/v1/contract/terms/save', data));
}

function deleteData(id){
	return unwrap(request.post('/purchase/api/v1/contract/terms/delete?id='+id));
}

export default{
	list,
	save,
	deleteData
}
