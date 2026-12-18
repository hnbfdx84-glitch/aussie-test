import request from "@/utils/request.js";

export function getWarehouseSkuList(orderId) {
    return request.get('/erp/api/v1/az/claim/materialSkuList/' + orderId);
}

export function relatedRecords(params) {
    return request({
        url: '/erp/api/v1/az/claim/related',
        method: 'post',
        data: params
    })
}

export function getClaimRecordsList(params) {
    return request({
        url: '/erp/api/v1/az/claim/list',
        method: 'post',
        data: params
    })
}

export function addClaimRecords(params) {
    return request({
        url: '/erp/api/v1/az/claim/add',
        method: 'post',
        data: params
    })
}

export function exportFile(params) {
    return request({
        url: '/erp/api/v1/az/claim/downExcelRecords',
        responseType: "blob",
        method: 'post',
        data: params
    })
}

export function delRecords(id) {
    return request({
        url: '/erp/api/v1/az/claim/del/' + id,
        method: 'post',
    })
}

export function getLog(id) {
    return request({
        url: '/erp/api/v1/az/log/list/' + id,
        method: 'get',
    })
}

export function uploadFile(FormData) {
    return request({
        'method': 'Post',
        'url': "/erp/api/v1/az/claim/uploadFile",
        'data': FormData,
        'responseType': 'blob',
        'headers': {'Content-Type': 'multipart/form-data'},
    });
}

export function checkClaimRecords(orderId, sku) {
    return request({
        url: '/erp/api/v1/az/claim/check',
        method: "get",
        params: {
            orderId: orderId,
            sku: sku,
        }
    })
}

export function getDicTypes(dictCode) {
    return request({
        url: '/erp/api/v1/az/claim/dicTypes',
        method: "get",
        params: {
            dictCode: dictCode,
        }
    })
}

export function getAccounts() {
    return request({
        url: '/erp/api/v1/az/claim/selectAccounts',
        method: "get",
    })
}

export function getAZAccounts() {
    return request({
        url: '/erp/api/v1/az/claim/selectAZAccounts',
        method: "get",
    })
}

export function getAZNotRelatedList(orderId) {
    return request.get('/erp/api/v1/az/claim/notRelated/' + orderId);
}
