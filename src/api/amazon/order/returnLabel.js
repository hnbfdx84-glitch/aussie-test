import request from "@/utils/request.js";

const baseUrl = "/erp/api/v1/work/return/labels";

export const getReturnLabelsList = (params) =>
    request({url: `${baseUrl}/list`, method: "post", data: params});
export const saveReturnLabel = (data) =>
    request({url: `${baseUrl}/add`, method: "post", data});
export const delReturnLabel = (id) =>
    request({url: `${baseUrl}/del/${id}`, method: "post"});
export const getReturnLabelOrderItems = (orderId) =>
    request({
        url: `${baseUrl}/order-items`,
        method: "get",
        params: {orderId},
    });
export const checkReturnLabelExists = (orderId) =>
    request({
        url: `${baseUrl}/exists`,
        method: "get",
        params: {orderId},
    });
export const getReturnLabelDimensions = (warehouseSku) =>
    request({
        url: `${baseUrl}/dimensions`,
        method: "get",
        params: {warehouseSku},
    });
export const getReturnLabelWarehouses = () =>
    request({url: `${baseUrl}/warehouse`, method: "get"});

export const getLogisticsCompany = () =>
    request({url: `${baseUrl}/logisticsCompany`, method: "get"});

export function exportReturnLabels(params) {
    return request({
        url: `${baseUrl}/downExcelRecords`,
        method: "post",
        data: params,
        responseType: "blob",
    });
}

export function uploadFile(FormData) {
    return request({
        'method': 'post',
        'url': `${baseUrl}/uploadFile`,
        'data': FormData,
        'responseType': 'blob'
    });
}

export const getBuyerIds = () =>
    request({url: `${baseUrl}/buyerIds`, method: "get"});

export const getLogs = (returnLabelId) =>
    request({
        url: `${baseUrl}/log/list/${returnLabelId}`,
        method: "get",
    });
