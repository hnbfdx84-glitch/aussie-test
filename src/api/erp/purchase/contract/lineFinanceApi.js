/**
 * 产品线财务关系 API
 */
import request from "@/utils/request.js";

/** 采购部门设置盖章/付款财务 */
function setByDept(data){
	return request.post('/purchase/api/v1/contract/line/finance/setByDept', data);
}

/** 查询部门已配置财务 */
function getByDept(deptId){
	return request.get('/purchase/api/v1/contract/line/finance/getByDept', {params: {deptId}});
}

/** 财务与产品线关系分页列表 */
function list(data){
	return request.post('/purchase/api/v1/contract/line/finance/list', data);
}

export default {
	setByDept,
	getByDept,
	list,
}
