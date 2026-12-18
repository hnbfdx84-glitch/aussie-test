/**
 * 采购 PI 合同订单 API
 */
import request from "@/utils/request.js";

function createContractOrder(data){
	return request.post('/purchase/api/v1/contract/order/createContractOrder', data);
}

function list(data){
	return request.post('/purchase/api/v1/contract/order/list', data);
}

function detail(data){
	return request.post('/purchase/api/v1/contract/order/detail', data);
}

/** 创建并提交合同请款单（PI 订金） */
function createPaymentRequest(data){
	return request.post('/purchase/api/v1/contract/payment/create', data);
}

function paymentList(data){
	return request.post('/purchase/api/v1/contract/payment/list', data);
}

export default {
	createContractOrder,
	list,
	detail,
	createPaymentRequest,
	paymentList,
}
