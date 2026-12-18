/**
 * 采购合同请款单 API
 */
import request from "@/utils/request.js";

function list(data){
	return request.post('/purchase/api/v1/contract/payment/list', data);
}

function create(data){
	return request.post('/purchase/api/v1/contract/payment/create', data);
}

function detail(data){
	return request.post('/purchase/api/v1/contract/payment/detail', data);
}

/** 批量上传采购/财务附件，FormData: type, paymentIds, files */
function uploadAttachments(formData){
	return request({
		method: 'POST',
		url: '/purchase/api/v1/contract/payment/uploadAttachments',
		data: formData,
		headers: {'Content-Type': 'multipart/form-data'},
	});
}

/** 上传回盖文件，FormData: paymentId, files */
function uploadSealFile(formData){
	return request({
		method: 'POST',
		url: '/purchase/api/v1/contract/payment/uploadSealFile',
		data: formData,
		headers: {'Content-Type': 'multipart/form-data'},
	});
}

/** 申请回盖：id → needCompanySeal=1 */
function applySeal(data){
	return request.post('/purchase/api/v1/contract/payment/applySeal', data);
}

/** 删除请款附件 */
function deleteAttachment(id){
	return request({
		method: 'POST',
		url: '/purchase/api/v1/contract/payment/deleteAttachment',
		params: {id},
	});
}

/** 提交审核：paymentIds + remark */
function submitAudit(data){
	return request.post('/purchase/api/v1/contract/payment/submitAudit', data);
}

/** 完成付款：paymentIds + auditResult(pass/reject) + financeRemark */
function completePayment(data){
	return request.post('/purchase/api/v1/contract/payment/completePayment', data);
}

export default {
	list,
	create,
	detail,
	uploadAttachments,
	uploadSealFile,
	applySeal,
	deleteAttachment,
	submitAudit,
	completePayment,
}
