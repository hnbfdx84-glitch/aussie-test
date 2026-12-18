import request from "@/utils/request.js";


 export function saveSkuMap(data){
 	 return request.post("/purchase/api/purchase/sku/map/saveSkuMap",data)
 }

export function selectListPage(data){
    return request.post("/purchase/api/purchase/sku/map/selectListPage",data)
}

