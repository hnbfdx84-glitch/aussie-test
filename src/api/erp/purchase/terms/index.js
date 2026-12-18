import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";

function selectListPage(data){
	 return request.post('/purchase/api/purchase/contract/terms/selectListPage', data);
}
function getData(data){
	return request.get('/erp/api/v1/purchase/purchaseFormEntryChange/getData', {params:data});
}
function deleteData(data){
	return request.post('/purchase/api/purchase/contract/terms/delTerms', data);
}
function saveData(data){
	return request.post('/purchase/api/purchase/contract/terms/saveTerm', data);
}

function getUserContractTermList(data){
	return request.post('/purchase/api/purchase/contract/terms/getUserContractTermList', data);
}


function uploadAttachment(FormData){
	return request({'method':'POST',
	                'url':"/erp/api/v1/purchase/purchaseFormEntryChange/uploadAttachment",
				    'data':FormData,
					'headers':{'Content-Type':"multipart/form-data"},
				
	});
}


export default{
	 getData,deleteData,saveData,getUserContractTermList,selectListPage
}