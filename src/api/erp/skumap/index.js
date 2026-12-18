import request from "@/utils/request.js";


 export function saveSkuMap(data){
 	 return request.post("/purchase/api/purchase/sku/map/saveSkuMap",data)
 }

export function selectListPage(data){
    return request.post("/purchase/api/purchase/sku/map/selectListPage",data)
}

export function selectSkuMapByLine(data){
    return request.post("/purchase/api/purchase/sku/map/selectSkuMapByLine",data)
}

export function getSkuMapById(id){
	return request.get(`/purchase/api/purchase/sku/map/getById/${id}`)
}

export function deleteSkuMap(id){
	return request.post(`/purchase/api/purchase/sku/map/delete/${id}`)
}

export function deleteSkuMapBatch(ids){
	const idList = Array.isArray(ids) ? ids : []
	return Promise.all(idList.map(id => deleteSkuMap(id)))
}

/** 导入新增SKU映射：responseType blob，校验不通过时返回错误Excel（响应头 flag=error） */
export function importSkuMapCreate(FormData){
	return request({
		url: "/purchase/api/purchase/sku/map/importSkuMapCreate",
		method: "post",
		data: FormData,
		headers: {'Content-Type': 'multipart/form-data;boundary=----WebKitFormBoundaryeOGQV8th5VN89HMh'},
		responseType: "blob",
	})
}

/** 导入更新SKU映射：responseType blob，校验不通过时返回错误Excel（响应头 flag=error） */
export function importSkuMapUpdate(FormData){
	return request({
		url: "/purchase/api/purchase/sku/map/importSkuMapUpdate",
		method: "post",
		data: FormData,
		headers: {'Content-Type': 'multipart/form-data;boundary=----WebKitFormBoundaryeOGQV8th5VN89HMh'},
		responseType: "blob",
	})
}

export const SKU_MAP_IMPORT_TEMPLATE_URL = "/purchase/api/purchase/sku/map/downloadImportTemplate"
