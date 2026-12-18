import request from "@/utils/request.js";

export function getClaimActualRecordsList(params) {
    return request({
        url: '/erp/api/v1/claim/actual/records/list',
        method: 'post',
        data: params
    })
}

export function addClaimActualRecords(params) {
    return request({
        url: '/erp/api/v1/claim/actual/records/add',
        method: 'post',
        data: params
    })
}

export function exportFile(params) {
    return request({
        url: '/erp/api/v1/claim/actual/records/downExcelRecords',
        responseType: "blob",
        method: 'post',
        data: params
    })
}

export function delClaimActualRecords(id) {
    return request({
        url: '/erp/api/v1/claim/actual/records/delete/' + id,
        method: 'post',
    })
}

export function uploadFile(FormData) {
    return request({
        'method': 'Post',
        'url': "/erp/api/v1/claim/actual/records/uploadFile",
        'data': FormData,
        'responseType': 'blob',
        'headers': {'Content-Type': 'multipart/form-data'},
    });
}
