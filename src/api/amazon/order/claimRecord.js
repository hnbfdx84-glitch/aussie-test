import request from "@/utils/request.js";

export function getWarehouseSkuList(orderId) {
    return request.get('/erp/api/v1/claim/records/materialSkuList/' + orderId);
}

export function getWarehouseList() {
    return request.get('/erp/api/v1/claim/records/warehouseList');
}

export function getNotRelatedList(orderId) {
    return request.get('/erp/api/v1/claim/records/notRelated/' + orderId);
}

export function relatedRecords(params) {
    return request({
        url: '/erp/api/v1/claim/records/related',
        method: 'post',
        data: params
    })
}

export function getClaimRecordsList(params) {
    return request({
        url: '/erp/api/v1/claim/records/list',
        method: 'post',
        data: params
    })
}

export function addClaimRecords(params) {
    return request({
        url: '/erp/api/v1/claim/records/add',
        method: 'post',
        data: params
    })
}

export function exportFile(params) {
    return request({
        url: '/erp/api/v1/claim/records/downExcelRecords',
        responseType: "blob",
        method: 'post',
        data: params
    })
}

export function delRecords(id) {
    return request({
        url: '/erp/api/v1/claim/records/del/' + id,
        method: 'post',
    })
}

export function getLog(id) {
    return request({
        url: '/erp/api/v1/claim/log/list/' + id,
        method: 'get',
    })
}

export function uploadFile(FormData) {
    return request({
        'method': 'Post',
        'url': "/erp/api/v1/claim/records/uploadFile",
        'data': FormData,
        'responseType': 'blob',
        'headers': {'Content-Type': 'multipart/form-data'},
    });
}

export function checkClaimRecords(orderId, sku) {
    return request({
        url: '/erp/api/v1/claim/records/check',
        method: "get",
        params: {
            orderId: orderId,
            sku: sku,
        }
    })
}
