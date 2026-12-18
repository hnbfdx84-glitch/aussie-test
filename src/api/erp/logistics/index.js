/**
 * 产品线 AIP
 */
import request from "@/utils/request.js";
import downloadhandler from "@/utils/download-handler";


function editLogistic(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/editLogistic",
        'data':data
    });
}

function selectLogistic(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/selectLogistic",
        'data':data
    });
}




function selectLogisticTab(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/selectLogisticTab",
        'data':data
    });
}

function editLogisticRuleConfig(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logistics/rule/editRuleConfig",
        'data':data
    });
}

function delLogisticRuleConfig(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logistics/rule/delRuleConfig",
        'data':data
    });
}

function uploadPostCodeFile(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logistics/post/code/uploadPostCodeFile",
        'data':data
    });
}


function uploadFee(data){
    return request({'method':'POST',
        'responseType':"blob",
        'url':"/erp/api/v1/logistics/fee/uploadFee",
        'data':data
    });
}

function calcLogiFee(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/calcLogiFee",
        'data':data
    });
}

function addWarehouseLogi(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/warehouse/logis/addWarehouseLogi",
        'data':data
    });
}


function selectLogisticByWarehouse(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/warehouse/logis/selectLogisticByWarehouse",
        'data':data
    });
}

function changeLogiStatus(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/warehouse/logis/changeLogiStatus",
        'data':data
    });
}


function deleteLogi(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/deleteLogi",
        'data':data
    });
}

function selectZoneByLogiId(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/selectZoneByLogiId",
        'data':data
    });
}

function delZoneByLogiId(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/delZoneByLogiId",
        'data':data
    });
}

function savePostCode(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/savePostCode",
        'data':data
    });
}

function saveQuote(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logistics/fee/update",
        'data':data
    });
}



function copyLogi(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/copyLogi",
        'data':data
    });
}


function findWarehouseRule(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/warehouse/rules/findWarehouseRule",
        'data':data
    });
}

function addWarehouseRules(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/warehouse/rules/addWarehouseRules",
        'data':data
    });
}



function dowloadLogiTemp(data) {
    return request({
        url: "/erp/api/v1/logi/dowloadLogiTemp",
        responseType: "blob",
        data: data,
        method: 'post'
    }).then(res => {
        downloadhandler.downloadSuccess(res, "PurchasePaymentRecords.xlsx")
    }).catch(e => {
        downloadhandler.downloadFail(e);
    });

}

function downloadQuote(data) {
    return request({
        url: "/erp/api/v1/logi/downloadQuote",
        responseType: "blob",
        data: data,
        method: 'post'
    }).then(res => {
        downloadhandler.downloadSuccess(res.data, "Logistics_Quotation.xlsx")
    }).catch(e => {
        downloadhandler.downloadFail(e);
    });

}

function clearQuote(data) {
    return request({
        url: "/erp/api/v1/logi/clearQuote",
        data: data,
        method: 'post'
    });
}

function clearPostCode(data) {
    return request({
        url: "/erp/api/v1/logi/clearPostCode",
        data: data,
        method: 'post'
    });
}

function getMapList(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/platform/map/getMapList",
        'data':data
    });

}

function editLogisticMap(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/platform/map/editLogisticMap",
        'data':data
    });
}

function delMap(data){
    return request({'method':'POST',
        'url':"/erp/api/v1/logi/platform/map/delMap",
        'data':data
    });
}




    export default {
    editLogistic,
    selectLogistic,
    saveQuote,
    addWarehouseRules,
    findWarehouseRule,
    delZoneByLogiId,
        editLogisticMap,
    selectLogisticTab,
        getMapList,
        delMap,
        clearPostCode,
    editLogisticRuleConfig,
    delLogisticRuleConfig,
    uploadPostCodeFile,
    uploadFee, savePostCode,
    calcLogiFee,
    selectZoneByLogiId,
    deleteLogi,
    downloadQuote,
    clearQuote,
    dowloadLogiTemp,
        copyLogi,
    selectLogisticByWarehouse,
        addWarehouseLogi,
        changeLogiStatus,
}