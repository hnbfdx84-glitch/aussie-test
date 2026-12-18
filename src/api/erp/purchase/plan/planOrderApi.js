/**
 * 采购规划（订单型） API
 * 注意：以下为采购规划新布局的后端端点约定，需与后端确认
 */
import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";

// 主表分页列表
function list(data){
	return request.post('/purchase/api/v1/purchase/plan/list', data);
}

// 新增/编辑规划
function save(data){
	return request.post('/purchase/api/v1/purchase/plan/save', data);
}

// 删除规划
function deleteData(id){
	return request.post('/purchase/api/v1/purchase/plan/delete?id='+id);
}

// 导入SKU与价格（multipart，调用前需 FormData.append('orderId', 规划id)）
// responseType blob：后端校验不通过时返回Excel错误文件（响应头 flag=error）
function importSkuPrice(FormData,planId){
	return request({'method':'POST',
	                 'url':"/purchase/api/v1/purchase/planSku/importPlanSku?planId="+planId,
				    'data':FormData,
					'responseType':"blob",
	});
}

// 审核规划（ids: 勾选的规划id数组，planStatus: 1通过/2驳回，rejectReason: 驳回理由）
function auditPlan(data){
	return request.post('/purchase/api/v1/purchase/plan/auditPlan', data);
}

// 提交审核（ids: 勾选的规划id数组，驳回状态重新提交）
function submitAuditPlan(data){
	return request.post('/purchase/api/v1/purchase/plan/submitAudit', data);
}

// 撤销审核（ids: 勾选的规划id数组，待审核 → 草稿）
function revokeAuditPlan(data){
	return request.post('/purchase/api/v1/purchase/plan/revokeAudit', data);
}

// 下载订单信息（主信息+SKU明细，后端生成Excel）
function exportPlanData(data){
	return request({url: '/purchase/api/v1/purchase/plan/exportPlanData',
	                method: 'post',
	                data: data,
	                responseType: 'blob'})
		.then(res => {
			downloadhandler.downloadSuccess(res, (data.planNo || 'plan') + '_订单信息.xlsx');
		}).catch(e => {
			downloadhandler.downloadFail(e);
		});
}

export default{
	list,
	save,
	deleteData,
	importSkuPrice,
	auditPlan,
	submitAuditPlan,
	revokeAuditPlan,
	exportPlanData
}
