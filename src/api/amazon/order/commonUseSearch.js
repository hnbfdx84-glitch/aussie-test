import request from "@/utils/request.js";

export function getSearch() {
    return request({
        url: '/erp/api/v1/commonSearch/list/',
        method: 'get'
    })
}

export function addSearch(params) {
    return request({
        url: '/erp/api/v1/commonSearch/add',
        method: 'post',
        data: params
    })
}

export function deleteSearch(id) {
    return request({
        url: '/erp/api/v1/commonSearch/delete/' + id,
        method: 'post',
    })
}