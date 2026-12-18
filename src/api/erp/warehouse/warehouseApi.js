import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";
const getShelfList=(data)=>{
	return request({url:'/erp/api/v1/warehoue/shelfInventory/getShelfList',method:"POST","data":data});
}
const getShelfInventoryList=(data)=>{
	return request({url:'/erp/api/v1/warehoue/shelfInventory/getShelfInventoryList',method:"POST","data":data});
}
const shelfInventoryOptRecord=(data)=>{
	return request({url:'/erp/api/v1/warehouse/shelfInventoryOptRecord',method:"GET","data":data});
}
const getShelfInfo=(data)=>{
	return request({url:'/erp/api/v1/warehouse/shelf/getShelfInfo',method:"GET","data":data});
}
const invAdd=(data)=>{
 	return request({url:'/erp/api/v1/warehoue/shelfInventory/add',method:"POST","data":data});
}
const invSub=(data)=>{
  	return request({url:'/erp/api/v1/warehoue/shelfInventory/sub',method:"POST","data":data});
 }
 function getWarehouseList(data){
 	 return request.get("/erp/api/v1/warehouse/list",{params:data})
 }
 function getWarehouseUseable(){
 	 return request.get("/erp/api/v1/warehouse/getlist",{params:{"ftype":"self_usable"} })
 }
function getWarehouseListPage(data){
	 return request.post("/erp/api/v1/warehouse/listpage",data)
}
function getSelfWarehouseList(data){
	 return request.get("/erp/api/v1/warehouse/getSelfWarehouseList")
}
function getTnwWarehouseList(data){
	return request.get("/erp/api/v1/warehouse/getTnwWarehouseList")
}


function getWarehouse(data){
	 return request.get("/erp/api/v1/warehouse/getlist",{params:data })
}
function getOversaWarehouse(data){
	 return request.get("/erp/api/v1/warehouse/getOverseaList",{params:data });
}
function getOversaWarehouseUseable(){
	 return request.get("/erp/api/v1/warehouse/getlist",{params:{"ftype":"oversea_usable"} })
}
function getWarehouseUnUseable(){
	 return request.get("/erp/api/v1/warehouse/getlist",{params:{"ftype":"self_unusable"} })
}
function getWarehouseTest(){
	 return request.get("/erp/api/v1/warehouse/getlist",{params:{"ftype":"self_test"} })
}
function getSelfWarehouseById(data){
	 return request.get("/erp/api/v1/warehouse/getSelfWarehouseById",{params:data})
}
function getWarehouseNameList(data){
	 return request.get("/erp/api/v1/warehouse/getNamelist",{params:data})
}
function deleteInfo(ids){
	return request.get("/erp/api/v1/warehouse/deleteInfo",{params:{ids:ids}});
}
function saveData(data){
	return request.post("/erp/api/v1/warehouse/saveData",data);
}
function updateData(id,data){ 
	return request.post("/erp/api/v1/warehouse/updateData/"+id,data);
}
function detail(id){
	return request.get("/erp/api/v1/warehouse/detail/"+id);
}
function getNamelistByAddressid(addressid){
		return request.get("/erp/api/v1/warehouse/getNamelistByAddressid/"+addressid);
}
function updateDefault(id){
	return request.post("/erp/api/v1/warehouse/updateDefault/"+id);
}
function updateIndex(data){
	return request.post("/erp/api/v1/warehouse/updateIndex",data);
}
function updateStockByChange(data){
	return request.post("/erp/api/v1/material/stockcycle/updateStockByChange",data);
}

function pushOrder(data){
	return request.post("/erp/api/v1/warehouse/pushOrder",data);
}

function getUserByDeptId(deptId){
	return request.get("/erp/api/v1/warehouse/getUserByDeptId?deptId="+deptId);
}

function getProductInfo(data){
	return request.post("/erp/api/v1/warehouse/getProductInfo",data);
}

function cancelOrder(data){
	return request.post("/erp/api/v1/warehouse/cancelOrder",data);
}

function getWarehouseType(data){
	return request.post("/erp/api/v1/warehouse/getWarehouseType",data);
}

function saveCapacity(data){
	return request.post("/erp/api/v1/warehouse/capacity/saveCapacity",data);
}

function sysDestinationPort(data){
	return request.post("/erp/api/v1/warehouse/capacity/sysDestinationPort",data);
}


function selectByPage(data){
	return request.post("/erp/api/v1/warehouse/capacity/selectByPage",data);
}

function totalCapacity(data){
	return request.post("/erp/api/v1/warehouse/capacity/totalCapacity",data);
}

function showOrders(data){
	return request.post("/erp/api/v1/warehouse/capacity/showOrders",data);
}


function uploadMskuFile(FormData){
	return request({'method':'Post',
		'url':"/erp/api/v1/inventory/uploadMskuFile",
		'data':FormData,
		'responseType': 'blob',
		'headers':{'Content-Type':"multipart/form-data"},
	});
}


function exportWarehouse(data){
	return request({url:"/erp/api/v1/warehouse/exportWarehouse",
		responseType:"blob",
		data:data,
		method:'post'}).then(res => {
		downloadhandler.downloadSuccess(res.data,"仓库列表.xlsx")
	}).catch(e=>{
		downloadhandler.downloadFail(e);
	});
}

export default{
	getWarehouseList,getWarehouseUseable,getWarehouseUnUseable,
	getWarehouseTest,getSelfWarehouseById,getWarehouseNameList,
	getWarehouseListPage,deleteInfo,saveData,detail,updateData,updateDefault,
	updateIndex,updateStockByChange,getOversaWarehouseUseable,getWarehouse,
	getOversaWarehouse,getNamelistByAddressid,
	getShelfList,
	getShelfInventoryList,
	getShelfInfo,
	exportWarehouse,
	sysDestinationPort,
	invAdd,
	uploadMskuFile,
	showOrders,
	getUserByDeptId,
	getTnwWarehouseList,
	pushOrder,
	saveCapacity,
	getWarehouseType,
	cancelOrder,
	selectByPage,
	totalCapacity,
	getProductInfo,
	invSub,getSelfWarehouseList,
    shelfInventoryOptRecord
}