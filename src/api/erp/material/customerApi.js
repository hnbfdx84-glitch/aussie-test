import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";
// 导入新增供应商：responseType blob，后端校验不通过时返回Excel错误文件（响应头 flag=error）
function importSupplierCreate(FormData){
	return request({'method':'POST',
	                'url':"/purchase/api/v1/supplier/importSupplierCreate",
			    'data':FormData,
				'responseType':"blob",
	});
}
// 导入更新供应商：responseType blob，后端校验不通过时返回Excel错误文件（响应头 flag=error）
function importSupplierUpdate(FormData){
	return request({'method':'POST',
	                'url':"/purchase/api/v1/supplier/importSupplierUpdate",
			    'data':FormData,
				'responseType':"blob",
	});
}
// function getMaterialList(data){
// 	 return request.get('/erp/api/v1/material',{params:data});
// }
// function uploadImage(FormData){
// 	return request({'method':'POST',
// 	                'url':"/erp/api/v1/material/uploadimg",
// 				    'data':FormData,
// 					'headers':{'Content-Type':"multipart/form-data"},
				
// 	});
// }

function getData(data){
	return request.get('/purchase/api/v1/customer/getData',{params:data});
}
function saveData(data){
	return request.post('/purchase/api/v1/customer/saveData',data);
}
function downloadCustomerList(data){
	return request({url:"/purchase/api/v1/customer/downloadCustomerList",
				                    responseType:"blob",
									params:data,
									method:'get'}).then(res => {
											downloadhandler.downloadSuccess(res,"customerList.xlsx")
									}).catch(e=>{
											downloadhandler.downloadFail(e);
									}); 
}
function uploadCustomerFile(FormData){
	return request({'method':'POST',
	                 'url':"/purchase/api/v1/customer/uploadCustomerFile",
				    'data':FormData,
					'headers':{'Content-Type':"multipart/form-data"},
				
	});
	
}
function codeList(data){
	return request.post('/purchase/api/v1/customer/codeList',data);
}

function list(data){
	return request.post('/purchase/api/v1/customer/list',data);
}

function getCustomer(data){
	return request.get('/purchase/api/v1/customer/getCustomer',{params:data});
}
function deletecust(data){
	return request.get('/purchase/api/v1/supplier/delete/'+ data.ids);
}
function getSupplierByMid(data){
	return request.get('/purchase/api/v1/customer/getSupplierByMid',{params:data});
}
function listAll(){
	return request.get('/purchase/api/v1/customer/listAll');
}

function editSupplier(data){
	return request.post('/purchase/api/v1/supplier/editSupplier',data);
}


function listSupplier(data){
	return request.post('/purchase/api/v1/supplier/listSupplier',data);
}

function updateSupplierStatus(data){
	return request.post('/purchase/api/v1/supplier/update',data);
}


export default{
	 getData,saveData,downloadCustomerList,list,getCustomer,deletecust,uploadCustomerFile,
	getSupplierByMid,listAll,codeList,editSupplier,listSupplier,updateSupplierStatus,importSupplierCreate,importSupplierUpdate
}