import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";
function amzProductRefresh(){
	 return request.get('/amazon/api/v1/report/product/productInfo/createpojo');
}
function getProductInfoWithFnSKU(data){
	 return request.post('/amazon/api/v1/report/product/productInfo/getProductInfoWithFnSKU',data);
}

function searchCatalogProducts(data){
	 return request.post('/amazon/api/v1/report/product/amzProductRefresh/searchCatalogProducts',data);
}
export function pushAsin(data){
 	 return request.post("/amazon/api/v1/report/product/listing/pushAsin",data);
 }
export function saveAsin(data){
 	 return request.post("/amazon/api/v1/report/product/listing/saveAsin",data);
 }
export function deleteSku(data){
  	 return request.post("/amazon/api/v1/report/product/listing/deleteSku",data);
  }
export function getSku(data){
    	 return request.post("/amazon/api/v1/report/product/listing/sku",data);
    }
export function refreshInfoBySKU(data){
  	 return request.get("/amazon/api/v1/report/product/listing/refreshInfoBySKU",{params:data});
  }
export function getPriceRecord(data){
  	 return request.get("/amazon/api/v1/product/priceRecord/getPriceRecord",{params:data});
  }
export function findAsin(data){
    	 return request.post("/amazon/api/v1/report/product/listing/findAsin",data);
    }
export function findAsinInfo(data){
    	 return request.post("/amazon/api/v1/report/product/listing/findAsinInfo",data);
    }
function recordFollowList(data){
    	 return request.post("/amazon/api/v1/report/product/listing/recordFollowList",data);
    }
function changePrice(data){
	 return request.post("/amazon/api/v1/report/product/listing/changePrice",data);
} 
function deleteListingsItem(data){
	 return request.post("/amazon/api/v1/report/product/listing/deleteListingsItem",data);
} 
function patchListingsItem(data){
	 return request.post("/amazon/api/v1/report/product/listing/patchListingsItem",data);
} 
function putListingsItem(data){
	 return request.post("/amazon/api/v1/report/product/listing/putListingsItem",data);
} 
function getListingsItem(data){
	 return request.post("/amazon/api/v1/report/product/listing/getListingsItem",data);
} 

function downExcelTemp(data){
	return request({url:"/amazon/api/v1/report/product/productInOpt/downLabelExcelTemp",
			responseType:"blob",
			params:data,
			method:'get'}).then(res => {
					downloadhandler.downloadSuccess(res,"labelTemplate.xlsx")
			}).catch(e=>{
					downloadhandler.downloadFail();
			}); 
}
function uploadExcel(FormData){
	return request({'method':'POST',
	                'url':"/amazon/api/v1/report/product/productInOpt/uploadLabelExcel",
				    'data':FormData,
					'headers':{'Content-Type':"multipart/form-data"},
				
	});
}


function pageList(data){
	return request.post("/erp/api/v1/variant/sku/pageList",data);
}

// 平台-仓库SKU规格
function getSpecListByPage(data){
	return request.post("/erp/api/v1/variant/sku/spec/list",data);
}

// 获取已配对的仓库SKU箱规信息
function getDistinctMaterialSkuList(data){
	return request.post("/erp/api/v1/variant/sku/spec/getDistinctMaterialSkuList",data);
}

// 获取SKU关系列表
function getSkuRelationList(data){
	return request.post("/erp/api/v1/variant/sku/getSkuRelationList",data);
}

function uploadMskuFile(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/uploadMskuFile",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}

// 导入平台-仓库SKU箱规
function uploadSkuSpecFile(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/spec/uploadSkuSpecFile",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}


function downloadMskuFile(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/downloadMskuFile",
		'data':data,
		'responseType': 'blob'
	});
}

function editVariantSku(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/editVariantSku",
		'data':data
	});
}

// 编辑箱规
function editSpec(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/spec/editSpec",
		'data':data
	});
}

function setSafetyStock(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/setSafetyStock",
		'data':data
	});
}

function removeSku(ids){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/removeSku/"+ids,
	});
}

function dowloadLogiTemp(){
	return request({'method':'get',
		'url':"/erp/api/v1/variant/sku/dowloadLogiTemp",
		'responseType': 'blob'
	});
}

// 获取SKU关系变更日志
function getRelationSkuLogList(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/log/getLogList",
		'data':data
	});
}

// 导出SKU规格
function downloadSkuSpec(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/inventory/downloadSkuSpec",
		'data':data,
		'responseType': 'blob'
	});
}

// 导出销售库存
function downloadSaleInventory(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/inventory/exportSaleInventory",
		'data':data,
		'responseType': 'blob'
	});
}

// 导出平台-仓库SKU箱规
function downloadSpec(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/spec/downloadSpec",
		'data':data,
		'responseType': 'blob'
	});
}

// 删除平台-仓库SKU箱规
function deleteSpec(data){
	return request({'method':'Post',
		'url':"/erp/api/v1/variant/sku/spec/deleteSpec",
		'data':data
	});
}


function downExcelMSKUData(data){
	return request({url:"/amazon/api/v1/report/product/productInOpt/downExcelMSKUData",
		responseType:"blob",
		params:data,
		method:'get'}).then(res => {
		downloadhandler.downloadSuccess(res,"productRelations.xlsx")
	}).catch(e=>{
		downloadhandler.downloadFail(e);
	});
}


export default{
	amzProductRefresh,getProductInfoWithFnSKU,
	searchCatalogProducts,pushAsin,findAsinInfo,editVariantSku,setSafetyStock,
	getPriceRecord,saveAsin,deleteSku,refreshInfoBySKU,removeSku,
	getSku,recordFollowList,changePrice,downloadMskuFile,
	downExcelTemp,uploadExcel,deleteListingsItem,dowloadLogiTemp,
	patchListingsItem,putListingsItem,getListingsItem,pageList,uploadMskuFile,getSkuRelationList,
	getRelationSkuLogList,downloadSkuSpec,getSpecListByPage,getDistinctMaterialSkuList,
	editSpec,downloadSpec,deleteSpec,uploadSkuSpecFile,downloadSaleInventory
} 

  
