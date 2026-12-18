import request from "@/utils/request.js";

export function getReturnRecordsList(params) {
  return request({url: '/erp/api/v1/work/return/records/list', method: 'post', data: params})
}

export function addReturnRecords(formData) {
  return request({url: '/erp/api/v1/work/return/records/add', method: 'post', data: formData})
}

export function delReturnRecords(id) {
  return request({url: '/erp/api/v1/work/return/records/del/' + id, method: 'post'})
}

export function getReturnOrderItems(orderId) {
  return request({
    url: '/erp/api/v1/work/return/records/order-items',
    method: 'get',
    params: {orderId},
  })
}

export function getWarehouseItems() {
  return request({
    url: '/erp/api/v1/work/return/records/warehouse',
    method: 'get',
  })
}

export function getMaterialSkuCount(sku, warehouseCode) {
    return request({
        url: '/erp/api/v1/work/return/records/' + sku + '/' + warehouseCode,
        method: 'get',
    })
}

export const getLogs = (returnRecordsId) =>
    request({
        url: `/erp/api/v1/work/return/records/log/list/${returnRecordsId}`,
        method: "get",
    });

export function exportReturnRecords(params) {
    return request({
        url: `/erp/api/v1/work/return/records/downExcelRecords`,
        method: "post",
        data: params,
        responseType: "blob",
    });
}

export function uploadReturnRecordsFile(FormData) {
    return request({
        method: 'post',
        url: '/erp/api/v1/work/return/records/uploadFile',
        data: FormData,
        responseType: 'blob',
    });
}
