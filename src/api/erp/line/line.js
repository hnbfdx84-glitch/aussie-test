/**
 * 产品线 AIP
 */
import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler.js";
function selectListPage(data){
    return request.post( '/erp/api/v1/line/selectListPage', data);
}


function selectLineList(data){
    return request.post( '/erp/api/v1/line/selectList', data);
}

function saveData(data){
    return request.post( '/erp/api/v1/line/saveData', data);
}


function deleteData(id){
    return request.post(  '/erp/api/v1/line/deleteData?id='+id);
}

function saveChooseWarehouseOrder(data){
    return request.post('/erp/api/v1/choose/warehouse/order/doSaveChooseOrder',data);
}

function refreshZoneFee(data){
    return request.post( '/erp/api/v1/choose/warehouse/order/refreshZoneFee',data);
}



function selectChooseWarehouseOrderByPage(data){
    return request.post( '/erp/api/v1/choose/warehouse/order/selectChooseWarehouseOrderByPage',data);
}


function exportChooseWarehouseOrder(data){
    return request({url: '/erp/api/v1/choose/warehouse/order/exportChooseWarehouseOrder',
        responseType:"blob",
        data:data,
        method:'post'}).then(res => {
        downloadhandler.downloadSuccess(res.data,"选仓订单.xlsx");
    }).catch(e=>{
        downloadhandler.downloadFail(e);
    });
}

function findOrderInfoByLine(data){
    return request.post('/erp/api/v1/choose/warehouse/order/findOrderInfoByLine',data);
}

function getPurchaserByUser(){
    return request.get('/erp/api/v1/choose/warehouse/order/getPurchaserByUser');
}

function customSelectWarehouseCapacity(data){
    return request.post('/erp/api/v1/warehouse/capacity/customSelectWarehouseCapacity',data);
}

function getLogiZoneDetail(data){
    return request.post('/erp/api/v1/chooselog/list',data);
}

function listChooseOpLogByOrderNo(data){
    return request.post('/erp/api/v1/chooseoplog/listByOrderNo',data);
}

function selectRecommentWarehouse(data){
    return request.post('/erp/api/v1/choose/warehouse/order/selectRecommentWarehouse',data);
}

function cancelChooseWarehouse(data){
    return request.post('/erp/api/v1/choose/warehouse/order/cancelChooseWarehouse',data);
}

// 导入相似SKU
export function uploadOrderSku(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/choose/warehouse/order/uploadOrderSku",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}


// 批量修改ETA/送仓日期
export function batchUpdateEta(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/choose/warehouse/order/batchUpdateEta",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}

// 批量分配产品线权限
export function batchAssignPermission(FormData){
    return request({'method':'Post',
        'url':"/erp/api/v1/line/batchAssignPermission",
        'data':FormData,
        'responseType': 'blob',
        'headers':{'Content-Type':"multipart/form-data"},
    });
}

// 导出产品线权限
export function exportPermission(data){
    return request({'method':'Post',
        'url':"/erp/api/v1/line/exportPermission",
        'data':data,
        'responseType': 'blob',
    });
}

function editUserSku(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/user_line_sku_relation/edit",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}

function editSkuUser(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/user_line_sku_relation/editSkuUser",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}




function selectUserLineSkuList(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/user_line_sku_relation/selectList",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}


function selectSupplierList(FormData){
    return request({'method':'POST',
        'url':"/purchase/api/v1/supplier/selectSupplierList",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}


function userLineRelation(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/user/line/relation//userLineRelationSelect",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}


function userSelected(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/user/line/relation/lineSelectUser",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}

function selectLineManager(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/line/selectLineManager",
        'data':FormData,
        'headers':{'Content-Type':"application/json"},

    });
}

function selectUserLine(FormData){
    return request({'method':'POST',
        'url':"/erp/api/v1/line/selectUserLine",
        'data':FormData
    });
}



export default {
    selectListPage,
    saveData,
    deleteData,
    selectUserLine,
    editUserSku,
    selectLineList,
    userSelected,
    editSkuUser,
    findOrderInfoByLine,
    getPurchaserByUser,
    uploadOrderSku,
    exportChooseWarehouseOrder,
    batchUpdateEta,
    batchAssignPermission,
    exportPermission,
    getLogiZoneDetail,
    listChooseOpLogByOrderNo,
    refreshZoneFee,
    selectRecommentWarehouse,
    cancelChooseWarehouse,
    saveChooseWarehouseOrder,
    selectChooseWarehouseOrderByPage,
    userLineRelation,
    selectUserLineSkuList,
    selectSupplierList,
    customSelectWarehouseCapacity,
    selectLineManager
}